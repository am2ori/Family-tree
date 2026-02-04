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
import { cn } from '@/lib/utils'

// Zod schema for person form
const personSchema = z.object({
  full_name: z.string().min(1, 'Name is required'),
  gender: z.enum(['male', 'female']),
  birth_date: z.string().optional(),
  death_date: z.string().optional(),
  bio: z.string().optional(),
  occupation: z.string().optional(),
  is_core_family: z.boolean().default(true),
  photo_url: z.string().optional(),
})

type PersonFormData = z.infer<typeof personSchema>

interface PersonFormProps {
  person?: any
  onSuccess?: () => void
  onCancel?: () => void
}

export function PersonForm({ person, onSuccess, onCancel }: PersonFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<PersonFormData>({
    defaultValues: {
      full_name: '',
      gender: 'male',
      birth_date: '',
      death_date: '',
      bio: '',
      occupation: '',
      is_core_family: true,
      photo_url: '',
    },
  })

  // Pre-fill form if editing
  useEffect(() => {
    if (person) {
      form.reset({
        full_name: person.full_name || '',
        gender: person.gender || 'male',
        birth_date: person.birth_date || '',
        death_date: person.death_date || '',
        bio: person.bio || '',
        occupation: person.occupation || '',
        is_core_family: person.is_core_family ?? true,
        photo_url: person.photo_url || '',
      })
    }
  }, [person, form])

  const onSubmit: any = async (data: PersonFormData) => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Get current user's family ID
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: profile } = await supabase
        .from('app_users')
        .select('family_id')
        .eq('id', user.id)
        .single()

      if (!profile) throw new Error('No family profile found')

      if (person?.id) {
        // Update existing person
        const { error } = await supabase
          .from('persons')
          .update({
            ...data,
            family_id: profile.family_id,
          })
          .eq('id', person.id)

        if (error) throw error
      } else {
        // Create new person
        const { error } = await supabase
          .from('persons')
          .insert({
            ...data,
            family_id: profile.family_id,
          })

        if (error) throw error
      }

      onSuccess?.()
    } catch (err) {
      console.error('Error saving person:', err)
      setError(err instanceof Error ? err.message : 'Failed to save person')
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoChange = (url: string) => {
    form.setValue('photo_url', url)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-md">
          {error}
        </div>
      )}

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                {...form.register('full_name')}
                placeholder="Enter full name"
                disabled={loading}
              />
              {form.formState.errors.full_name && (
                <p className="text-sm text-red-600">{form.formState.errors.full_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender *</Label>
              <Select
                value={form.watch('gender')}
                onValueChange={(value) => form.setValue('gender', value as 'male' | 'female')}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.gender && (
                <p className="text-sm text-red-600">{form.formState.errors.gender.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="birth_date">Birth Date</Label>
              <Input
                id="birth_date"
                type="date"
                {...form.register('birth_date')}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="death_date">Death Date (if applicable)</Label>
              <Input
                id="death_date"
                type="date"
                {...form.register('death_date')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="occupation">Occupation</Label>
            <Input
              id="occupation"
              {...form.register('occupation')}
              placeholder="Enter occupation"
              disabled={loading}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_core_family"
              checked={form.watch('is_core_family')}
              onCheckedChange={(checked) => form.setValue('is_core_family', checked as boolean)}
              disabled={loading}
            />
            <Label htmlFor="is_core_family">Core Family Member</Label>
          </div>
        </CardContent>
      </Card>

      {/* Photo */}
      <Card>
        <CardHeader>
          <CardTitle>Photo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="photo_url">Photo URL</Label>
            <Input
              id="photo_url"
              {...form.register('photo_url')}
              placeholder="Enter photo URL"
              disabled={loading}
            />
            {form.watch('photo_url') && (
              <div className="mt-2">
                <img
                  src={form.watch('photo_url')}
                  alt="Preview"
                  className="h-20 w-20 object-cover rounded-full"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Biography */}
      <Card>
        <CardHeader>
          <CardTitle>Biography</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="bio">Biography</Label>
            <Textarea
              id="bio"
              {...form.register('bio')}
              placeholder="Enter biography"
              rows={4}
              disabled={loading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : person?.id ? 'Update Person' : 'Create Person'}
        </Button>
      </div>
    </form>
  )
}