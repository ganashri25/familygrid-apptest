-- 001_initial_schema.sql
-- Baseline schema for FamilyGrid

CREATE TABLE IF NOT EXISTS families (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(120) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS members (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    full_name   VARCHAR(120) NOT NULL,
    email       VARCHAR(255) UNIQUE,
    role        VARCHAR(32) NOT NULL DEFAULT 'member',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id   UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES members(id) ON DELETE SET NULL,
    title       VARCHAR(200) NOT NULL,
    status      VARCHAR(32) NOT NULL DEFAULT 'pending',
    due_date    DATE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
