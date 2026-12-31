# FamilyGrid Database (PostgreSQL)

## Structure

- `docker-compose.yml` — local PostgreSQL 16 container
- `migrations/001_initial_schema.sql` — initial tables (`families`, `members`, `tasks`)
- `seeds/001_sample_data.sql` — optional sample development data

## Run locally

```bash
docker compose up -d
```

Database connection string:
`postgresql://familygrid:familygrid_dev@localhost:5432/familygrid`
