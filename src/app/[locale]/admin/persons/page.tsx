'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Filter,
  Eye,
  UserPlus
} from 'lucide-react'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PersonForm } from '@/components/dashboard/person-form'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface Person {
  id: string
  full_name: string
  gender: 'male' | 'female'
  birth_date: string | null
  death_date: string | null
  bio: string | null
  occupation: string | null
  photo_url: string | null
  is_core_family: boolean
  partner_count?: number
  child_count?: number
}

export default function PersonsPage() {
  const [persons, setPersons] = useState<Person[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingPerson, setEditingPerson] = useState<Person | null>(null)
  const [selectedPersons, setSelectedPersons] = useState<string[]>([])


  useEffect(() => {
    fetchPersons()
  }, [])

  const fetchPersons = async () => {
    const supabase = createClient()

    try {
      // Get current user's family ID
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('app_users')
        .select('family_id')
        .eq('id', user.id)
        .single()

      if (!profile) return

      // Fetch persons with relationship counts
      const { data: personsData, error } = await supabase
        .from('persons')
        .select(`
          *,
          partner_count:family_units!inner(count),
          child_count:family_children!inner(count)
        `)
        .eq('family_id', profile.family_id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setPersons(personsData || [])
    } catch (error) {
      console.error('Error fetching persons:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPersons = persons.filter(person =>
    person.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.occupation?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = async (personId: string) => {
    if (!confirm('Are you sure you want to delete this person?')) return

    const supabase = createClient()

    try {
      const { error } = await supabase
        .from('persons')
        .delete()
        .eq('id', personId)

      if (error) throw error

      setPersons(prev => prev.filter(p => p.id !== personId))
    } catch (error) {
      console.error('Error deleting person:', error)
      alert('Failed to delete person')
    }
  }

  const handleEdit = (person: Person) => {
    setEditingPerson(person)
  }

  const handleFormSubmit = () => {
    setIsCreateDialogOpen(false)
    setEditingPerson(null)
    fetchPersons() // Refresh the list
  }

  const PersonTableRow = ({ person }: { person: Person }) => (
    <TableRow>
      <TableCell className="font-medium">
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={person.photo_url || undefined} />
            <AvatarFallback>
              {person.gender === 'male' ? '👨' : '👩'}
            </AvatarFallback>
          </Avatar>
          <span className="truncate max-w-[200px]">
            {person.full_name}
          </span>
        </div>
      </TableCell>

      <TableCell>
        <span className={cn(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
          person.gender === 'male'
            ? "bg-blue-100 text-blue-800"
            : "bg-pink-100 text-pink-800"
        )}>
          {person.gender === 'male' ? 'Male' : 'Female'}
        </span>
      </TableCell>

      <TableCell>{person.birth_date || '-'}</TableCell>

      <TableCell>
        {person.occupation || '-'}
      </TableCell>

      <TableCell>
        <span className={cn(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
          person.is_core_family
            ? "bg-green-100 text-green-800"
            : "bg-gray-100 text-gray-800"
        )}>
          {person.is_core_family ? 'Core Family' : 'Extended Family'}
        </span>
      </TableCell>

      <TableCell>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            👫 {person.partner_count || 0} | 👶 {person.child_count || 0}
          </span>
        </div>
      </TableCell>

      <TableCell className="text-right">
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(person)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(person.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Persons
          </h1>
          <Button disabled>
            <Plus className="h-4 w-4 mr-2" />
            Add Person
          </Button>
        </div>

        {/* Loading Skeleton */}
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                    <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                    <div className="h-3 w-1/3 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Persons
          </h1>
          <p className="text-muted-foreground">
            Manage your family members and their information.
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Person
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
             <DialogHeader>
               <DialogTitle>
                 Add Person
               </DialogTitle>
             </DialogHeader>
            <PersonForm
              onSuccess={handleFormSubmit}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name or occupation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Persons Table */}
      <Card>
        <CardHeader>
           <CardTitle>
             {filteredPersons.length} persons found
           </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredPersons.length === 0 ? (
            <div className="text-center py-8">
              <UserPlus className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                No persons found
              </p>
              <p className="text-gray-500 mb-4">
                Start by adding your first family member to the tree.
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Person
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Birth Date</TableHead>
                  <TableHead>Occupation</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Relationships</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPersons.map((person) => (
                  <PersonTableRow key={person.id} person={person} />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}