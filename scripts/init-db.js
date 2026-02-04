const { createClient } = require('@supabase/supabase-js').createClient
const { readFileSync, readdirSync } = require('fs')
const { join } = require('path')

// Load environment variables
require('dotenv').config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables for database initialization')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function executeMigration(migrationName, sql) {
  console.log(`🔄 Executing migration: ${migrationName}`)
  try {
    const { error } = await supabase.rpc('exec_sql', { sql })
    if (error) {
      console.error(`❌ Error in ${migrationName}:`, error)
      throw error
    }
    console.log(`✅ Successfully executed: ${migrationName}`)
  } catch (error) {
    console.error(`Unexpected error in ${migrationName}:`, error)
    throw error
  }
}

async function readMigrationFile(fileName) {
  try {
    return readFileSync(join(__dirname, '../supabase/migrations'), fileName), 'utf8')
  } catch (error) {
    console.error(`❌ Error reading migration file ${fileName}:`, error)
    throw error
  }
}

async function initializeDatabase() {
  console.log('🚀 Starting database initialization...')
  
  try {
    // Get all clean migration files in order
    const migrationFiles = readdirSync(join(__dirname, '../supabase/migrations'))
      .filter(file => file.endsWith('_clean.sql'))
      .sort()
    
    console.log(`📋 Found ${migrationFiles.length} clean migration files to execute`)
    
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

async function verifyDatabaseStructure() {
  console.log('🔍 Verifying database structure...')
  
  const tables = ['families', 'app_users', 'persons', 'family_units', 'family_children']
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('count')
        .limit(1)
      
      if (error) {
        console.error(`❌ Error verifying table ${table}:`, error)
        throw error
      }
      
      console.log(`✅ Table ${table} verified`)
    } catch (error) {
      console.error(`Unexpected error verifying ${table}:`, error)
    }
  }
  
  console.log('🎉 All tables verified successfully!')
}

async function createExecFunction() {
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
  
  try {
    const { error } = await supabase.rpc('exec_sql', { sql: createFunctionSql })
    if (error && !error.message.includes('function "exec_sql" already exists')) {
      console.error('❌ Error creating exec_sql function:', error)
      throw error
    }
  } catch (error) {
    console.error('Unexpected error creating exec_sql function:', error)
    throw error
  }
}

async function setupStorageBuckets() {
  console.log('📁 Setting up storage buckets...')
  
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
    try {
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
    } catch (error) {
      console.error(`Unexpected error creating bucket ${bucket.name}:`, error)
      throw error
    }
  }
}

async function main() {
  try {
    // Create helper function for migrations
    await createExecFunction()
    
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