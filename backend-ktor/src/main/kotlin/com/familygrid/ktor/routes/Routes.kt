package com.familygrid.ktor.routes

import com.familygrid.ktor.models.*
import com.familygrid.ktor.services.FamilyGridService
import io.ktor.http.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import java.time.Instant
import java.util.UUID

fun Route.familyGridRoutes(service: FamilyGridService = FamilyGridService()) {
    route("/api/v1") {
        get("/health") {
            call.respond(HealthResponse(timestamp = Instant.now().toString()))
        }

        route("/users") {
            get { call.respond(service.listUsers()) }
            get("/{id}") { call.respond(service.getUser(parseUuid(call.parameters["id"]))) }
            post { call.respond(HttpStatusCode.Created, service.createUser(call.receive())) }
            delete("/{id}") { service.deleteUser(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/family-members") {
            get { call.respond(service.listMembers()) }
            post { call.respond(HttpStatusCode.Created, service.createMember(call.receive())) }
            put("/{id}") { call.respond(service.updateMember(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deleteMember(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/measurements") {
            get { call.respond(service.listMeasurements()) }
            post { call.respond(HttpStatusCode.Created, service.createMeasurement(call.receive())) }
            put("/{id}") { call.respond(service.updateMeasurement(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deleteMeasurement(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/brands") {
            get { call.respond(service.listBrands()) }
            post { call.respond(HttpStatusCode.Created, service.createBrand(call.receive())) }
            put("/{id}") { call.respond(service.updateBrand(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deleteBrand(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/sizes") {
            get { call.respond(service.listSizes()) }
            post { call.respond(HttpStatusCode.Created, service.createSize(call.receive())) }
            put("/{id}") { call.respond(service.updateSize(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deleteSize(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/purchases") {
            get { call.respond(service.listPurchases()) }
            post { call.respond(HttpStatusCode.Created, service.createPurchase(call.receive())) }
            put("/{id}") { call.respond(service.updatePurchase(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deletePurchase(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }

        route("/notes") {
            get { call.respond(service.listNotes()) }
            post { call.respond(HttpStatusCode.Created, service.createNote(call.receive())) }
            put("/{id}") { call.respond(service.updateNote(parseUuid(call.parameters["id"]), call.receive())) }
            delete("/{id}") { service.deleteNote(parseUuid(call.parameters["id"])); call.respond(HttpStatusCode.NoContent) }
        }
    }
}

private fun parseUuid(raw: String?): UUID =
    UUID.fromString(raw ?: throw IllegalArgumentException("Missing id parameter"))
