import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

// Create a Supabase client with the SERVICE ROLE key
// This is strictly for server-side admin operations
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
)

const createUserSchema = z.object({
    fullName: z.string(),
    email: z.string().email(),
    password: z.string().min(6),
    phone: z.string().optional(),
    role: z.enum(['super_admin', 'admin', 'user']),
})

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { fullName, email, password, phone, role } = createUserSchema.parse(body)

        // 1. Create User in Supabase Auth
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { full_name: fullName }
        })

        if (authError) {
            console.error('Auth Create Error:', authError)
            return NextResponse.json({ error: authError.message }, { status: 400 })
        }

        if (!authUser.user) {
            return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
        }

        // 2. Insert into app_users table
        // Fetch a default family ID (In a real app, you'd select this or create one)
        // For now, we grab the first family found or use a default one.
        const { data: family } = await supabaseAdmin.from('families').select('id').limit(1).single()

        if (!family) {
            return NextResponse.json({ error: 'No family found to assign user to.' }, { status: 500 })
        }

        const { error: profileError } = await supabaseAdmin.from('app_users').insert({
            id: authUser.user.id,
            family_id: family.id,
            role: role,
            full_name: fullName,
            phone: phone || null,
            email: email // Storing email for display as per schema update
        })

        if (profileError) {
            console.error('Profile Create Error:', profileError)
            // Optional: Delete auth user if profile fails to keep consistency
            return NextResponse.json({ error: profileError.message }, { status: 400 })
        }

        return NextResponse.json({ success: true, user: authUser.user })

    } catch (error) {
        console.error('Unexpected Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
