'use client'

import { memo, useState } from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import Image from 'next/image'
import { User, Calendar, Briefcase, Edit2, Plus, UserPlus, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface AdminPersonNodeData {
    id: string
    full_name: string
    gender: 'male' | 'female'
    birth_date: string | null
    death_date: string | null
    bio: string | null
    occupation: string | null
    photo_url: string | null
    is_core_family: boolean
    // Admin-specific callbacks
    onEdit?: (personId: string) => void
    onAddChild?: (parentId: string) => void
    onAddSpouse?: (personId: string) => void
    onAddParent?: (childId: string) => void
}

type AdminPersonNodeProps = NodeProps<AdminPersonNodeData>

export const AdminPersonNode = memo(({ data, selected }: AdminPersonNodeProps) => {
    const isAlive = !data.death_date
    const [showActions, setShowActions] = useState(false)

    const age = data.birth_date
        ? new Date().getFullYear() - new Date(data.birth_date).getFullYear()
        : null

    return (
        <div
            className={cn(
                'relative bg-white border-2 rounded-lg p-3 shadow-md min-w-[180px] max-w-[220px] transition-all duration-200',
                data.gender === 'male' && 'border-blue-300',
                data.gender === 'female' && 'border-pink-300',
                !data.is_core_family && 'opacity-75',
                selected && 'ring-2 ring-amber-400 border-amber-400',
                'hover:shadow-lg'
            )}
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <Handle type="target" position={Position.Top} className="w-3 h-3" />

            {/* Edit Button (appears on hover/select) */}
            {(showActions || selected) && (
                <Button
                    size="icon"
                    variant="secondary"
                    className="absolute -top-3 -right-3 h-7 w-7 rounded-full shadow-md z-10"
                    onClick={(e) => {
                        e.stopPropagation()
                        data.onEdit?.(data.id)
                    }}
                >
                    <Edit2 className="h-3 w-3" />
                </Button>
            )}

            <div className="flex flex-col items-center space-y-2">
                {/* Person Photo or Icon */}
                <div className="relative">
                    {data.photo_url ? (
                        <Image
                            src={data.photo_url}
                            alt={data.full_name}
                            width={60}
                            height={60}
                            className="rounded-full border-2 border-white shadow-sm"
                        />
                    ) : (
                        <div className={cn(
                            'w-[60px] h-[60px] rounded-full flex items-center justify-center border-2 border-white shadow-sm',
                            data.gender === 'male' ? 'bg-blue-100' : 'bg-pink-100'
                        )}>
                            <User className={cn(
                                'h-6 w-6',
                                data.gender === 'male' ? 'text-blue-600' : 'text-pink-600'
                            )} />
                        </div>
                    )}

                    {/* Status Indicator */}
                    {!isAlive && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-gray-600 rounded-full border-2 border-white" />
                    )}
                </div>

                {/* Person Name and Basic Info */}
                <div className="text-center w-full">
                    <p className="font-semibold text-sm text-gray-900 leading-tight line-clamp-2">
                        {data.full_name}
                    </p>

                    <div className="flex items-center justify-center gap-1 text-xs text-gray-600 mt-1">
                        <Calendar className="h-3 w-3" />
                        {data.birth_date && (
                            <span>{new Date(data.birth_date).getFullYear()}</span>
                        )}
                        {!isAlive && data.death_date && (
                            <>
                                <span> - </span>
                                <span>{new Date(data.death_date).getFullYear()}</span>
                            </>
                        )}
                    </div>

                    {/* Age */}
                    {age && (
                        <div className="text-xs text-gray-500">
                            {isAlive ? `${age} سنة` : `العمر: ${age}`}
                        </div>
                    )}

                    {/* Occupation */}
                    {data.occupation && (
                        <div className="flex items-center justify-center gap-1 text-xs text-gray-600 mt-1">
                            <Briefcase className="h-3 w-3" />
                            <span className="line-clamp-1">{data.occupation}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Person Dropdown (appears on hover/select) */}
            {(showActions || selected) && (
                <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 z-10">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                size="icon"
                                className="h-7 w-7 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md"
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center" className="w-40">
                            <DropdownMenuItem onClick={() => data.onAddChild?.(data.id)}>
                                <UserPlus className="h-4 w-4 mr-2" />
                                إضافة ابن/ابنة
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => data.onAddSpouse?.(data.id)}>
                                <Users className="h-4 w-4 mr-2" />
                                إضافة زوج/زوجة
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => data.onAddParent?.(data.id)}>
                                <User className="h-4 w-4 mr-2" />
                                إضافة والد/والدة
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}

            <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
        </div>
    )
})

AdminPersonNode.displayName = 'AdminPersonNode'
