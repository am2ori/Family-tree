'use client'

import { useState, useMemo } from 'react'
import { Search, Focus, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface Person {
    id: string
    full_name: string
    gender: 'male' | 'female'
    photo_url: string | null
    generation_level: number
}

interface FocusPersonSelectorProps {
    persons: Person[]
    focusPersonId: string | null
    onChangeFocus: (personId: string) => void
}

export function FocusPersonSelector({
    persons,
    focusPersonId,
    onChangeFocus
}: FocusPersonSelectorProps) {
    const [search, setSearch] = useState('')
    const [open, setOpen] = useState(false)

    const currentFocus = persons.find(p => p.id === focusPersonId)

    const filteredPersons = useMemo(() => {
        if (!search.trim()) return persons
        const query = search.toLowerCase()
        return persons.filter(p =>
            p.full_name.toLowerCase().includes(query)
        )
    }, [persons, search])

    const handleSelect = (personId: string) => {
        onChangeFocus(personId)
        setOpen(false)
        setSearch('')
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Focus className="h-4 w-4" />
                    <span className="max-w-[120px] truncate">
                        {currentFocus?.full_name || 'اختر المحور'}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-0" align="start" dir="rtl">
                <div className="p-2 border-b">
                    <div className="relative">
                        <Search className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="البحث عن شخص..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pr-8 text-right"
                        />
                    </div>
                </div>
                <div className="max-h-[300px] overflow-y-auto p-1">
                    {filteredPersons.length === 0 ? (
                        <p className="text-center text-sm text-gray-500 py-4">
                            لا توجد نتائج
                        </p>
                    ) : (
                        filteredPersons.map(person => (
                            <button
                                key={person.id}
                                className={cn(
                                    'w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors text-right',
                                    person.id === focusPersonId && 'bg-amber-50 hover:bg-amber-100'
                                )}
                                onClick={() => handleSelect(person.id)}
                            >
                                <div className={cn(
                                    'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                                    person.gender === 'male' ? 'bg-blue-100' : 'bg-pink-100'
                                )}>
                                    <User className={cn(
                                        'h-5 w-5',
                                        person.gender === 'male' ? 'text-blue-600' : 'text-pink-600'
                                    )} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {person.full_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        المستوى: {person.generation_level}
                                    </p>
                                </div>
                                {person.id === focusPersonId && (
                                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                                )}
                            </button>
                        ))
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
