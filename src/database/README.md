# Database First Approach - Migration Guide

This project now uses a **Database First** approach with TypeORM migrations for database schema management.

## 🏗️ **Architecture Overview**

- **Database Schema**: Managed through TypeORM migrations
- **Entities**: Represent existing database tables
- **Migrations**: Version-controlled database changes
- **No Auto-Sync**: `synchronize: false` prevents automatic schema changes

## 📁 **Directory Structure**

```
src/database/
├── data-source.ts          # TypeORM CLI configuration
├── database.config.ts      # Shared database configuration
├── migrations/             # Database migration files
│   ├── .gitkeep
│   └── 1700000000000-InitialSchema.ts
├── subscribers/            # Database event subscribers
│   └── .gitkeep
└── README.md              # This file
```

## 🚀 **Available Commands**

### **Migration Management**
```bash
# Generate a new migration based on entity changes
npm run migration:generate -- src/database/migrations/YourMigrationName

# Create an empty migration file
npm run migration:create -- src/database/migrations/YourMigrationName

# Run pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert

# Show migration status
npm run migration:show
```

### **Schema Management**
```bash
# Drop entire database schema
npm run schema:drop

# Synchronize schema (use with caution)
npm run schema:sync
```

### **Database Seeding**
```bash
# Seed permissions and roles with mappings (recommended)
npm run seed:permissions

# Seed only roles (legacy)
npm run seed:roles
```

**Note**: See [SEED_README.md](./SEED_README.md) for detailed seeding documentation.

## 📋 **Migration Workflow**

### **When Making Database Changes:**

1. **Modify Entity** (if needed for new features)
   ```typescript
   // Example: Add new column to User entity
   @Column({ type: "varchar", length: 50, nullable: true })
   newField: string;
   ```

2. **Generate Migration**
   ```bash
   npm run migration:generate -- src/database/migrations/AddNewFieldToUser
   ```

3. **Review Generated Migration**
   ```typescript
   // Check the generated migration file
   // src/database/migrations/1234567890123-AddNewFieldToUser.ts
   ```

4. **Run Migration**
   ```bash
   npm run migration:run
   ```

### **Example Migration Generation:**

```bash
# After modifying User entity to add a new field
npm run migration:generate -- src/database/migrations/AddPhoneNumberToUser

# This creates:
# src/database/migrations/1700000000001-AddPhoneNumberToUser.ts
```

## ⚠️ **Important Notes**

### **Development vs Production**

- **Development**: You can still modify entities and generate migrations
- **Production**: Only run pre-tested migrations
- **Never**: Use `synchronize: true` in production

### **Migration Best Practices**

1. **Always review** generated migrations before running
2. **Test migrations** on development database first
3. **Backup database** before running migrations in production
4. **Use descriptive names** for migration files
5. **Keep migrations small** and focused on single changes

### **Rollback Strategy**

```bash
# If a migration fails or needs to be reverted
npm run migration:revert

# Check migration status
npm run migration:show
```

## 🔧 **Configuration Files**

### **Shared Configuration** (`src/database/database.config.ts`)
- **Single source of truth** for database configuration
- Used by both CLI and application
- Contains connection settings, entities, and pooling configuration
- Eliminates duplication between files

### **Data Source** (`src/database/data-source.ts`)
- Used by TypeORM CLI for migrations
- Imports shared configuration
- Adds CLI-specific settings (migrations, subscribers paths)

### **Database Config** (`resources/db.config.ts`)
- Used by NestJS application
- Imports shared configuration
- Adds application-specific settings:
  - `synchronize: false` - No auto-sync
  - `migrationsRun: true` - Auto-run migrations on startup
  - `migrations: ["dist/database/migrations/*.js"]` - Compiled migration path

## 🚨 **Troubleshooting**

### **Common Issues:**

1. **Migration fails to run**
   - Check database connection
   - Verify migration file syntax
   - Check for conflicting migrations

2. **Entity out of sync with database**
   - Generate new migration to sync changes
   - Never use `synchronize: true` as a quick fix

3. **Foreign key constraint errors**
   - Check migration order
   - Ensure referenced tables exist before creating foreign keys

### **Emergency Recovery:**

```bash
# If migrations are completely broken
npm run schema:drop  # ⚠️ DANGER: Drops all data
npm run migration:run  # Recreate schema from migrations
```

## 📚 **Additional Resources**

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- [Database Schema Management Best Practices](https://typeorm.io/migrations#migration-classes)
- [TypeORM CLI Commands](https://typeorm.io/using-cli)

---

**Remember**: With the Database First approach, your database schema is the source of truth. Always use migrations to make changes; never rely on auto-synchronization in production!
