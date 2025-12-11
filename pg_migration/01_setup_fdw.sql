-- ============================================
-- Setup Foreign Data Wrapper (FDW)
-- Run this on DESTINATION database (cardinal-db)
-- ============================================

-- Enable postgres_fdw extension
CREATE EXTENSION IF NOT EXISTS postgres_fdw;

-- Create foreign server connection to source database
CREATE SERVER IF NOT EXISTS source_db_server
FOREIGN DATA WRAPPER postgres_fdw
OPTIONS (
    host 'ep-muddy-glade-ab4rkq1v-pooler.eu-west-2.aws.neon.tech',
    port '5432',
    dbname 'cardinal_old_prod',
    sslmode 'require'
    -- SSL Mode Options:
    -- 'disable' - No SSL (NOT recommended for production, especially over internet)
    -- 'allow' - Try non-SSL first, fall back to SSL if available
    -- 'prefer' - Try SSL first, fall back to non-SSL if unavailable (default)
    -- 'require' - Require SSL connection (recommended for cloud/Neon databases)
    -- 'verify-ca' - Require SSL and verify certificate authority
    -- 'verify-full' - Require SSL, verify CA and hostname match (most secure)
    --
    -- For Neon databases: Use 'require' (no certificate verification needed)
    -- For local/internal: Could use 'prefer' or 'disable' if behind VPN
);

-- Create user mapping (credentials)
-- FOR CURRENT_USER means: use these credentials when connecting as the current database user
-- The 'user' in OPTIONS is the username on the REMOTE (source) database
CREATE USER MAPPING IF NOT EXISTS FOR CURRENT_USER
SERVER source_db_server
OPTIONS (
    user 'cardinal_old_prod_owner',  -- Remote username (on source DB)
    password 'npg_GTPzr1CbVv2O'       -- Remote password
);

-- Optional: Create user mapping for a specific role (if that role exists locally)
-- Uncomment and modify if you want to create a specific role:
-- CREATE ROLE cardinal_old_prod_owner LOGIN PASSWORD 'your_local_password';
-- CREATE USER MAPPING IF NOT EXISTS FOR cardinal_old_prod_owner
-- SERVER source_db_server
-- OPTIONS (
--     user 'cardinal_old_prod_owner',
--     password 'npg_GTPzr1CbVv2O'
-- );

-- Verify connection AFTER running 02_create_foreign_tables.sql
-- Test FDW connection by querying a foreign table:
-- SELECT COUNT(*) FROM source_subjects LIMIT 1;

