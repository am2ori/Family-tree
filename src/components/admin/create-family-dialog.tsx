'use client'

import { useState } from 'react'
import { TreePine, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface CreateFamilyDialogProps {
    locale: string
    trigger?: React.ReactNode
}

export function CreateFamilyDialog({ locale, trigger }: CreateFamilyDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        description_ar: '',
        description_en: ''
    })
    const router = useRouter()

    const generateSlug = (name: string) => {
        let slug = name.toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim()
        return slug || 'family'
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.name.trim()) return

        setLoading(true)
        const supabase = createClient()

        try {
            // Get current user
            const { data: { user }, error: authError } = await supabase.auth.getUser()

            if (authError) {
                console.error('Auth error:', authError)
                alert(`خطأ في المصادقة: ${authError.message}`)
                setLoading(false)
                return
            }

            if (!user) {
                console.error('No user found')
                alert('المستخدم غير مسجل الدخول')
                setLoading(false)
                return
            }

            console.log('Creating tree for user:', user.id)

            // Generate slug
            const slug = generateSlug(formData.name)
            console.log('Generated slug:', slug)

            // Use direct Supabase call without TypeScript restrictions
            const supabaseAny = supabase as any
            
            const { data: family, error: insertError } = await supabaseAny
                .from('families')
                .insert({
                    name: formData.name,
                    slug: slug,
                    description_ar: formData.description_ar || null,
                    description_en: formData.description_en || null,
                    created_by: user.id
                })
                .select()
                .single()

            console.log('=== FAMILY INSERT RESPONSE ===')
            console.log('family:', family)
            console.log('insertError:', insertError)

            if (insertError) {
                console.error('Insert error details:', insertError)
                const errorMsg = insertError.message || String(insertError) || 'Unknown database error'
                alert(`خطأ في إنشاء الشجرة: ${errorMsg}`)
                setLoading(false)
                return
            }

            // Navigate to the new tree editor
            if (family) {
                setOpen(false)
                router.push(`/${locale}/admin/tree/${family.id}`)
            }

        } catch (error) {
            console.error('Unexpected error:', error)
            alert(`خطأ غير متوقع: ${String(error)}`)
        }

        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button className="bg-amber-400 hover:bg-amber-500 text-black border-none shadow-sm">
                        <TreePine className="mr-2 h-4 w-4" />
                        إنشاء شجرة جديدة
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="text-right">إنشاء شجرة عائلة جديدة</DialogTitle>
                    <DialogDescription className="text-right">
                        أدخل اسم العائلة لبدء بناء شجرة جديدة
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-right block">
                                اسم العائلة *
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="مثال: آل السعيد"
                                className="text-right"
                                dir="rtl"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description_ar" className="text-right block">
                                الوصف بالعربية (اختياري)
                            </Label>
                            <Textarea
                                id="description_ar"
                                value={formData.description_ar}
                                onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                                placeholder="نبذة عن تاريخ العائلة..."
                                className="text-right min-h-[80px]"
                                dir="rtl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description_en" className="text-right block">
                                English Description (Optional)
                            </Label>
                            <Textarea
                                id="description_en"
                                value={formData.description_en}
                                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                                placeholder="Brief history of the family..."
                                className="text-left min-h-[80px]"
                                dir="ltr"
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex-row-reverse gap-2">
                        <Button
                            type="submit"
                            disabled={loading || !formData.name.trim()}
                            className="bg-amber-500 hover:bg-amber-600"
                        >
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            إنشاء الشجرة
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            إلغاء
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}