'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Database } from '@/lib/supabase/types'
// import { ImageUpload } from '../../../components/shared/image-upload'
import { cn } from '@/lib/utils'

// Zod schema for person form
const personSchema = z.object({
  full_name: z.string().min(1, 'Name is required'),
  gender: z.enum(['male', 'female']).refine(() => true, {
    message: 'Gender is required'
  }),
  birth_date: z.string().optional(),
  death_date: z.string().optional(),
  bio_ar: z.string().optional(),
  bio_en: z.string().optional(),
  occupation: z.string().optional(),
  phone: z.string().optional(),
  is_core_family: z.boolean().default(true),
  photo_url: z.string().optional(),
})

type PersonFormData = z.infer<typeof personSchema>

interface PersonFormProps {
  person?: Database['public']['Tables']['persons']['Row']
  onSuccess?: () => void
  onCancel?: () => void
}

export function PersonForm({ person, onSuccess, onCancel }: PersonFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const t = useTranslations()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PersonFormData>({
    resolver: zodResolver(personSchema),
    defaultValues: {
      full_name: person?.full_name || '',
      gender: person?.gender || 'male',
      birth_date: person?.birth_date || '',
      death_date: person?.death_date || '',
      bio_ar: person?.bio_ar || '',
      bio_en: person?.bio_en || '',
      occupation: person?.occupation || '',
      phone: person?.phone || '',
      is_core_family: person?.is_core_family ?? true,
      photo_url: person?.photo_url || '',
    },
  })

  const watchedPhotoUrl = watch('photo_url')
  const isEditing = !!person

  const onSubmit = async (data: PersonFormData) => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      
      const personData = {
        ...data,
        // Convert empty strings to null for optional fields
        birth_date: data.birth_date || null,
        death_date: data.death_date || null,
        bio_ar: data.bio_ar || null,
        bio_en: data.bio_en || null,
        occupation: data.occupation || null,
        phone: data.phone || null,
        photo_url: data.photo_url || null,
      }

      if (isEditing && person) {
        const { error } = await supabase
          .from('persons')
          .update(personData)
          .eq('id', person.id)

        if (error) throw error
      } else {
        // Get family_id for new person
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')

        const { data: profile } = await supabase
          .from('app_users')
          .select('family_id')
          .eq('id', user.id)
          .single()

        if (!profile) throw new Error('User profile not found')

        const { error: insertError } = await supabase
          .from('persons')
          .insert({ ...personData, family_id: profile.family_id })

        if (insertError) throw insertError
      }

      onSuccess?.()
      reset()
    } catch (err) {
      console.error('Error saving person:', err)
      setError(err instanceof Error ? err.message : 'Failed to save person')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Error Message */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-2 text-red-800">
              <X className="h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Photo Upload */}
          <div>
            <Label className="text-base font-medium">Photo</Label>
            <ImageUpload
              currentUrl={watchedPhotoUrl}
              onUpload={(url) => setValue('photo_url', url)}
              bucket="person-photos"
              maxSize={5}
            />
          </div>

          {/* Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="full_name">{t('persons.full_name')} *</Label>
              <Input
                id="full_name"
                {...register('full_name')}
                placeholder="Enter full name"
                className={errors.full_name && 'border-red-500'}
              />
              {errors.full_name && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            {/* Gender */}
            <div>
              <Label htmlFor="gender">{t('persons.gender')} *</Label>
              <Select 
                value={watch('gender')} 
                onValueChange={(value) => setValue('gender', value as 'male' | 'female')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t('persons.male')}</SelectItem>
                  <SelectItem value="female">{t('persons.female')}</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.gender.message}
                </p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="birth_date">{t('persons.birth_date')}</Label>
              <Input
                id="birth_date"
                type="date"
                {...register('birth_date')}
                className={errors.birth_date && 'border-red-500'}
              />
              {errors.birth_date && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.birth_date.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="death_date">{t('persons.death_date')}</Label>
              <Input
                id="death_date"
                type="date"
                {...register('death_date')}
                className={errors.death_date && 'border-red-500'}
              />
              {errors.death_date && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.death_date.message}
                </p>
              )}
            </div>
          </div>

          {/* Occupation and Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="occupation">{t('persons.occupation')}</Label>
              <Input
                id="occupation"
                {...register('occupation')}
                placeholder="Enter occupation"
              />
            </div>

            <div>
              <Label htmlFor="phone">{t('persons.phone')}</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="Enter phone number"
                type="tel"
              />
            </div>
          </div>

          {/* Core Family Checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_core_family"
              checked={watch('is_core_family')}
              onCheckedChange={(checked) => setValue('is_core_family', checked)}
            />
            <Label htmlFor="is_core_family" className="text-sm font-medium">
              {t('persons.core_family_member')}
            </Label>
          </div>
        </CardContent>
      </Card>

      {/* Biographies */}
      <Card>
        <CardHeader>
          <CardTitle>Biographies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Arabic Biography */}
          <div>
            <Label htmlFor="bio_ar">{t('persons.bio_arabic')}</Label>
            <Textarea
              id="bio_ar"
              {...register('bio_ar')}
              placeholder="Enter biography in Arabic"
              rows={4}
              className="resize-none"
            />
          </div>

          {/* English Biography */}
          <div>
            <Label htmlFor="bio_en">{t('persons.bio_english')}</Label>
            <Textarea
              id="bio_en"
              {...register('bio_en')}
              placeholder="Enter biography in English"
              rows={4}
              className="resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex justify-end space-x-4">
        {onCancel && (
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
          >
            {t('common.cancel')}
          </Button>
        )}
        
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <div className="h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {t('common.saving')}
            </>
          ) : (
            <>
              <Calendar className="h-4 w-4 mr-2" />
              {t('common.save')}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}