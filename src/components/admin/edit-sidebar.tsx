'use client'

import { useState } from 'react'
import { X, Save, Trash2, Loader2, Calendar, User, Briefcase, FileText, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

interface PersonData {
    id: string
    full_name: string
    gender: 'male' | 'female'
    birth_date: string | null
    death_date: string | null
    bio: string | null
    occupation: string | null
    photo_url: string | null
    is_core_family: boolean
}

interface EditSidebarProps {
    person: PersonData | null
    isOpen: boolean
    onClose: () => void
    onSave: (person: PersonData) => Promise<void>
    onDelete?: (personId: string) => Promise<void>
    mode: 'edit' | 'add'
    addType?: 'child' | 'spouse' | 'parent'
}

export function EditSidebar({
    person,
    isOpen,
    onClose,
    onSave,
    onDelete,
    mode,
    addType
}: EditSidebarProps) {
    const [formData, setFormData] = useState<PersonData>(
        person || {
            id: '',
            full_name: '',
            gender: 'male',
            birth_date: null,
            death_date: null,
            bio: null,
            occupation: null,
            photo_url: null,
            is_core_family: true
        }
    )
    const [loading, setLoading] = useState(false)
    const [deleteConfirm, setDeleteConfirm] = useState(false)

    const handleSave = async () => {
        setLoading(true)
        try {
            await onSave(formData)
            onClose()
        } catch (error) {
            console.error('Save error:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!person?.id || !onDelete) return
        setLoading(true)
        try {
            await onDelete(person.id)
            onClose()
        } catch (error) {
            console.error('Delete error:', error)
        } finally {
            setLoading(false)
            setDeleteConfirm(false)
        }
    }

    const getTitle = () => {
        if (mode === 'edit') return 'تعديل البيانات'
        switch (addType) {
            case 'child': return 'إضافة ابن/ابنة'
            case 'spouse': return 'إضافة زوج/زوجة'
            case 'parent': return 'إضافة والد/والدة'
            default: return 'إضافة شخص'
        }
    }

    return (
        <div
            className={cn(
                'fixed inset-y-0 left-0 w-96 bg-white shadow-2xl z-50 transition-transform duration-300 ease-in-out',
                isOpen ? 'translate-x-0' : '-translate-x-full'
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">{getTitle()}</h2>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="h-5 w-5" />
                </Button>
            </div>

            {/* Form */}
            <div className="p-4 space-y-4 overflow-y-auto h-[calc(100vh-140px)]">
                {/* Full Name */}
                <div className="space-y-2">
                    <Label htmlFor="full_name" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        الاسم الكامل
                    </Label>
                    <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        placeholder="أدخل الاسم الكامل"
                        className="text-right"
                        dir="rtl"
                    />
                </div>

                {/* Gender */}
                <div className="space-y-2">
                    <Label>الجنس</Label>
                    <Select
                        value={formData.gender}
                        onValueChange={(value: 'male' | 'female') => setFormData({ ...formData, gender: value })}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="اختر الجنس" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="male">ذكر</SelectItem>
                            <SelectItem value="female">أنثى</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Birth Date */}
                <div className="space-y-2">
                    <Label htmlFor="birth_date" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        تاريخ الميلاد
                    </Label>
                    <Input
                        id="birth_date"
                        type="date"
                        value={formData.birth_date || ''}
                        onChange={(e) => setFormData({ ...formData, birth_date: e.target.value || null })}
                    />
                </div>

                {/* Death Date */}
                <div className="space-y-2">
                    <Label htmlFor="death_date" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        تاريخ الوفاة (اختياري)
                    </Label>
                    <Input
                        id="death_date"
                        type="date"
                        value={formData.death_date || ''}
                        onChange={(e) => setFormData({ ...formData, death_date: e.target.value || null })}
                    />
                </div>

                {/* Occupation */}
                <div className="space-y-2">
                    <Label htmlFor="occupation" className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        المهنة
                    </Label>
                    <Input
                        id="occupation"
                        value={formData.occupation || ''}
                        onChange={(e) => setFormData({ ...formData, occupation: e.target.value || null })}
                        placeholder="المهنة أو الوظيفة"
                        className="text-right"
                        dir="rtl"
                    />
                </div>

                {/* Bio */}
                <div className="space-y-2">
                    <Label htmlFor="bio" className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        نبذة مختصرة
                    </Label>
                    <Textarea
                        id="bio"
                        value={formData.bio || ''}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value || null })}
                        placeholder="اكتب نبذة مختصرة عن الشخص..."
                        className="text-right min-h-[100px]"
                        dir="rtl"
                    />
                </div>

                {/* Photo URL */}
                <div className="space-y-2">
                    <Label htmlFor="photo_url" className="flex items-center gap-2">
                        <Camera className="h-4 w-4" />
                        رابط الصورة
                    </Label>
                    <Input
                        id="photo_url"
                        value={formData.photo_url || ''}
                        onChange={(e) => setFormData({ ...formData, photo_url: e.target.value || null })}
                        placeholder="https://..."
                        dir="ltr"
                    />
                </div>

                {/* Core Family Toggle */}
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <input
                        type="checkbox"
                        id="is_core_family"
                        checked={formData.is_core_family}
                        onChange={(e) => setFormData({ ...formData, is_core_family: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor="is_core_family" className="cursor-pointer">
                        من العائلة الأساسية
                    </Label>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-gray-50 space-y-2">
                <Button
                    className="w-full bg-amber-500 hover:bg-amber-600"
                    onClick={handleSave}
                    disabled={loading || !formData.full_name}
                >
                    {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin ml-2" />
                    ) : (
                        <Save className="h-4 w-4 ml-2" />
                    )}
                    {mode === 'edit' ? 'حفظ التعديلات' : 'إضافة'}
                </Button>

                {mode === 'edit' && onDelete && (
                    deleteConfirm ? (
                        <div className="flex gap-2">
                            <Button
                                variant="destructive"
                                className="flex-1"
                                onClick={handleDelete}
                                disabled={loading}
                            >
                                تأكيد الحذف
                            </Button>
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => setDeleteConfirm(false)}
                            >
                                إلغاء
                            </Button>
                        </div>
                    ) : (
                        <Button
                            variant="outline"
                            className="w-full text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setDeleteConfirm(true)}
                        >
                            <Trash2 className="h-4 w-4 ml-2" />
                            حذف الشخص
                        </Button>
                    )
                )}
            </div>
        </div>
    )
}
