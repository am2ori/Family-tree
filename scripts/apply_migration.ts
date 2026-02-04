import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyMigration() {
    console.log('🔄 Applying migration: 20260204_add_user_fields.sql')

    try {
        const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', '20260204_add_user_fields.sql')
        const sql = fs.readFileSync(migrationPath, 'utf8')

        // @ts-ignore
        const { error } = await supabase.rpc('exec_sql', { sql_query: sql })

        if (error) {
            console.error('❌ Migration failed:', error)
            process.exit(1)
        }

        console.log('✅ Migration applied successfully!')
    } catch (err) {
        console.error('❌ Unexpected error:', err)
        process.exit(1)
    }
}

applyMigration()
