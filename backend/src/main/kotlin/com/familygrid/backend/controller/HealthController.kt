package com.familygrid.backend.controller

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.time.Instant

@RestController
@RequestMapping("/api/v1")
class HealthController {

    @GetMapping("/health")
    fun health(): Map<String, Any> = mapOf(
        "service" to "familygrid-backend",
        "status" to "ok",
        "timestamp" to Instant.now().toString()
    )
}
