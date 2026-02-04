import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users, Image as ImageIcon, Sparkles, UserPlus, Clock, ArrowRight, TreePine, MoreVertical } from 'lucide-react'
import Link from 'next/link'
import { CreateFamilyDialog } from '@/components/admin/create-family-dialog'

interface DashboardProps {
  params: Promise<{
    locale: string
  }>
}

export default async function AdminDashboard({ params }: DashboardProps) {
  const { locale } = await params
  const t = await getTranslations('admin')
  const supabase = await createClient()

  // Fetch current user
  const { data: { user } } = await supabase.auth.getUser()
  const userName = user?.user_metadata?.full_name || 'Admin'

  // Fetch stats (Mock for now, will connect to real DB counts later)
  // const { count: personCount } = await supabase.from('persons').select('*', { count: 'exact', head: true })
  // const { count: familyCount } = await supabase.from('families').select('*', { count: 'exact', head: true })

  // Real data fetch
  const { data: families } = await supabase.from('families').select('*').limit(5)
  const { count: personsCount } = await supabase.from('persons').select('*', { count: 'exact', head: true })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {t('welcome', { name: userName })}
          </h1>
          <p className="text-gray-500 mt-1">{t('welcome_subtitle')}</p>
        </div>
        <CreateFamilyDialog locale={locale} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Family Trees */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">{t('my_trees')}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Family Card */}
            {families?.map((family) => (
              <Card key={family.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow duration-200">
                <div className="h-24 bg-gradient-to-r from-emerald-600 to-teal-500 relative">
                  <div className="absolute top-4 right-4 text-white/80 hover:text-white cursor-pointer">
                    <MoreVertical className="h-5 w-5" />
                  </div>
                </div>
                <CardContent className="pt-0 relative">
                  <div className="absolute -top-10 right-6">
                    <div className="h-20 w-20 rounded-xl bg-white p-1 shadow-sm">
                      {family.logo_url ? (
                        <img src={family.logo_url} alt={family.name} className="h-full w-full object-cover rounded-lg" />
                      ) : (
                        <div className="h-full w-full bg-emerald-100 rounded-lg flex items-center justify-center">
                          <TreePine className="h-10 w-10 text-emerald-600" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-12 space-y-1">
                    <h3 className="text-xl font-bold text-gray-900">{family.name}</h3>
                    <p className="text-sm text-gray-500">{t('updated')} {family.updated_at ? new Date(family.updated_at).toLocaleDateString(locale) : 'Recently'}</p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 bg-gray-50 rounded-lg p-3 w-fit">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">{personsCount || 0} {t('members')}</span>
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50/50 p-4 flex justify-end border-t border-gray-100">
                  <Link href={`/${locale}/admin/tree/${family.id}`}>
                    <Button variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium">
                      {t('manage')} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}

            {/* Add New Placeholder Card (Optional) */}
            <CreateFamilyDialog
              locale={locale}
              trigger={
                <div className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-8 text-center hover:border-gray-300 hover:bg-gray-50 transition-all cursor-pointer min-h-[250px]">
                  <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                    <UserPlus className="h-6 w-6" />
                  </div>
                  <h3 className="text-gray-900 font-medium">{t('create_new_tree')}</h3>
                  <p className="text-sm text-gray-500 mt-1">Start a new lineage</p>
                </div>
              }
            />
          </div>

          {/* Bottom Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <StatCard label={t('total_people')} value={personsCount || 0} icon={Users} />
            <StatCard label={t('photos')} value="452" icon={ImageIcon} />
            <StatCard label={t('discoveries')} value="12" icon={Sparkles} />
            <StatCard label={t('invites_pending')} value="3" icon={UserPlus} />
          </div>
        </div>

        {/* Right Sidebar: Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border p-6 h-fit">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">{t('recent_activity')}</h3>
            <Button variant="link" size="sm" className="text-blue-600">{t('view_all')}</Button>
          </div>

          <div className="space-y-6 relative">
            {/* Vertical Line */}
            <div className="absolute top-2 bottom-2 left-4 w-0.5 bg-gray-100" />

            <ActivityItem
              user="Ahmed"
              action="added a photo to"
              target="Al-Sayed"
              time="2 hours ago"
              icon="image"
              color="blue"
            />
            <ActivityItem
              user="Sara"
              action="updated bio in"
              target="Johar Clan"
              time="Yesterday"
              icon="edit"
              color="amber"
            />
            <ActivityItem
              user="Khaled"
              action="joined"
              target="Smith Lineage"
              time="2 days ago"
              icon="user"
              color="emerald"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon }: any) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border flex flex-col items-start gap-2">
      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</span>
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      {/* <Icon className="h-5 w-5 text-gray-400 absolute top-4 right-4" /> */}
    </div>
  )
}

function ActivityItem({ user, action, target, time, icon, color }: any) {
  const colors: any = {
    blue: "bg-blue-100 text-blue-600",
    amber: "bg-amber-100 text-amber-600",
    emerald: "bg-emerald-100 text-emerald-600",
    purple: "bg-purple-100 text-purple-600"
  }

  const Icons: any = {
    image: ImageIcon,
    edit: Clock,
    user: UserPlus
  }

  const Icon = Icons[icon]

  return (
    <div className="relative pl-10">
      <div className={`absolute left-0 top-0 h-8 w-8 rounded-full ${colors[color]} flex items-center justify-center border-2 border-white shadow-sm z-10`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm text-gray-900">
          <span className="font-medium">{user}</span> {action} <span className={`font-medium text-${color}-600`}>{target}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">{time}</p>
      </div>
    </div>
  )
}