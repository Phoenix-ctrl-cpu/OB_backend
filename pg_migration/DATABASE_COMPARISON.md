# Database Schema Comparison
## cardinal_old_prod (Source) vs cardinal-db (Destination)

**Date:** 2025-11-12  
**Source Database:** cardinal_old_prod (PostgreSQL - Legacy)  
**Destination Database:** cardinal-db (PostgreSQL - New)

---

## Executive Summary

| Metric | Source (cardinal_old_prod) | Destination (cardinal-db) |
|--------|----------------|--------------------------|
| **Total Tables** | 17 | 21 |
| **Total Rows** | 269,985 | 0 (to be migrated) |
| **ID Type** | INTEGER (auto-increment) | UUID |
| **Framework** | Ruby on Rails | TypeORM/NestJS |
| **Schema Style** | Rails conventions | Modern API conventions |

---

## Database Overview

### Source Database (cardinal_old_prod)

**Technology Stack:**
- Ruby on Rails application
- Devise for authentication
- PaperTrail for audit logging
- PostgreSQL with INTEGER primary keys

**Key Characteristics:**
- Rails naming conventions (pluralized tables)
- `created_at` / `updated_at` timestamps
- Devise authentication columns
- Audit trail via `versions` table
- Simple foreign key relationships

### Destination Database (cardinal-db)

**Technology Stack:**
- NestJS/Node.js application
- TypeORM for database access
- PostgreSQL with UUID primary keys
- Role-based access control (RBAC)

**Key Characteristics:**
- UUID primary keys for distributed systems
- Soft delete flags (`is_deleted`)
- Audit columns (`created_by`, `updated_by`)
- RBAC system (permissions, roles)
- Normalized structure (categories table)

---

## Table-by-Table Comparison

### Tables Present in Both Databases

#### 1. users

**Source (cardinal_old_prod):**
```
users (555 rows)
├─ id: INTEGER (PK)
├─ email: VARCHAR NOT NULL
├─ encrypted_password: VARCHAR NOT NULL
├─ reset_password_token: VARCHAR
├─ reset_password_sent_at: TIMESTAMP
├─ remember_created_at: TIMESTAMP
├─ sign_in_count: INTEGER
├─ current_sign_in_at: TIMESTAMP
├─ last_sign_in_at: TIMESTAMP
├─ current_sign_in_ip: VARCHAR
├─ last_sign_in_ip: VARCHAR
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ first_name: VARCHAR
├─ last_name: VARCHAR
├─ role: VARCHAR (e.g., 'admin', 'tutor')
└─ status: VARCHAR DEFAULT 'active'
```

**Destination (cardinal-db):**
```
users (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER (for migration)
├─ email: VARCHAR NOT NULL
├─ password_hash: TEXT NOT NULL
├─ first_name: VARCHAR NOT NULL
├─ last_name: VARCHAR NOT NULL
├─ type: VARCHAR NOT NULL (user type)
├─ status: VARCHAR DEFAULT 'active'
├─ sign_in_count: INTEGER DEFAULT 0
├─ current_sign_in_at: TIMESTAMPTZ
├─ last_sign_in_at: TIMESTAMPTZ
├─ current_sign_in_ip: VARCHAR
├─ last_sign_in_ip: VARCHAR
├─ reset_token: VARCHAR
├─ reset_token_expiry: TIMESTAMP
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- 🔄 `encrypted_password` → `password_hash`
- 🔄 `role` → `type` (plus separate RBAC tables)
- ❌ **Lost:** `remember_created_at`, `reset_password_sent_at`
- ✅ **Added:** `is_deleted`, `created_by`, `updated_by`, `source_id`

---

#### 2. students

**Source (cardinal_old_prod):**
```
students (4,097 rows)
├─ id: INTEGER (PK)
├─ email: VARCHAR
├─ first_name: VARCHAR
├─ last_name: VARCHAR
├─ street: VARCHAR
├─ city: VARCHAR
├─ state: VARCHAR
├─ zip: VARCHAR
├─ mobile_phone: VARCHAR
├─ home_phone: VARCHAR
├─ school: VARCHAR
├─ grade: VARCHAR
├─ date_of_birth: DATE
├─ notes: TEXT
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ gender: VARCHAR
├─ user_id: INTEGER (FK to users)
└─ status: VARCHAR DEFAULT 'prospective'
```

**Destination (cardinal-db):**
```
students (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ email: VARCHAR NOT NULL
├─ first_name: VARCHAR NOT NULL
├─ last_name: VARCHAR NOT NULL
├─ street: VARCHAR
├─ city: VARCHAR
├─ state: VARCHAR
├─ zip: VARCHAR
├─ school: VARCHAR
├─ grade: VARCHAR
├─ gender: VARCHAR DEFAULT 'prefer_not_to_say'
├─ notes: TEXT
├─ mobile_phone: VARCHAR
├─ home_phone: VARCHAR
├─ date_of_birth: DATE
├─ status: VARCHAR DEFAULT 'active'
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ❌ **Lost:** `user_id` (no FK to users in destination)
- ✅ **Added:** `is_deleted`, `created_by`, `updated_by`, `source_id`
- 🔄 Default status changed: 'prospective' → 'active'
- 🔄 Default gender changed to 'prefer_not_to_say'

---

#### 3. parents

**Source (cardinal_old_prod):**
```
parents (4,360 rows)
├─ id: INTEGER (PK)
├─ email: VARCHAR
├─ first_name: VARCHAR
├─ last_name: VARCHAR
├─ street: VARCHAR
├─ city: VARCHAR
├─ state: VARCHAR
├─ zip: VARCHAR
├─ mobile_phone: VARCHAR
├─ home_phone: VARCHAR
├─ work_phone: VARCHAR
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
└─ user_id: INTEGER (FK to users)
```

**Destination (cardinal-db):**
```
parents (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ email: VARCHAR NOT NULL
├─ first_name: VARCHAR NOT NULL
├─ last_name: VARCHAR NOT NULL
├─ street: VARCHAR
├─ city: VARCHAR
├─ state: VARCHAR
├─ zip: VARCHAR
├─ mobile_phone: VARCHAR
├─ home_phone: VARCHAR
├─ work_phone: VARCHAR
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ❌ **Lost:** `user_id` (no FK to users in destination)
- ✅ **Added:** `is_deleted`, `created_by`, `updated_by`, `source_id`
- 🔄 Email and name fields now NOT NULL

---

#### 4. subjects

**Source (cardinal_old_prod):**
```
subjects (459 rows)
├─ id: INTEGER (PK)
├─ name: VARCHAR
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

**Destination (cardinal-db):**
```
subjects (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ name: VARCHAR NOT NULL
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ✅ **Added:** `is_deleted`, `created_by`, `updated_by`, `source_id`
- 🔄 Name field now NOT NULL

---

#### 5. assignments

**Source (cardinal_old_prod):**
```
assignments (11,859 rows)
├─ id: INTEGER (PK)
├─ tutor_id: INTEGER (FK to tutors)
├─ client_rate: NUMERIC
├─ tutor_rate: NUMERIC
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
└─ status: VARCHAR DEFAULT 'active'
```

**Destination (cardinal-db):**
```
assignments (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ title: VARCHAR
├─ description: TEXT
├─ tutor_id: UUID NOT NULL (FK to... user_details?)
├─ status: VARCHAR DEFAULT 'active'
├─ client_rate: NUMERIC
├─ tutor_rate: NUMERIC
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ✅ **Added:** `title`, `description`, `is_deleted`, audit columns, `source_id`
- ⚠️ `tutor_id` references different table structure

---

#### 6. issues

**Source (cardinal_old_prod):**
```
issues (37 rows)
├─ id: INTEGER (PK)
├─ title: VARCHAR
├─ category: VARCHAR (e.g., 'Learning Disability')
├─ description: TEXT
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

**Destination (cardinal-db):**
```
issues (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ title: VARCHAR NOT NULL
├─ description: TEXT
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
├─ updated_by: UUID
└─ category_id: UUID NOT NULL (FK to categories)
```

**Key Differences:**
- 🔄 `category` (VARCHAR) → `category_id` (UUID FK)
- ✅ **Added:** `is_deleted`, audit columns, `source_id`
- ⚠️ Requires extracting categories to separate table

---

#### 7. emails

**Source (cardinal_old_prod):**
```
emails (47,748 rows)
├─ id: INTEGER (PK)
├─ recipients: TEXT
├─ subject: TEXT
├─ body: TEXT
├─ source: TEXT
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

**Destination (cardinal-db):**
```
emails (0 rows)
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ recipients: TEXT
├─ subject: TEXT
├─ body: TEXT
├─ source: TEXT
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ✅ **Added:** `created_by`, `updated_by`, `source_id`
- ✅ Minimal changes - easiest table to sync

---

#### 8. students_subjects (Junction Table)

**Source (cardinal_old_prod):**
```
students_subjects (1,226 rows)
├─ student_id: INTEGER (FK to students)
└─ subject_id: INTEGER (FK to subjects)
(No primary key - just composite FK)
```

**Destination (cardinal-db):**
```
students_subjects (0 rows)
├─ id: UUID (PK)
├─ student_id: UUID NOT NULL (FK to students)
├─ subject_id: UUID NOT NULL (FK to subjects)
├─ created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- ✅ **Added:** Proper `id` primary key
- ✅ **Added:** Timestamps and audit columns
- 🔄 Foreign keys now UUID type

---

### Tables Only in Source (Special Handling Required)

#### 9. tutors (541 rows)

**Must be split into:**
- `users` table (email, first_name, last_name, type='tutor')
- `user_details` table (secondary_email, phone, address, education, hourly_rate)

```
tutors
├─ id: INTEGER (PK)
├─ email: VARCHAR → users.email
├─ secondary_email: VARCHAR → user_details.secondary_email
├─ first_name: VARCHAR → users.first_name
├─ last_name: VARCHAR → users.last_name
├─ street: VARCHAR → user_details.street
├─ city: VARCHAR → user_details.city
├─ state: VARCHAR → user_details.state
├─ zip: VARCHAR → user_details.zip
├─ mobile_phone: VARCHAR → user_details.mobile_phone
├─ high_school: VARCHAR → user_details.high_school
├─ undergrad_university: VARCHAR → user_details.undergrad_university
├─ major: VARCHAR → user_details.major
├─ minor: VARCHAR → user_details.minor
├─ default_hourly_rate: NUMERIC → user_details.hourly_rate
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
└─ user_id: INTEGER (Link to users table)
```

**Migration Strategy:** Use FDW with stored procedures to split into users + user_details.

---

#### 10. tutoring_sessions (130,798 rows) → assignment_sessions

**Table renamed and enhanced:**

**Source:**
```
tutoring_sessions
├─ id: INTEGER (PK)
├─ assignment_id: INTEGER (FK)
├─ tutor_id: INTEGER (FK)
├─ date: DATE
├─ start_time: TIME
├─ end_time: TIME
├─ client_hourly_rate: NUMERIC
├─ tutor_hourly_rate: NUMERIC
├─ notes: TEXT
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

**Destination:**
```
assignment_sessions
├─ id: UUID (PK)
├─ source_id: INTEGER
├─ assignment_id: UUID (FK)
├─ tutor_id: UUID (FK)
├─ date: DATE
├─ start_time: TIME
├─ end_time: TIME
├─ duration: INTEGER (NEW - calculated)
├─ payment: NUMERIC (NEW - calculated)
├─ notes: TEXT
├─ status: VARCHAR DEFAULT 'active'
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Key Differences:**
- 🔄 `client_hourly_rate`, `tutor_hourly_rate` → removed, use `payment` field
- ✅ **Added:** `duration`, `payment`, `status`, `is_deleted`, audit columns

---

#### 11. versions (27,885 rows)

**Purpose:** PaperTrail audit trail for change tracking

```
versions
├─ id: INTEGER (PK)
├─ item_type: VARCHAR NOT NULL (e.g., 'Student')
├─ item_id: INTEGER NOT NULL
├─ event: VARCHAR NOT NULL (e.g., 'create', 'update')
├─ whodunnit: VARCHAR (user who made change)
├─ object: TEXT (serialized object state)
└─ created_at: TIMESTAMP
```

**Migration Strategy:**
- Archive separately (not needed in new system)
- OR: Keep source database as historical archive
- OR: Migrate to separate audit database

---

#### 12. schema_migrations (25 rows)

Rails migrations tracking table - not needed in destination (TypeORM uses `migrations` table instead).

---

### Renamed Junction Tables

These tables are structurally similar but renamed:

| Source | Destination | Rows | Notes |
|--------|-------------|------|-------|
| `assignments_students` | `assignment_students` | 12,006 | Added UUID id, timestamps |
| `assignments_subjects` | `assignment_subjects` | 22,424 | Added UUID id, timestamps |
| `parents_students` | `student_parents` | 5,726 | Added UUID id, timestamps |
| `issues_students` | `students_issues` | 97 | Added UUID id, timestamps |
| `subjects_tutors` | `tutors_subjects` | 142 | Added UUID id, timestamps |

**Pattern:** All junction tables now have:
- UUID primary key `id`
- Timestamps (`created_at`, `updated_at`)
- Audit columns (`created_by`, `updated_by`)

---

### Tables Only in Destination (New Features)

#### 13. categories

**Purpose:** Normalized from `issues.category` column

```
categories
├─ id: UUID (PK)
├─ name: VARCHAR NOT NULL
├─ description: TEXT
├─ is_deleted: BOOLEAN DEFAULT false
├─ created_by: UUID
├─ updated_by: UUID
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

**Data Source:** Extract unique values from `issues.category` column.

---

#### 14. permissions

**Purpose:** RBAC permission definitions

```
permissions
├─ id: UUID (PK)
├─ name: VARCHAR NOT NULL
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
├─ updated_by: UUID
└─ is_deleted: BOOLEAN DEFAULT false
```

**Data Source:** Define new (e.g., 'create_student', 'edit_assignment').

---

#### 15. roles

**Purpose:** RBAC role definitions

```
roles
├─ id: UUID (PK)
├─ name: VARCHAR NOT NULL
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
├─ updated_by: UUID
└─ is_deleted: BOOLEAN DEFAULT false
```

**Data Source:** Extract from `users.role` column + define new roles.

---

#### 16. role_permissions

**Purpose:** Many-to-many mapping between roles and permissions

```
role_permissions
├─ id: UUID (PK)
├─ role_id: UUID (FK to roles)
├─ permission_id: UUID (FK to permissions)
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Data Source:** Define new mappings based on application needs.

---

#### 17. user_roles

**Purpose:** Many-to-many mapping between users and roles

```
user_roles
├─ id: UUID (PK)
├─ user_id: UUID NOT NULL (FK to users)
├─ role_id: UUID NOT NULL (FK to roles)
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Data Source:** Map from `users.role` column in source.

---

#### 18. user_details

**Purpose:** Extended user information (from tutors table + future expansion)

```
user_details
├─ id: UUID (PK)
├─ user_id: UUID NOT NULL (FK to users)
├─ gender: VARCHAR
├─ date_of_birth: DATE
├─ secondary_email: VARCHAR
├─ mobile_phone: VARCHAR
├─ home_phone: VARCHAR
├─ work_phone: VARCHAR
├─ street: VARCHAR
├─ city: VARCHAR
├─ state: VARCHAR
├─ zip: VARCHAR
├─ high_school: VARCHAR
├─ undergrad_university: VARCHAR
├─ major: VARCHAR
├─ minor: VARCHAR
├─ school: VARCHAR
├─ grade: VARCHAR
├─ hourly_rate: NUMERIC
├─ notes: TEXT
├─ created_at: TIMESTAMP
├─ updated_at: TIMESTAMP
├─ created_by: UUID
└─ updated_by: UUID
```

**Data Source:** Primarily from `tutors` table, but can extend to students/parents.

---

#### 19. migrations

**Purpose:** TypeORM migrations tracking (replaces `schema_migrations`)

```
migrations
├─ id: INTEGER (PK)
├─ timestamp: BIGINT NOT NULL
└─ name: VARCHAR NOT NULL
```

**Data Source:** Generated by TypeORM, not migrated from source.

---

## Key Schema Differences Summary

### 1. ID Type Change

**Impact:** Every table

| Aspect | Source | Destination |
|--------|--------|-------------|
| Type | `INTEGER` | `UUID` |
| Generation | `SERIAL` / `nextval()` | `uuid_generate_v4()` |
| Size | 4 bytes | 16 bytes |
| Human Readable | ✅ Yes | ❌ No |
| Distributed Safe | ❌ No | ✅ Yes |

**Solution:** Add `source_id INTEGER` column to track original IDs.

---

### 2. Audit Columns

**Added to most tables:**
- `is_deleted` - Soft delete flag
- `created_by` - UUID of user who created
- `updated_by` - UUID of user who updated

**Source has:** Basic timestamps only  
**Destination has:** Full audit trail capability

---

### 3. Foreign Key Changes

**All FK relationships changed:**
- Source: `INTEGER` references
- Destination: `UUID` references

**Requires:** Lookup via `source_id` during migration/sync.

---

### 4. Table Restructuring

**Major changes:**

1. **tutors → users + user_details**
   - One source table → Two destination tables
   - Requires split logic

2. **issues.category → categories table**
   - VARCHAR column → Normalized table
   - Requires value extraction

3. **users.role → roles + user_roles**
   - Single column → RBAC system
   - Requires normalization

---

### 5. Naming Conventions

**Junction Tables:**
- Source: `table1_table2` (e.g., `assignments_students`)
- Destination: `table1_table2` or reversed (e.g., `assignment_students`)

**Consistency:** Mostly similar, some reordering.

---

## Migration Complexity Matrix

### Source Tables (17 total)

| Source Table | Destination Table | Rows | Complexity | Reason | Migration Method |
|--------------|-------------------|------|-----------|--------|------------------|
| `subjects` | `subjects` | 459 | 🟢 Low | Direct mapping | FDW/Stored Proc |
| `emails` | `emails` | 47,748 | 🟢 Low | Direct mapping | FDW/Stored Proc |
| `students` | `students` | 4,097 | 🟡 Medium | Missing user_id FK | FDW/Stored Proc |
| `parents` | `parents` | 4,360 | 🟡 Medium | Missing user_id FK | FDW/Stored Proc |
| `students_subjects` | `students_subjects` | 1,226 | 🟡 Medium | FK ID lookups | FDW/Stored Proc |
| `assignments` | `assignments` | 11,859 | 🟡 Medium | FK ID lookups | FDW/Stored Proc |
| `assignments_students` | `assignment_students` | 12,006 | 🟡 Medium | Renamed + FK lookups | FDW/Stored Proc |
| `assignments_subjects` | `assignment_subjects` | 22,424 | 🟡 Medium | Renamed + FK lookups | FDW/Stored Proc |
| `parents_students` | `student_parents` | 5,726 | 🟡 Medium | Renamed + FK lookups | FDW/Stored Proc |
| `issues_students` | `students_issues` | 97 | 🟡 Medium | Renamed + FK lookups | FDW/Stored Proc |
| `subjects_tutors` | `tutors_subjects` | 142 | 🟡 Medium | Renamed + FK lookups | FDW/Stored Proc |
| `users` | `users` + `user_roles` | 555 | 🔴 High | Field remapping + RBAC split | FDW/Stored Proc |
| `tutors` | `users` + `user_details` | 541 | 🔴 High | Split into 2 tables | FDW/Stored Proc |
| `issues` | `issues` + `categories` | 37 | 🔴 High | Category normalization | FDW/Stored Proc |
| `tutoring_sessions` | `assignment_sessions` | 130,798 | 🔴 High | Renamed + multiple FKs | FDW/Stored Proc |
| `versions` | *(archive separately)* | 27,885 | ⚪ Skip | PaperTrail audit (not needed) | Archive only |
| `schema_migrations` | `migrations` | 25 | ⚪ Skip | Rails → TypeORM tracking | Not migrated |

### Destination-Only Tables (13 new)

| Destination Table | Source | Complexity | Population Method |
|-------------------|--------|-----------|-------------------|
| `categories` | Extract from `issues.category` | 🟡 Medium | Custom script |
| `roles` | Extract from `users.role` | 🟡 Medium | Custom script |
| `permissions` | Define new | 🟡 Medium | Manual + script |
| `role_permissions` | Define new | 🟡 Medium | Manual + script |
| `user_roles` | Map from `users.role` | 🟡 Medium | Custom script |
| `user_details` | From `tutors` table | 🔴 High | Custom script |
| `migrations` | TypeORM generated | ⚪ Skip | Not migrated |

### Summary by Complexity

| Complexity | Count | Tables | Migration Approach |
|-----------|-------|--------|-------------------|
| 🟢 **Low** | 2 | subjects, emails | Simple FDW/Stored Proc |
| 🟡 **Medium** | 13 | students, parents, all junction tables, new RBAC tables | FDW/Stored Proc with transforms |
| 🔴 **High** | 4 | users, tutors, issues, tutoring_sessions | FDW/Stored Proc (complex logic) |
| ⚪ **Skip** | 2 | versions, schema_migrations | Archive or not migrated |

**Legend:**
- 🟢 Low: Simple direct mapping with FDW and stored procedures
- 🟡 Medium: FDW/Stored proc with FK lookups and transforms
- 🔴 High: Complex FDW/Stored proc with multi-table operations (split/merge)
- ⚪ Skip: Not migrated or archived separately

---

## Data Volume Analysis

### Largest Tables (by row count)

1. **tutoring_sessions** - 130,798 rows (48% of total)
2. **emails** - 47,748 rows (18%)
3. **versions** - 27,885 rows (10%)
4. **assignments_subjects** - 22,424 rows (8%)
5. **assignments** - 11,859 rows (4%)

**Migration Priority:** Focus on tutoring_sessions first (largest table, complex structure).

---

## Recommended Migration Strategy

### Phase 1: Initial Load (Custom Script)

```
1. users (from users + tutors)
2. subjects
3. categories (extract from issues)
4. roles (extract from users.role)
5. permissions (define new)
6. students
7. parents
8. user_details (from tutors)
9. issues (with category_id)
10. assignments
11. All junction tables
12. assignment_sessions (from tutoring_sessions)
13. emails
14. role_permissions (define)
15. user_roles (map from users.role)
```

### Phase 2: Verification

```
Validate all migrated data:
- Row counts match
- FK relationships intact
- Data integrity checks
- Sample data verification
```

---

## Conclusion

The migration from cardinal_old_prod to cardinal-db involves:

- **17 source tables** → **21 destination tables**
- **269,985 rows** to migrate
- **INTEGER → UUID** ID conversion for all tables
- **3 major restructuring** operations (tutors split, issues normalization, RBAC)
- **All tables** migrated via FDW and stored procedures
- **Complex tables** handled with advanced stored proc logic

**Estimated Migration Time:** 4-6 hours for initial load + testing.

