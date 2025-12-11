# How to Execute the Migration

## Quick Start

**⚠️ IMPORTANT: Create destination schema first!**

Before running migration, ensure the destination database schema exists:

```bash
# 0. Create destination schema (RUN THIS FIRST!)
psql -d cardinal-db -f destination_db_creation_ddl.sql
```

Then execute these scripts **in order** on your **destination database** (`cardinal-db`):

```bash
# 1. Setup FDW connection
psql -d cardinal-db -f 01_setup_fdw.sql

# 2. Create foreign tables
psql -d cardinal-db -f 02_create_foreign_tables.sql

# 3. Create helper functions
psql -d cardinal-db -f 03_helper_functions.sql

# 4. Create migration functions
psql -d cardinal-db -f 04_migration_functions.sql

# 5. Create orchestrator function
psql -d cardinal-db -f 05_master_orchestrator.sql

# 6. Run the migration
psql -d cardinal-db -c "SELECT * FROM run_full_migration();"

# 7. Verify migration
psql -d cardinal-db -f 06_verify_migration.sql
```

---

## Detailed Steps

### Prerequisites

1. **✅ Destination database schema MUST exist (CRITICAL!)**
   - **Run this FIRST:** `psql -d cardinal-db -f destination_db_creation_ddl.sql`
   - This creates all tables with `source_id` columns
   - **Without this, migration will fail with "relation does not exist" errors**

2. **Network access** to source database
   - Source: `ep-muddy-glade-ab4rkq1v-pooler.eu-west-2.aws.neon.tech`
   - Database: `cardinal_old_prod`
   - Credentials: `cardinal_old_prod_owner` / `npg_GTPzr1CbVv2O`

3. **PostgreSQL client tools** installed (`psql`)

---

### Step 1: Setup FDW Connection

**File:** `01_setup_fdw.sql`

**What it does:**
- Enables `postgres_fdw` extension
- Creates foreign server connection to source database
- Sets up user mapping with credentials

**Run:**
```bash
psql -d cardinal-db -f 01_setup_fdw.sql
```

**Verify:**
```sql
-- Check if extension is enabled
SELECT * FROM pg_extension WHERE extname = 'postgres_fdw';

-- Check if foreign server exists
SELECT * FROM pg_foreign_server WHERE srvname = 'source_db_server';
```

---

### Step 2: Create Foreign Tables

**File:** `02_create_foreign_tables.sql`

**What it does:**
- Creates foreign table definitions for all source tables
- These tables allow querying source database as if they were local

**Run:**
```bash
psql -d cardinal-db -f 02_create_foreign_tables.sql
```

**Verify:**
```sql
-- Test connection by querying a foreign table
SELECT COUNT(*) FROM source_subjects;
SELECT COUNT(*) FROM source_students;
```

**If you get errors:**
- Check network connectivity
- Verify credentials in `01_setup_fdw.sql`
- Check SSL mode settings

---

### Step 3: Create Helper Functions

**File:** `03_helper_functions.sql`

**What it does:**
- Creates utility functions:
  - `lookup_uuid_by_source_id()` - Finds UUID by source_id
  - `get_or_create_category()` - Normalizes categories

**Run:**
```bash
psql -d cardinal-db -f 03_helper_functions.sql
```

**Verify:**
```sql
-- Check if functions exist
SELECT proname FROM pg_proc 
WHERE proname IN ('lookup_uuid_by_source_id', 'get_or_create_category');
```

---

### Step 4: Create Migration Functions

**File:** `04_migration_functions.sql`

**What it does:**
- Creates individual migration functions for each table
- Each function handles data transformation and insertion

**Run:**
```bash
psql -d cardinal-db -f 04_migration_functions.sql
```

**Verify:**
```sql
-- Check if migration functions exist
SELECT proname FROM pg_proc 
WHERE proname LIKE 'migrate_%'
ORDER BY proname;
```

**Expected functions:**
- `migrate_subjects()`
- `migrate_students()`
- `migrate_parents()`
- `migrate_users()`
- `migrate_assignments()`
- `migrate_issues()`
- `migrate_emails()`
- `migrate_students_subjects()`
- `migrate_assignments_students()`
- `migrate_assignments_subjects()`
- `migrate_student_parents()`
- `migrate_students_issues()`
- `migrate_tutors_subjects()`
- `migrate_assignment_sessions()`

---

### Step 5: Create Master Orchestrator

**File:** `05_master_orchestrator.sql`

**What it does:**
- Creates `run_full_migration()` function
- This function runs all migration functions in the correct order

**Run:**
```bash
psql -d cardinal-db -f 05_master_orchestrator.sql
```

**Verify:**
```sql
-- Check if orchestrator function exists
SELECT proname FROM pg_proc WHERE proname = 'run_full_migration';
```

---

### Step 6: Execute Migration

**Option A: Run Everything at Once (Recommended)**

```bash
psql -d cardinal-db -c "SELECT * FROM run_full_migration();"
```

**Option B: Run in Transaction (Safer - can rollback)**

```bash
psql -d cardinal-db <<EOF
BEGIN;
SELECT * FROM run_full_migration();
COMMIT;
EOF
```

**Option C: Run Step-by-Step (For Testing)**

```sql
-- Test individual tables first
SELECT * FROM migrate_subjects();
SELECT * FROM migrate_students();
SELECT * FROM migrate_parents();
-- ... etc
```

**What to expect:**
- Progress notices in the output
- Each step shows: table name, records migrated, duration
- Total time: ~15-20 minutes for full migration

**Example output:**
```
NOTICE:  ========================================
NOTICE:  Starting Full Migration
NOTICE:  ========================================
NOTICE:  ✓ subjects: 459 records in 1.23 seconds
NOTICE:  ✓ students: 4097 records in 10.45 seconds
...
NOTICE:  ========================================
NOTICE:  Migration Complete!
NOTICE:  ========================================
```

---

### Step 7: Verify Migration

**File:** `06_verify_migration.sql`

**What it does:**
- Compares row counts between source and destination
- Identifies missing records
- Checks for records without `source_id`

**Run:**
```bash
psql -d cardinal-db -f 06_verify_migration.sql
```

**Or run manually:**
```sql
-- Quick check: Compare counts
SELECT 
    'subjects' as table_name,
    (SELECT COUNT(*) FROM source_subjects) as source_count,
    (SELECT COUNT(*) FROM subjects WHERE source_id IS NOT NULL) as migrated_count,
    (SELECT COUNT(*) FROM source_subjects) - 
    (SELECT COUNT(*) FROM subjects WHERE source_id IS NOT NULL) as difference
UNION ALL
SELECT 'students',
    (SELECT COUNT(*) FROM source_students),
    (SELECT COUNT(*) FROM students WHERE source_id IS NOT NULL),
    (SELECT COUNT(*) FROM source_students) - 
    (SELECT COUNT(*) FROM students WHERE source_id IS NOT NULL);
```

**Expected result:**
- All differences should be `0`
- All migrated records should have `source_id` set

---

## Using pgAdmin or Other GUI Tools

If you prefer using pgAdmin or another GUI:

1. **Open Query Tool** in your destination database
2. **Run each SQL file** in order (1-5)
3. **Execute the migration:**
   ```sql
   SELECT * FROM run_full_migration();
   ```
4. **Run verification:**
   - Open `06_verify_migration.sql` in Query Tool
   - Execute it

---

## Troubleshooting

### Error: "relation source_subjects does not exist"
**Solution:** Run `02_create_foreign_tables.sql` first

### Error: "function migrate_subjects() does not exist"
**Solution:** Run `04_migration_functions.sql` first

### Error: "connection to server failed"
**Solution:** 
- Check network connectivity
- Verify credentials in `01_setup_fdw.sql`
- Check if source database is accessible

### Error: "Record not found in users with source_id=123"
**Solution:** 
- Ensure migration functions run in correct order
- Check if referenced table was migrated first
- Re-run the migration (it's safe - uses `ON CONFLICT DO NOTHING`)

### Migration Failed Partway
**Solution:**
- Migration functions are **idempotent** (safe to re-run)
- Simply re-run: `SELECT * FROM run_full_migration();`
- Already migrated records will be skipped

---

## Resuming Failed Migration

If migration fails partway:

1. **Check what's already migrated:**
   ```sql
   SELECT 
       'subjects' as table_name,
       COUNT(*) as migrated_count
   FROM subjects WHERE source_id IS NOT NULL
   UNION ALL
   SELECT 'students', COUNT(*) 
   FROM students WHERE source_id IS NOT NULL;
   ```

2. **Re-run the migration:**
   ```sql
   -- Safe to re-run - skips already migrated records
   SELECT * FROM run_full_migration();
   ```

3. **Or run individual functions:**
   ```sql
   -- Only migrate what's missing
   SELECT * FROM migrate_students();
   ```

---

## Performance Tips

1. **Run during off-peak hours** - Network latency affects speed
2. **Ensure stable connection** - FDW requires continuous connection
3. **Monitor progress** - Check logs for each step
4. **Large tables take time:**
   - `emails` (~47K rows): ~2-3 minutes
   - `assignment_sessions` (~130K rows): ~5-10 minutes

---

## Complete One-Liner (All Steps)

```bash
# Step 0: Create destination schema (REQUIRED FIRST!)
psql -d cardinal-db -f destination_db_creation_ddl.sql && \

# Run all setup steps
psql -d cardinal-db -f 01_setup_fdw.sql && \
psql -d cardinal-db -f 02_create_foreign_tables.sql && \
psql -d cardinal-db -f 03_helper_functions.sql && \
psql -d cardinal-db -f 04_migration_functions.sql && \
psql -d cardinal-db -f 05_master_orchestrator.sql && \
echo "Setup complete! Now run: SELECT * FROM run_full_migration();"
```

---

## After Migration

Once migration is verified:

1. **Optional: Cleanup FDW** (if no longer needed):
   ```sql
   -- Drop foreign tables
   DROP FOREIGN TABLE source_subjects CASCADE;
   DROP FOREIGN TABLE source_students CASCADE;
   -- ... etc
   
   -- Drop foreign server
   DROP SERVER source_db_server CASCADE;
   ```

2. **Keep FDW if you need to:**
   - Re-sync data later
   - Verify data integrity
   - Run additional migrations

---

## Summary

**Minimum steps to execute:**
1. ✅ **Create destination schema:** `psql -d cardinal-db -f destination_db_creation_ddl.sql`
2. ✅ Run scripts 01-05 (one-time setup)
3. ✅ Execute: `SELECT * FROM run_full_migration();`
4. ✅ Verify: `psql -d cardinal-db -f 06_verify_migration.sql`

**Total time:** ~20-30 minutes (setup + migration)

**Safe to re-run:** Yes - all functions use `ON CONFLICT DO NOTHING`

