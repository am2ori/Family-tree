import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminTreeEditor } from '@/components/admin/admin-tree-editor'

interface TreeEditorPageProps {
    params: Promise<{
        locale: string
        id: string
    }>
}

export default async function TreeEditorPage({ params }: TreeEditorPageProps) {
    const { locale, id: familyId } = await params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect(`/${locale}/login`)

    // Fetch family details
    const { data: family, error } = await supabase
        .from('families')
        .select('id, name')
        .eq('id', familyId)
        .single()

    if (error || !family) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">العائلة غير موجودة</h1>
                    <p className="text-gray-500">لم يتم العثور على شجرة العائلة المطلوبة</p>
                </div>
            </div>
        )
    }

    return (
        <AdminTreeEditor
            familyId={family.id}
            familyName={family.name}
            locale={locale}
        />
    )
}
