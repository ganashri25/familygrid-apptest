package com.familygrid.ktor

import com.familygrid.ktor.auth.authRoutes
import com.familygrid.ktor.auth.configureJwtAuth
import com.familygrid.ktor.db.DatabaseFactory
import com.familygrid.ktor.plugins.configureValidationAndErrors
import com.familygrid.ktor.routes.familyGridRoutes
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.plugins.calllogging.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.plugins.cors.routing.*
import io.ktor.server.routing.*
import kotlinx.serialization.json.Json

fun main(args: Array<String>) = io.ktor.server.netty.EngineMain.main(args)

fun Application.module(connectDb: Boolean = true) {
    if (connectDb) {
        val dbConfig = environment.config.config("db")
        DatabaseFactory.init(
            host = dbConfig.property("host").getString(),
            port = dbConfig.property("port").getString(),
            name = dbConfig.property("name").getString(),
            user = dbConfig.propertyOrNull("user")?.getString()
                ?: error("DB_USER environment variable is required"),
            password = dbConfig.propertyOrNull("password")?.getString()
                ?: error("DB_PASSWORD environment variable is required"),
            sslMode = dbConfig.property("sslMode").getString(),
        )
    }

    install(CallLogging)
    install(CORS) {
        allowMethod(HttpMethod.Options)
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Put)
        allowMethod(HttpMethod.Delete)
        allowHeader(HttpHeaders.ContentType)
        allowHeader(HttpHeaders.Authorization)
        anyHost()
    }
    install(ContentNegotiation) {
        json(Json { ignoreUnknownKeys = true; prettyPrint = false })
    }
    configureValidationAndErrors()
    if (connectDb) {
        configureJwtAuth()
    }

    routing {
        if (connectDb) {
            authRoutes()
        }
        familyGridRoutes()
    }
}
