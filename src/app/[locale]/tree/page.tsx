import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { FamilyTree } from '@/components/tree/family-tree'
import { Button } from '@/components/ui/button'
import { Home, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

export default async function TreePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations('navigation')

  const supabase = await createClient()

  // Get the first family (for single family mode)
  const { data: family, error } = await supabase
    .from('families')
    .select('*')
    .limit(1)
    .single()

  if (error || !family) {
    console.error('Error fetching family:', error)
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href={`/${locale}`} className="flex items-center text-gray-900 hover:text-blue-600 transition-colors">
              <Home className="h-5 w-5 mr-2" />
              <span className="font-medium">{t('home')}</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link href={`/${locale}`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('home')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('tree')} - {family.name}
          </h1>
          <p className="text-gray-600">
            Interactive family tree visualization. Click and drag to explore your family connections.
          </p>
        </div>

        {/* Family Tree Component */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          <FamilyTree
            familyId={family.id}
            locale={locale}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">
            How to Use the Family Tree
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <strong className="font-medium">🖱️ Navigate:</strong>
              <p className="mt-1">Click and drag to pan around the tree.</p>
            </div>
            <div>
              <strong className="font-medium">🔍 Zoom:</strong>
              <p className="mt-1">Use mouse wheel or zoom controls.</p>
            </div>
            <div>
              <strong className="font-medium">👤 Person Details:</strong>
              <p className="mt-1">Click on any person to view their details.</p>
            </div>
            <div>
              <strong className="font-medium">💑 Relationships:</strong>
              <p className="mt-1">Red dashed lines show partnerships, blue lines show parent-child relationships.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}