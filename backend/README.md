# FamilyGrid Backend (Kotlin + Spring Boot)

## Structure

- `src/main/kotlin/com/familygrid/backend/FamilyGridBackendApplication.kt` — entry point
- `src/main/kotlin/com/familygrid/backend/controller/HealthController.kt` — `GET /api/v1/health`
- `src/main/resources/application.yml` — PostgreSQL & server configuration

## Run locally

1. Start PostgreSQL from `../database/docker-compose.yml`.
2. Ensure JDK 17+ and Gradle are installed.
3. Run:
   ```bash
   gradle bootRun
   ```
   The API listens on `http://localhost:8080`.
