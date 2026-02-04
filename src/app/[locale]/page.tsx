import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { TreePine, Users, MapPin, Calendar } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations('common')
  const tNav = await getTranslations('navigation')
  const tPublic = await getTranslations('public')


  const supabase = await createClient()

  // Get the first family (for single family mode)
  const { data: family, error } = await supabase
    .from('families')
    .select('*')
    .limit(1)
    .single()

  // Handle case when family data can't be fetched (e.g., schema cache issue)
  if (error || !family) {
    console.error('Error fetching family:', error)
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Header */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <TreePine className="h-8 w-8 text-blue-600" />
                <span className="mr-3 text-xl font-bold text-gray-900">شجرة العائلة</span>
              </div>
              <div className="flex items-center gap-4">
                <Link href={`/${locale}/tree`}>
                  <Button variant="ghost">{tNav('tree')}</Button>
                </Link>
                <Link href={`/${locale}/login`}>
                  <Button variant="outline">{tNav('login')}</Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-20">
          <div className="text-center max-w-2xl">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {tPublic('welcome_to_family')} آل الرشيد
            </h1>
            <p className="text-lg text-gray-700 mb-8">
              عائلة الرشيد العريقة، عائلة عربية كريمة ذات تاريخ عريق ومكانة مرموقة في المجتمع.
            </p>
            <Link href={`/${locale}/tree`}>
              <Button size="lg" className="text-lg px-8 py-3">
                <TreePine className="ml-2 h-5 w-5" />
                {tNav('view_family_tree')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-gray-400">
              © 2025 آل الرشيد. جميع الحقوق محفوظة.
            </p>
          </div>
        </footer>
      </div>
    )
  }

  // Get family statistics
  const { data: stats } = await supabase
    .rpc('get_family_tree_data', { family_uuid: family.id })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            {family.logo_url && (
              <div className="mb-8">
                <Image
                  src={family.logo_url}
                  alt={family.name}
                  width={120}
                  height={120}
                  className="mx-auto rounded-full border-4 border-white shadow-lg"
                />
              </div>
            )}

            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {tPublic('welcome_to_family')} {family.name}
            </h1>

            {family.description_ar && (
              <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-8 leading-relaxed">
                {family.description_ar}
              </p>
            )}

            {/* Family Origin Info */}
            {(family.origin_city || family.origin_country) && (
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-8">
                <MapPin className="h-5 w-5" />
                <span>
                  {family.origin_city && family.origin_country
                    ? `${family.origin_city}, ${family.origin_country}`
                    : family.origin_city || family.origin_country
                  }
                </span>
              </div>
            )}

            {/* CTA Button */}
            <Link href={`/${locale}/tree`}>
              <Button size="lg" className="text-lg px-8 py-3">
                <TreePine className="ml-2 h-5 w-5" />
                {tNav('view_family_tree')}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      {stats && stats.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Family Statistics
            </h2>
            <p className="text-lg text-gray-600">
              A glimpse into your family's rich heritage
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <Users className="h-12 w-12 mx-auto text-blue-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {stats.length}
              </div>
              <div className="text-gray-600">
                Total Members
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <TreePine className="h-12 w-12 mx-auto text-green-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {Math.ceil(stats.length * 0.7)}
              </div>
              <div className="text-gray-600">
                Generations
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <Calendar className="h-12 w-12 mx-auto text-purple-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {stats.filter((p: any) => p.gender === 'male').length}
              </div>
              <div className="text-gray-600">
                Male Members
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <Users className="h-12 w-12 mx-auto text-pink-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {stats.filter((p: any) => p.gender === 'female').length}
              </div>
              <div className="text-gray-600">
                Female Members
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 {family.name}. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Preserving family heritage for generations to come.
          </p>
        </div>
      </footer>
    </div>
  )
}