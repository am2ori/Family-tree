#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import { Database } from '../src/lib/supabase/types'
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

/**
 * Database Initialization Script
 * 
 * This script initializes Supabase database with:
 * 1. All tables from migrations
 * 2. Row Level Security policies
 * 3. Indexes and triggers
 * 4. Initial data setup
 * 
 * Usage: npx tsx scripts/init-db.ts
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required environment variables for database initialization')
}

const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey)

async function executeMigration(migrationName: string, sql: string): Promise<void> {
  console.log(`🔄 Executing migration: ${migrationName}`)

  // @ts-ignore
  const { error } = await supabase.rpc('exec_sql', { sql_query: sql })

  if (error) {
    console.error(`❌ Error in ${migrationName}:`, error)
    throw error
  }

  console.log(`✅ Successfully executed: ${migrationName}`)
}

async function readMigrationFile(fileName: string): Promise<string> {
  try {
    return readFileSync(join(process.cwd(), 'supabase/migrations', fileName), 'utf8')
  } catch (error) {
    console.error(`❌ Error reading migration file ${fileName}:`, error)
    throw error
  }
}

async function initializeDatabase(): Promise<void> {
  console.log('🚀 Starting database initialization...')

  try {
    // Get all migration files in order
    const migrationFiles = readdirSync(join(process.cwd(), 'supabase/migrations'))
      .filter(file => file.endsWith('.sql') && !file.includes('000_create_exec_function'))
      .sort()

    console.log(`📋 Found ${migrationFiles.length} migration files to execute`)

    // Execute each migration
    for (const file of migrationFiles) {
      const sql = await readMigrationFile(file)
      await executeMigration(file, sql)
    }

    console.log('✨ Database initialization completed successfully!')

    // Verify tables were created
    await verifyDatabaseStructure()

  } catch (error) {
    console.error('💥 Database initialization failed:', error)
    process.exit(1)
  }
}

async function verifyDatabaseStructure(): Promise<void> {
  console.log('🔍 Verifying database structure...')

  const tables = [
    'families',
    'app_users',
    'persons',
    'family_units',
    'family_children'
  ]

  for (const table of tables) {
    const { data, error } = await supabase
      .from(table as any)
      .select('count')
      .limit(1)

    if (error) {
      console.error(`❌ Error verifying table ${table}:`, error)
      throw error
    }

    console.log(`✅ Table ${table} verified`)
  }

  console.log('🎉 All tables verified successfully!')
}

// Create the exec_sql function for running migrations
async function createExecFunction(): Promise<void> {
  const createFunctionSql = `
    CREATE OR REPLACE FUNCTION exec_sql(sql_query TEXT)
    RETURNS VOID
    LANGUAGE plpgsql
    SECURITY DEFINER
    AS $$
    BEGIN
      EXECUTE sql_query;
    END;
    $$;
  `

  // @ts-ignore
  const { error } = await supabase.rpc('exec_sql', { sql: createFunctionSql })

  if (error && !error.message.includes('function "exec_sql" already exists')) {
    console.error('❌ Error creating exec_sql function:', error)
    throw error
  }
}

async function setupStorageBuckets(): Promise<void> {
  console.log('📁 Setting up storage buckets...')

  // Create buckets for file uploads
  const buckets = [
    {
      name: 'person-photos',
      public: false,
      allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp'],
      file_size_limit: 5242880 // 5MB
    },
    {
      name: 'family-logos',
      public: true,
      allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
      file_size_limit: 2097152 // 2MB
    }
  ]

  for (const bucket of buckets) {
    const { error } = await supabase.storage.createBucket(bucket.name, {
      public: bucket.public,
      allowedMimeTypes: bucket.allowed_mime_types,
      fileSizeLimit: bucket.file_size_limit
    })

    if (error && !error.message.includes('already exists')) {
      console.error(`❌ Error creating bucket ${bucket.name}:`, error)
      throw error
    } else if (!error) {
      console.log(`✅ Created bucket: ${bucket.name}`)
    } else {
      console.log(`ℹ️  Bucket ${bucket.name} already exists`)
    }
  }
}

async function main(): Promise<void> {
  try {
    // Create helper function for migrations
    // await createExecFunction()

    // Initialize database schema
    await initializeDatabase()

    // Setup storage buckets
    await setupStorageBuckets()

    console.log('\n🎊 Database initialization complete!')
    console.log('📚 Next steps:')
    console.log('   1. Run: npm run seed (to populate initial data)')
    console.log('   2. Start: npm run dev (to start development server)')

  } catch (error) {
    console.error('\n💥 Initialization failed:', error)
    process.exit(1)
  }
}

// Run the script
if (require.main === module) {
  main()
}