package com.familygrid.ktor.plugins

import com.familygrid.ktor.models.*
import com.familygrid.ktor.services.NotFoundException
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.requestvalidation.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.response.*
import java.util.UUID

fun Application.configureValidationAndErrors() {
    install(RequestValidation) {
        validate<CreateUserRequest> { req ->
            when {
                req.email.isBlank() || !req.email.contains("@") -> ValidationResult.Invalid("A valid email is required")
                req.fullName.isBlank() -> ValidationResult.Invalid("fullName is required")
                req.passwordHash.isBlank() -> ValidationResult.Invalid("passwordHash is required")
                else -> ValidationResult.Valid
            }
        }
        validate<CreateFamilyMemberRequest> { req ->
            when {
                !isUuid(req.ownerUserId) -> ValidationResult.Invalid("ownerUserId must be a valid UUID")
                req.fullName.isBlank() -> ValidationResult.Invalid("fullName is required")
                req.relationship.isBlank() -> ValidationResult.Invalid("relationship is required")
                else -> ValidationResult.Valid
            }
        }
        validate<CreateMeasurementRequest> { req ->
            val allowedUnits = setOf("cm", "in", "mm", "kg", "lb")
            when {
                !isUuid(req.familyMemberId) -> ValidationResult.Invalid("familyMemberId must be a valid UUID")
                req.category.isBlank() -> ValidationResult.Invalid("category is required")
                req.value <= 0 -> ValidationResult.Invalid("value must be greater than 0")
                req.unit !in allowedUnits -> ValidationResult.Invalid("unit must be one of $allowedUnits")
                else -> ValidationResult.Valid
            }
        }
        validate<CreateBrandRequest> { req ->
            if (req.name.isBlank()) ValidationResult.Invalid("name is required") else ValidationResult.Valid
        }
        validate<CreateSizeRequest> { req ->
            val allowedFit = setOf("runs_small", "just_right", "runs_large")
            when {
                !isUuid(req.familyMemberId) -> ValidationResult.Invalid("familyMemberId must be a valid UUID")
                req.itemType.isBlank() || req.sizeLabel.isBlank() -> ValidationResult.Invalid("itemType and sizeLabel are required")
                req.fitFeedback !in allowedFit -> ValidationResult.Invalid("fitFeedback must be one of $allowedFit")
                else -> ValidationResult.Valid
            }
        }
        validate<CreatePurchaseRequest> { req ->
            when {
                !isUuid(req.familyMemberId) -> ValidationResult.Invalid("familyMemberId must be a valid UUID")
                req.itemName.isBlank() -> ValidationResult.Invalid("itemName is required")
                req.price < 0 -> ValidationResult.Invalid("price cannot be negative")
                req.currency.length != 3 -> ValidationResult.Invalid("currency must be a 3-letter ISO code")
                else -> ValidationResult.Valid
            }
        }
        validate<CreateNoteRequest> { req ->
            when {
                !isUuid(req.authorUserId) -> ValidationResult.Invalid("authorUserId must be a valid UUID")
                req.title.isBlank() || req.body.isBlank() -> ValidationResult.Invalid("title and body are required")
                else -> ValidationResult.Valid
            }
        }
    }

    install(StatusPages) {
        exception<RequestValidationException> { call, cause ->
            call.respond(HttpStatusCode.BadRequest, ApiError("validation_error", cause.reasons.joinToString("; "), 400))
        }
        exception<NotFoundException> { call, cause ->
            call.respond(HttpStatusCode.NotFound, ApiError("not_found", cause.message ?: "Resource not found", 404))
        }
        exception<IllegalArgumentException> { call, cause ->
            call.respond(HttpStatusCode.BadRequest, ApiError("bad_request", cause.message ?: "Invalid argument", 400))
        }
        exception<Throwable> { call, _ ->
            call.respond(HttpStatusCode.InternalServerError, ApiError("internal_error", "Unexpected server error", 500))
        }
    }
}

private fun isUuid(value: String): Boolean = runCatching { UUID.fromString(value) }.isSuccess
