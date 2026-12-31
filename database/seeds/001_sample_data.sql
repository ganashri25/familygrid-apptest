-- 001_sample_data.sql
-- Optional local development seed data

INSERT INTO families (id, name)
VALUES ('00000000-0000-0000-0000-000000000001', 'Sample Family')
ON CONFLICT (id) DO NOTHING;

INSERT INTO members (family_id, full_name, email, role)
VALUES ('00000000-0000-0000-0000-000000000001', 'Alex Rivera', 'alex@example.com', 'admin')
ON CONFLICT (email) DO NOTHING;
