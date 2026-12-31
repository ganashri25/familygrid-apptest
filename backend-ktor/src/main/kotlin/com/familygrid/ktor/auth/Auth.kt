package com.familygrid.ktor.auth

import com.auth0.jwt.JWT
import com.auth0.jwt.JWTVerifier
import com.auth0.jwt.algorithms.Algorithm
import com.familygrid.ktor.db.UsersTable
import com.familygrid.ktor.models.ApiError
import com.familygrid.ktor.models.UserDto
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.Serializable
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.deleteWhere
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction
import org.jetbrains.exposed.sql.update
import org.mindrot.jbcrypt.BCrypt
import java.security.SecureRandom
import java.time.Instant
import java.util.Base64
import java.util.Date
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

@Serializable
data class SignupRequest(val fullName: String, val email: String, val password: String)

@Serializable
data class LoginRequest(val email: String, val password: String)

@Serializable
data class ForgotPasswordRequest(val email: String)

@Serializable
data class ResetPasswordRequest(val token: String, val newPassword: String)

@Serializable
data class UpdateProfileRequest(val fullName: String, val email: String)

@Serializable
data class ChangePasswordRequest(val currentPassword: String, val newPassword: String)

@Serializable
data class AuthResponse(val token: String, val user: UserDto, val message: String)

@Serializable
data class MessageResponse(val message: String, val resetToken: String? = null)

object JwtConfig {
    private val secret: String = System.getenv("JWT_SECRET")
        ?: error("JWT_SECRET environment variable must be set (min 32 characters)")
    const val ISSUER = "familygrid-backend"
    const val AUDIENCE = "familygrid-clients"
    private const val EXPIRY_MS = 24L * 60 * 60 * 1000 // 24 hours
    private val algorithm = Algorithm.HMAC256(secret)
    val revokedTokens: MutableSet<String> = ConcurrentHashMap.newKeySet()

    val verifier: JWTVerifier = JWT.require(algorithm)
        .withIssuer(ISSUER)
        .withAudience(AUDIENCE)
        .build()

    fun generateToken(userId: String, email: String): String = JWT.create()
        .withIssuer(ISSUER)
        .withAudience(AUDIENCE)
        .withSubject(userId)
        .withClaim("email", email)
        .withIssuedAt(Date())
        .withExpiresAt(Date(System.currentTimeMillis() + EXPIRY_MS))
        .sign(algorithm)
}

object ResetTokenStore {
    private data class Entry(val userId: UUID, val expiresAt: Instant)
    private val tokens = ConcurrentHashMap<String, Entry>()
    private val random = SecureRandom()

    fun issue(userId: UUID): String {
        val bytes = ByteArray(24)
        random.nextBytes(bytes)
        val token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
        tokens[token] = Entry(userId, Instant.now().plusSeconds(900)) // 15 min
        return token
    }

    fun consume(token: String): UUID? {
        val entry = tokens.remove(token) ?: return null
        return if (entry.expiresAt.isAfter(Instant.now())) entry.userId else null
    }
}

fun Application.configureJwtAuth() {
    install(Authentication) {
        jwt("auth-jwt") {
            realm = "FamilyGrid"
            verifier(JwtConfig.verifier)
            validate { credential ->
                val raw = request.headers[HttpHeaders.Authorization]?.removePrefix("Bearer ")?.trim()
                if (raw != null && raw !in JwtConfig.revokedTokens && credential.payload.subject != null) {
                    JWTPrincipal(credential.payload)
                } else {
                    null
                }
            }
            challenge { _, _ ->
                call.respond(HttpStatusCode.Unauthorized, ApiError("unauthorized", "Invalid or expired token", 401))
            }
        }
    }
}

fun Route.authRoutes() {
    route("/api/v1/auth") {
        post("/signup") {
            val req = call.receive<SignupRequest>()
            val email = req.email.trim().lowercase()
            if (req.fullName.isBlank() || !email.contains("@") || req.password.length < 8) {
                call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", "Provide a valid name, email, and password (min 8 chars)", 400))
                return@post
            }

            val existing = transaction { UsersTable.selectAll().where { UsersTable.email eq email }.singleOrNull() }
            if (existing != null) {
                call.respond(HttpStatusCode.Conflict, ApiError("conflict", "An account with this email already exists", 409))
                return@post
            }

            val hash = BCrypt.hashpw(req.password, BCrypt.gensalt(12))
            val id = UUID.randomUUID()
            val now = Instant.now()
            transaction {
                UsersTable.insert {
                    it[UsersTable.id] = id
                    it[UsersTable.email] = email
                    it[passwordHash] = hash
                    it[fullName] = req.fullName.trim()
                    it[isActive] = true
                    it[createdAt] = now
                    it[updatedAt] = now
                }
            }
            val user = UserDto(id.toString(), email, req.fullName.trim(), true, now.toString())
            val token = JwtConfig.generateToken(user.id, user.email)
            call.respond(HttpStatusCode.Created, AuthResponse(token, user, "Account created successfully"))
        }

        post("/login") {
            val req = call.receive<LoginRequest>()
            val email = req.email.trim().lowercase()
            val row = transaction { UsersTable.selectAll().where { UsersTable.email eq email }.singleOrNull() }
            if (row == null || !BCrypt.checkpw(req.password, row[UsersTable.passwordHash])) {
                call.respond(HttpStatusCode.Unauthorized, ApiError("invalid_credentials", "Invalid email or password", 401))
                return@post
            }
            val user = UserDto(
                row[UsersTable.id].toString(),
                row[UsersTable.email],
                row[UsersTable.fullName],
                row[UsersTable.isActive],
                row[UsersTable.createdAt].toString(),
            )
            val token = JwtConfig.generateToken(user.id, user.email)
            call.respond(HttpStatusCode.OK, AuthResponse(token, user, "Signed in successfully"))
        }

        post("/forgot-password") {
            val req = call.receive<ForgotPasswordRequest>()
            val email = req.email.trim().lowercase()
            val row = transaction { UsersTable.selectAll().where { UsersTable.email eq email }.singleOrNull() }
            val devToken = if (row != null) ResetTokenStore.issue(row[UsersTable.id]) else null
            call.respond(
                HttpStatusCode.OK,
                MessageResponse(
                    message = "If an account exists for that email, a password reset token has been generated.",
                    resetToken = devToken,
                ),
            )
        }

        post("/reset-password") {
            val req = call.receive<ResetPasswordRequest>()
            if (req.token.isBlank()) {
                call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", "Reset token is required", 400))
                return@post
            }
            if (req.newPassword.length < 8) {
                call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", "New password must be at least 8 characters", 400))
                return@post
            }
            val userId = ResetTokenStore.consume(req.token.trim())
            if (userId == null) {
                call.respond(HttpStatusCode.BadRequest, ApiError("invalid_token", "Reset token is invalid or expired", 400))
                return@post
            }
            val newHash = BCrypt.hashpw(req.newPassword, BCrypt.gensalt(12))
            transaction {
                UsersTable.update({ UsersTable.id eq userId }) {
                    it[passwordHash] = newHash
                    it[updatedAt] = Instant.now()
                }
            }
            call.respond(HttpStatusCode.OK, MessageResponse("Password updated successfully. You can now sign in."))
        }

        authenticate("auth-jwt") {
            post("/logout") {
                val raw = call.request.headers[HttpHeaders.Authorization]?.removePrefix("Bearer ")?.trim()
                if (raw != null) JwtConfig.revokedTokens.add(raw)
                call.respond(HttpStatusCode.OK, MessageResponse("Signed out successfully"))
            }

            get("/me") {
                val principal = call.principal<JWTPrincipal>()!!
                val userId = UUID.fromString(principal.payload.subject)
                val row = transaction { UsersTable.selectAll().where { UsersTable.id eq userId }.singleOrNull() }
                if (row == null) {
                    call.respond(HttpStatusCode.NotFound, ApiError("not_found", "User not found", 404))
                    return@get
                }
                call.respond(
                    UserDto(
                        row[UsersTable.id].toString(),
                        row[UsersTable.email],
                        row[UsersTable.fullName],
                        row[UsersTable.isActive],
                        row[UsersTable.createdAt].toString(),
                    ),
                )
            }

            put("/me") {
                val principal = call.principal<JWTPrincipal>()!!
                val userId = UUID.fromString(principal.payload.subject)
                val req = call.receive<UpdateProfileRequest>()
                val email = req.email.trim().lowercase()
                if (req.fullName.isBlank() || !email.contains("@")) {
                    call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", "Valid name and email are required", 400))
                    return@put
                }
                val conflict = transaction {
                    UsersTable.selectAll().where { UsersTable.email eq email }.singleOrNull()
                        ?.takeIf { it[UsersTable.id] != userId }
                }
                if (conflict != null) {
                    call.respond(HttpStatusCode.Conflict, ApiError("conflict", "Email is already in use", 409))
                    return@put
                }
                val updated = transaction {
                    UsersTable.update({ UsersTable.id eq userId }) {
                        it[fullName] = req.fullName.trim()
                        it[UsersTable.email] = email
                        it[updatedAt] = Instant.now()
                    }
                    UsersTable.selectAll().where { UsersTable.id eq userId }.singleOrNull()
                } ?: run {
                    call.respond(HttpStatusCode.NotFound, ApiError("not_found", "User not found", 404))
                    return@put
                }
                call.respond(
                    UserDto(
                        updated[UsersTable.id].toString(),
                        updated[UsersTable.email],
                        updated[UsersTable.fullName],
                        updated[UsersTable.isActive],
                        updated[UsersTable.createdAt].toString(),
                    ),
                )
            }

            post("/change-password") {
                val principal = call.principal<JWTPrincipal>()!!
                val userId = UUID.fromString(principal.payload.subject)
                val req = call.receive<ChangePasswordRequest>()
                if (req.newPassword.length < 8) {
                    call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", "New password must be at least 8 characters", 400))
                    return@post
                }
                val row = transaction { UsersTable.selectAll().where { UsersTable.id eq userId }.singleOrNull() }
                if (row == null || !BCrypt.checkpw(req.currentPassword, row[UsersTable.passwordHash])) {
                    call.respond(HttpStatusCode.Unauthorized, ApiError("invalid_credentials", "Current password is incorrect", 401))
                    return@post
                }
                val newHash = BCrypt.hashpw(req.newPassword, BCrypt.gensalt(12))
                transaction {
                    UsersTable.update({ UsersTable.id eq userId }) {
                        it[passwordHash] = newHash
                        it[updatedAt] = Instant.now()
                    }
                }
                call.respond(HttpStatusCode.OK, MessageResponse("Password changed successfully."))
            }

            delete("/me") {
                val principal = call.principal<JWTPrincipal>()!!
                val userId = UUID.fromString(principal.payload.subject)
                val raw = call.request.headers[HttpHeaders.Authorization]?.removePrefix("Bearer ")?.trim()
                val deleted = transaction { UsersTable.deleteWhere { UsersTable.id eq userId } > 0 }
                if (!deleted) {
                    call.respond(HttpStatusCode.NotFound, ApiError("not_found", "User not found", 404))
                    return@delete
                }
                if (raw != null) JwtConfig.revokedTokens.add(raw)
                call.respond(HttpStatusCode.OK, MessageResponse("Account and associated data permanently deleted."))
            }
        }
    }
}
