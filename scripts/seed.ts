#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import { Database } from '../src/lib/supabase/types'
import dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

/**
 * Database Seeding Script
 * 
 * This script populates the database with:
 * 1. Initial family record (Al-Rashid Family)
 * 2. Sample persons with relationships
 * 3. Admin user (you need to create this in Supabase Auth first)
 * 
 * Usage: npx tsx scripts/seed.ts
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required environment variables for database seeding')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface SeedData {
  family: Database['public']['Tables']['families']['Insert']
  persons: Database['public']['Tables']['persons']['Insert'][]
  familyUnits: Database['public']['Tables']['family_units']['Insert'][]
  familyChildren: Database['public']['Tables']['family_children']['Insert'][]
}

async function createSeedData(): Promise<SeedData> {
  const timestamp = new Date().toISOString()

  return {
    family: {
      name: 'آل الرشيد', // Al-Rashid Family in Arabic
      slug: 'al-rashid',
      description_ar: 'عائلة الرشيد العريقة، عائلة عربية كريمة ذات تاريخ عريق ومكانة مرموقة في المجتمع.',
      description_en: 'The noble Al-Rashid family, an honorable Arab family with a rich history and prestigious standing in the community.',
      origin_city: 'الرياض', // Riyadh
      origin_country: 'المملكة العربية السعودية', // Saudi Arabia
      created_at: timestamp,
      updated_at: timestamp
    },
    persons: [
      // Grandfather (Root person)
      {
        full_name: 'محمد بن عبدالله الرشيد', // Mohammed Abdullah Al-Rashid
        gender: 'male',
        birth_date: '1940-01-15',
        death_date: '2010-12-20',
        bio_ar: 'جد العائلة، رجل أعمال ناجح ومؤسس العائلة. كان معروفاً بكرمه وحكمته.',
        bio_en: 'The family patriarch, a successful businessman and family founder. Known for his generosity and wisdom.',
        occupation: 'رجل أعمال', // Businessman
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      // Grandmother
      {
        full_name: 'فاطمة بنت أحمد الرشيد', // Fatima Ahmed Al-Rashid
        gender: 'female',
        birth_date: '1945-03-20',
        death_date: '2015-08-10',
        bio_ar: 'جدة العائلة، امرأة صالحة وقادرة. كانت تعتبر أساس العائلة ومصدر القوة.',
        bio_en: 'The family matriarch, a righteous and capable woman. Considered the foundation and source of strength for the family.',
        occupation: 'ربة منزل', // Homemaker
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      // Father
      {
        full_name: 'عبدالله محمد الرشيد', // Abdullah Mohammed Al-Rashid
        gender: 'male',
        birth_date: '1965-06-15',
        bio_ar: 'الابن الأكبر، تابع خطى والده في أعمال العائلة وأكبرها بنجاح.',
        bio_en: 'The eldest son, followed in his father\'s footsteps in the family business and expanded it successfully.',
        occupation: 'مدير تنفيذي', // Executive Manager
        phone: '+966 50 123 4567',
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      // Mother
      {
        full_name: 'مريم بنت سعيد القحطاني', // Mariam Saeed Al-Qahtani
        gender: 'female',
        birth_date: '1968-09-10',
        bio_ar: 'زوجة عبدالله، أم الحنونة وداعمة لأسرتها.',
        bio_en: 'Abdullah\'s wife, a loving and supportive mother to her family.',
        occupation: 'معلمة', // Teacher
        is_core_family: false, // Not from core family originally
        created_at: timestamp,
        updated_at: timestamp
      },
      // Uncle
      {
        full_name: 'سالم محمد الرشيد', // Salem Mohammed Al-Rashid
        gender: 'male',
        birth_date: '1970-04-25',
        bio_ar: 'الابن الثاني، طبيب مشهور في الرياض.',
        bio_en: 'The second son, a renowned doctor in Riyadh.',
        occupation: 'طبيب', // Doctor
        phone: '+966 50 234 5678',
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      // Aunt
      {
        full_name: 'نورة محمد الرشيد', // Nora Mohammed Al-Rashid
        gender: 'female',
        birth_date: '1972-11-30',
        bio_ar: 'الابنة الوحيدة، محامية ناجحة تدافع عن حقوق المرأة.',
        bio_en: 'The only daughter, a successful lawyer advocating for women\'s rights.',
        occupation: 'محامية', // Lawyer
        phone: '+966 50 345 6789',
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      // Children
      {
        full_name: 'محمد عبدالله الرشيد', // Mohammed Abdullah Al-Rashid Jr.
        gender: 'male',
        birth_date: '1990-07-15',
        bio_ar: 'حفيد العائلة، مهندس برمجيات يعمل في شركة تقنية كبرى.',
        bio_en: 'Family grandson, a software engineer working at a major tech company.',
        occupation: 'مهندس برمجيات', // Software Engineer
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        full_name: 'فاطمة عبدالله الرشيد', // Fatima Abdullah Al-Rashid
        gender: 'female',
        birth_date: '1992-03-20',
        bio_ar: 'حفيدة العائلة، طبيبة أطفال تحب مساعدة الأطفال.',
        bio_en: 'Family granddaughter, a pediatrician who loves helping children.',
        occupation: 'طبيبة أطفال', // Pediatrician
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        full_name: 'خالد عبدالله الرشيد', // Khalid Abdullah Al-Rashid
        gender: 'male',
        birth_date: '1995-12-10',
        bio_ar: 'حفيد العائلة، رائد أعمال شاب يدير شركة ناشئة.',
        bio_en: 'Family grandson, a young entrepreneur running a startup company.',
        occupation: 'رائد أعمال', // Entrepreneur
        is_core_family: true,
        created_at: timestamp,
        updated_at: timestamp
      }
    ]
  }
}

async function createFamilyWithPersons(seedData: SeedData): Promise<{ familyId: string; personsMap: Map<string, string> }> {
  console.log('👨‍👩‍👧‍👦 Creating family and persons...')

  // Create family
  const { data: family, error: familyError } = await supabase
    .from('families')
    .insert(seedData.family)
    .select()
    .single()

  if (familyError) {
    console.error('❌ Error creating family:', familyError)
    throw familyError
  }

  console.log(`✅ Created family: ${family.name}`)

  // Create persons with family_id
  const personsWithFamilyId = seedData.persons.map(person => ({
    ...person,
    family_id: family.id
  }))

  const { data: persons, error: personsError } = await supabase
    .from('persons')
    .insert(personsWithFamilyId)
    .select()

  if (personsError) {
    console.error('❌ Error creating persons:', personsError)
    throw personsError
  }

  console.log(`✅ Created ${persons.length} persons`)

  // Create a map for easy lookup
  const personsMap = new Map<string, string>()
  persons.forEach(person => {
    const nameKey = person.full_name.toLowerCase()
    personsMap.set(nameKey, person.id)
  })

  return { familyId: family.id, personsMap }
}

async function createFamilyUnits(
  familyId: string,
  personsMap: Map<string, string>
): Promise<Map<string, string>> {
  console.log('💑 Creating family units...')

  const familyUnits = [
    // Grandparents
    {
      family_id: familyId,
      partner1_id: personsMap.get('محمد بن عبدالله الرشيد'), // Grandfather
      partner2_id: personsMap.get('فاطمة بنت أحمد الرشيد'), // Grandmother
      marriage_date: '1960-06-01',
      notes_ar: 'زواج أسري قوي استمر لمدة 50 عاماً.',
      notes_en: 'A strong family marriage that lasted 50 years.'
    },
    // Parents
    {
      family_id: familyId,
      partner1_id: personsMap.get('عبدالله محمد الرشيد'), // Father
      partner2_id: personsMap.get('مريم بنت سعيد القحطاني'), // Mother
      marriage_date: '1988-12-15',
      notes_ar: 'زواج سعيد أسرة متماسكة.',
      notes_en: 'A happy marriage with a cohesive family.'
    }
  ]

  const { data: units, error: unitsError } = await supabase
    .from('family_units')
    .insert(familyUnits)
    .select()

  if (unitsError) {
    console.error('❌ Error creating family units:', unitsError)
    throw unitsError
  }

  console.log(`✅ Created ${units.length} family units`)

  // Create map for family units
  const unitsMap = new Map<string, string>()
  unitsMap.set('grandparents', units[0].id)
  unitsMap.set('parents', units[1].id)

  return unitsMap
}

async function createFamilyChildren(
  familyId: string,
  personsMap: Map<string, string>,
  unitsMap: Map<string, string>
): Promise<void> {
  console.log('👶 Creating family children relationships...')

  const familyChildren = [
    // Children of grandparents
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('grandparents'),
      child_id: personsMap.get('عبدالله محمد الرشيد'), // Father
      relationship_type: 'biological' as const
    },
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('grandparents'),
      child_id: personsMap.get('سالم محمد الرشيد'), // Uncle
      relationship_type: 'biological' as const
    },
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('grandparents'),
      child_id: personsMap.get('نورة محمد الرشيد'), // Aunt
      relationship_type: 'biological' as const
    },
    // Children of parents
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('parents'),
      child_id: personsMap.get('محمد عبدالله الرشيد'), // Grandson
      relationship_type: 'biological' as const
    },
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('parents'),
      child_id: personsMap.get('فاطمة عبدالله الرشيد'), // Granddaughter
      relationship_type: 'biological' as const
    },
    {
      family_id: familyId,
      family_unit_id: unitsMap.get('parents'),
      child_id: personsMap.get('خالد عبدالله الرشيد'), // Grandson
      relationship_type: 'biological' as const
    }
  ]

  const { data: children, error: childrenError } = await supabase
    .from('family_children')
    .insert(familyChildren)
    .select()

  if (childrenError) {
    console.error('❌ Error creating family children:', childrenError)
    throw childrenError
  }

  console.log(`✅ Created ${children.length} family child relationships`)
}

async function updateRootPerson(familyId: string, personsMap: Map<string, string>): Promise<void> {
  console.log('🌳 Setting root person...')

  const rootPersonId = personsMap.get('محمد بن عبدالله الرشيد') // Grandfather as root

  const { error } = await supabase
    .from('families')
    .update({ root_person_id: rootPersonId })
    .eq('id', familyId)

  if (error) {
    console.error('❌ Error updating root person:', error)
    throw error
  }

  console.log('✅ Root person set successfully')
}

async function createAdminUser(): Promise<void> {
  console.log('👤 Creating admin user profile...')

  // This creates the app_user profile for an existing auth user
  // You need to create the auth user first in Supabase Auth
  const adminEmail = 'admin@admin.com'

  const { data: authUser, error: authError } = await supabase.auth.admin.listUsers()

  if (authError) {
    console.error('❌ Error checking auth users:', authError)
    return
  }

  const existingUser = authUser.users.find(user => user.email === adminEmail)

  if (!existingUser) {
    console.log('ℹ️  Admin user not found. Please create the auth user first:')
    console.log('   Email: admin@admin.com')
    console.log('   Go to Supabase Dashboard > Authentication > Users to create')
    return
  }

  // Get the family ID
  const { data: family } = await supabase
    .from('families')
    .select('id')
    .eq('slug', 'al-rashid')
    .single()

  if (!family) {
    console.error('❌ Family not found')
    return
  }

  const { error: profileError } = await supabase
    .from('app_users')
    .insert({
      id: existingUser.id,
      family_id: family.id,
      role: 'super_admin',
      full_name: 'مدير النظام', // System Administrator
    })

  if (profileError && !profileError.message.includes('duplicate key')) {
    console.error('❌ Error creating admin profile:', profileError)
    throw profileError
  } else if (!profileError) {
    console.log('✅ Admin user profile created')
  } else {
    console.log('ℹ️  Admin user profile already exists')
  }
}

async function seedDatabase(): Promise<void> {
  console.log('🌱 Starting database seeding...')

  try {
    // Create seed data
    const seedData = await createSeedData()

    // Create family and persons
    const { familyId, personsMap } = await createFamilyWithPersons(seedData)

    // Create family units (marriages)
    const unitsMap = await createFamilyUnits(familyId, personsMap)

    // Create family children relationships
    await createFamilyChildren(familyId, personsMap, unitsMap)

    // Set root person for family tree
    await updateRootPerson(familyId, personsMap)

    // Create admin user profile
    await createAdminUser()

    console.log('\n🎊 Database seeding completed successfully!')
    console.log('📋 Summary:')
    console.log(`   ✅ Family: آل الرشيد (Al-Rashid)`)
    console.log(`   👥 Persons: ${seedData.persons.length}`)
    console.log(`   💑 Family Units: 2`)
    console.log(`   👶 Child Relationships: 6`)
    console.log(`   👤 Admin User: admin@admin.com`)

    console.log('\n🚀 Next steps:')
    console.log('   1. Start development server: npm run dev')
    console.log('   2. Visit: http://localhost:3000')
    console.log('   3. Login with: admin@admin.com')

  } catch (error) {
    console.error('\n💥 Database seeding failed:', error)
    process.exit(1)
  }
}

async function main(): Promise<void> {
  try {
    await seedDatabase()
  } catch (error) {
    console.error('\n💥 Seeding failed:', error)
    process.exit(1)
  }
}

// Run the script
if (require.main === module) {
  main()
}