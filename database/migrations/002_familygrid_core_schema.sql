-- 002_familygrid_core_schema.sql
-- Core schema for users, family_members, measurements, brands, sizes, purchases, and notes.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper function to keep updated_at current on every UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(120) NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_users_email_not_blank CHECK (LENGTH(TRIM(email)) > 0)
);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. family_members
CREATE TABLE IF NOT EXISTS family_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name       VARCHAR(120) NOT NULL,
    relationship    VARCHAR(50) NOT NULL,
    date_of_birth   DATE,
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_family_members_name_not_blank CHECK (LENGTH(TRIM(full_name)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_family_members_owner ON family_members(owner_user_id);

CREATE TRIGGER trg_family_members_updated_at
    BEFORE UPDATE ON family_members
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. measurements
CREATE TABLE IF NOT EXISTS measurements (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id    UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    category            VARCHAR(50) NOT NULL, -- e.g. chest, waist, foot_length, height
    value               NUMERIC(8, 2) NOT NULL,
    unit                VARCHAR(16) NOT NULL, -- e.g. cm, in, kg, lb
    measured_at         DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_measurements_positive CHECK (value > 0),
    CONSTRAINT chk_measurements_unit CHECK (unit IN ('cm', 'in', 'mm', 'kg', 'lb'))
);

CREATE INDEX IF NOT EXISTS idx_measurements_member ON measurements(family_member_id);

CREATE TRIGGER trg_measurements_updated_at
    BEFORE UPDATE ON measurements
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. brands
CREATE TABLE IF NOT EXISTS brands (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(120) NOT NULL UNIQUE,
    website_url     TEXT,
    category        VARCHAR(60), -- e.g. clothing, footwear, kids
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_brands_name_not_blank CHECK (LENGTH(TRIM(name)) > 0)
);

CREATE TRIGGER trg_brands_updated_at
    BEFORE UPDATE ON brands
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 5. sizes
CREATE TABLE IF NOT EXISTS sizes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id    UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    brand_id            UUID REFERENCES brands(id) ON DELETE SET NULL,
    item_type           VARCHAR(60) NOT NULL, -- e.g. shirt, jeans, shoes
    size_label          VARCHAR(32) NOT NULL, -- e.g. M, 32, UK 8
    fit_feedback        VARCHAR(32) DEFAULT 'just_right',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_sizes_fit CHECK (fit_feedback IN ('runs_small', 'just_right', 'runs_large'))
);

CREATE INDEX IF NOT EXISTS idx_sizes_member ON sizes(family_member_id);
CREATE INDEX IF NOT EXISTS idx_sizes_brand ON sizes(brand_id);

CREATE TRIGGER trg_sizes_updated_at
    BEFORE UPDATE ON sizes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. purchases
CREATE TABLE IF NOT EXISTS purchases (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_member_id    UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
    brand_id            UUID REFERENCES brands(id) ON DELETE SET NULL,
    size_id             UUID REFERENCES sizes(id) ON DELETE SET NULL,
    item_name           VARCHAR(160) NOT NULL,
    price               NUMERIC(10, 2) NOT NULL,
    currency            CHAR(3) NOT NULL DEFAULT 'USD',
    store_name          VARCHAR(120),
    purchased_at        DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_purchases_price_non_negative CHECK (price >= 0),
    CONSTRAINT chk_purchases_currency_len CHECK (CHAR_LENGTH(currency) = 3)
);

CREATE INDEX IF NOT EXISTS idx_purchases_member ON purchases(family_member_id);
CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(purchased_at);

CREATE TRIGGER trg_purchases_updated_at
    BEFORE UPDATE ON purchases
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. notes
CREATE TABLE IF NOT EXISTS notes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    family_member_id    UUID REFERENCES family_members(id) ON DELETE CASCADE,
    title               VARCHAR(160) NOT NULL,
    body                TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_notes_title_not_blank CHECK (LENGTH(TRIM(title)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_notes_author ON notes(author_user_id);
CREATE INDEX IF NOT EXISTS idx_notes_member ON notes(family_member_id);

CREATE TRIGGER trg_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
