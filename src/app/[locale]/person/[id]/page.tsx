import { createClient } from '@/lib/supabase/server'
import { cn } from '@/lib/utils'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Briefcase,
  Phone,
  Users,
  User,
  Heart,
  UserPlus
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getTranslations } from 'next-intl/server'
import { Database } from '@/lib/supabase/types'

interface PersonDetailsProps {
  params: Promise<{
    locale: string
    id: string
  }>
}

export default async function PersonDetailPage({ params }: PersonDetailsProps) {
  const { locale, id } = await params
  const t = await getTranslations('common')
  const tPublic = await getTranslations('public')
  const tPersons = await getTranslations('persons')
  const supabase = await createClient()


  // Fetch person details with relationships
  const { data: person, error } = await supabase
    .from('persons')
    .select(`
      *,
      partner1_info:family_units!partner1_id_fkey(
        partner2_id:partner2!partner2_id_fkey(
          persons!partner1!full_name,
          persons!partner2!full_name,
          marriage_date,
          notes_ar,
          notes_en
        )
      ),
      partner2_info:family_units!partner2_id_fkey(
        partner1_id:partner1!partner1_id_fkey(
          persons!partner1!full_name,
          persons!partner2!full_name,
          marriage_date,
          notes_ar,
          notes_en
        )
      ),
      children_info:family_children!inner(
        family_unit_id!family_unit_id_fkey(
          partner1_id:partner1!partner1_id_fkey!persons!full_name,
          partner2_id:partner1!partner1_id_fkey!persons!full_name,
          marriage_date,
          notes_ar,
          notes_en
        ),
        child:persons!child_id_fkey(
          full_name,
          gender,
          birth_date,
          death_date,
          occupation,
          is_core_family
        ),
        relationship_type
      )
    `)
    .eq('id', id)
    .single()

  if (error || !person) {
    console.error('Error fetching person:', error)
    notFound()
  }

  // Calculate age
  const calculateAge = (birthDate: string | null, deathDate: string | null): string | null => {
    if (!birthDate) return null

    const birth = new Date(birthDate)
    const end = deathDate ? new Date(deathDate) : new Date()
    const age = end.getFullYear() - birth.getFullYear()

    return `${age} ${tPublic('years_old')}`
  }

  const isAlive = !person.death_date
  const age = calculateAge(person.birth_date, person.death_date)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href={`/${locale}/tree`} className="flex items-center text-gray-900 hover:text-blue-600 transition-colors">
              <ArrowLeft className="h-5 w-5 mr-2" />
              <span className="font-medium">Back to Tree</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link href={`/${locale}`}>
                <Button variant="outline" size="sm">
                  {t('home')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Person Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Avatar className="h-12 w-12 mr-3">
                    {person.photo_url ? (
                      <AvatarImage src={person.photo_url} />
                    ) : (
                      <AvatarFallback className={cn(
                        "text-lg font-semibold",
                        person.gender === 'male' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
                      )}>
                        {person.gender === 'male' ? '👨' : '👩'}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="text-left">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {person.full_name}
                    </h1>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                        person.gender === 'male' ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
                      )}>
                        {person.gender === 'male' ? t('male') : t('female')}
                      </span>
                      <span>•</span>
                      {isAlive ? (
                        <span className="flex items-center text-green-600">
                          <Heart className="h-4 w-4 mr-1" />
                          {tPublic('alive')}
                        </span>
                      ) : (
                        <span className="text-gray-600">
                          {tPublic('died')} {person.death_date}
                        </span>
                      )}
                      {age && (
                        <span className="text-gray-500">
                          • {t('age')}: {age}
                        </span>
                      )}
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>

                  {person.birth_date && (
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">
                        <strong>{tPublic('born')}:</strong> {new Date(person.birth_date).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  {person.occupation && (
                    <div className="flex items-center">
                      <Briefcase className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">
                        <strong>{t('occupation')}:</strong> {person.occupation}
                      </span>
                    </div>
                  )}

                  {/* Phone (only show to admins) */}
                  {person.phone && (
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm">
                        <strong>{t('phone')}:</strong> {person.phone}
                      </span>
                    </div>
                  )}

                  {/* Family Type */}
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2 text-gray-500" />
                    <span className="text-sm">
                      <strong>{tPersons('core_family_member')}:</strong>{' '}
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                        person.is_core_family
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      )}>
                        {person.is_core_family ? tPersons('core_family_member') : tPersons('extended_family')}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Biography */}
                {(person.bio_ar || person.bio_en) && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Biography</h3>

                    {person.bio_ar && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Arabic</h4>
                        <p className="text-sm text-gray-600 leading-relaxed text-right" dir="rtl">
                          {person.bio_ar}
                        </p>
                      </div>
                    )}

                    {person.bio_en && (
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">English</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {person.bio_en}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Relationships */}
          <div className="space-y-6">
            {/* Partnerships */}
            {(person.partner1_info || person.partner2_info) && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <UserPlus className="h-5 w-5 mr-2" />
                    Spouses/Partnerships
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {person.partner1_info && (
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarFallback className="bg-blue-100 text-blue-800 text-sm">
                            👨
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{person.partner1_info.persons!.full_name}</p>
                          {person.partner1_info.marriage_date && (
                            <p className="text-sm text-gray-600">
                              Married: {new Date(person.partner1_info.marriage_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <Link href={`/${locale}/person/${person.partner1_info.persons!.id}`}>
                        <Button variant="outline" size="sm">View Details</Button>
                      </Link>
                    </div>
                  )}

                  {person.partner2_info && (
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarFallback className="bg-pink-100 text-pink-800 text-sm">
                            👩
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{person.partner2_info.persons!.full_name}</p>
                          {person.partner2_info.marriage_date && (
                            <p className="text-sm text-gray-600">
                              Married: {new Date(person.partner2_info.marriage_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <Link href={`/${locale}/person/${person.partner2_info.persons!.id}`}>
                        <Button variant="outline" size="sm">View Details</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Children */}
            {person.children_info && person.children_info.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <User className="h-5 w-5 mr-2" />
                    Children ({person.children_info.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {person.children_info.map((child) => (
                      <div key={child.child.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <Avatar className="h-10 w-10 mr-3">
                            <AvatarFallback className={cn(
                              "text-sm font-semibold",
                              child.child.gender === 'male' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'
                            )}>
                              {child.child.gender === 'male' ? '👦' : '👧'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{child.child.full_name}</p>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <span className={cn(
                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                child.child.gender === 'male' ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
                              )}>
                                {child.child.gender === 'male' ? t('male') : t('female')}
                              </span>
                              <span>•</span>
                              {child.child.birth_date && (
                                <span>Born: {new Date(child.child.birth_date).toLocaleDateString()}</span>
                              )}
                              {child.child.occupation && (
                                <span>• {child.child.occupation}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Link href={`/${locale}/person/${child.child.id}`}>
                          <Button variant="outline" size="sm">View Details</Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Parents */}
            <Card>
              <CardHeader>
                <CardTitle>
                  <Users className="h-5 w-5 mr-2" />
                  Parents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-600 text-center">
                  Parent information would be shown here based on family structure relationships.
                  <br />
                  This would require additional queries to find parent-child connections.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}