'use client'

import { memo, useState } from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import Image from 'next/image'
import { User, Plus, Edit2, ChevronDown, ChevronUp, Users, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'

interface EnhancedPersonCardData {
    id: string
    full_name: string
    gender: 'male' | 'female'
    birth_date: string | null
    death_date: string | null
    photo_url: string | null
    generation_level: number
    is_focus_person: boolean
    has_children: boolean
    is_expanded: boolean
    // Callbacks
    onEdit?: (personId: string) => void
    onAddChild?: (parentId: string) => void
    onAddSpouse?: (personId: string) => void
    onAddParent?: (personId: string) => void
    onToggleExpand?: (personId: string) => void
}

// Generation colors for visual distinction
const generationColors: Record<number, { bg: string; border: string; badge: string }> = {
    [-2]: { bg: 'bg-purple-50', border: 'border-purple-300', badge: 'bg-purple-500' },
    [-1]: { bg: 'bg-indigo-50', border: 'border-indigo-300', badge: 'bg-indigo-500' },
    [0]: { bg: 'bg-amber-50', border: 'border-amber-400', badge: 'bg-amber-500' }, // Focus person
    [1]: { bg: 'bg-emerald-50', border: 'border-emerald-300', badge: 'bg-emerald-500' },
    [2]: { bg: 'bg-sky-50', border: 'border-sky-300', badge: 'bg-sky-500' },
    [3]: { bg: 'bg-rose-50', border: 'border-rose-300', badge: 'bg-rose-500' },
}

const getGenerationColor = (level: number) => {
    if (level <= -2) return generationColors[-2]
    if (level >= 3) return generationColors[3]
    return generationColors[level] || generationColors[0]
}

const generationLabels: Record<number, string> = {
    [-2]: 'جد الجد',
    [-1]: 'الأب/الأم',
    [0]: 'الجد (المحور)',
    [1]: 'الأبناء',
    [2]: 'الأحفاد',
    [3]: 'أبناء الأحفاد',
}

type EnhancedPersonCardProps = NodeProps<EnhancedPersonCardData>

export const EnhancedPersonCard = memo(({ data, selected }: EnhancedPersonCardProps) => {
    const [isHovered, setIsHovered] = useState(false)
    const isAlive = !data.death_date
    const colors = getGenerationColor(data.generation_level)

    const birthYear = data.birth_date ? new Date(data.birth_date).getFullYear() : null
    const deathYear = data.death_date ? new Date(data.death_date).getFullYear() : null
    const dateRange = birthYear
        ? `${birthYear} - ${deathYear || 'الآن'}`
        : ''

    return (
        <TooltipProvider>
            <div
                className={cn(
                    'relative transition-all duration-200 ease-out',
                    isHovered && 'scale-105 z-10'
                )}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Top Handle for parent connections */}
                <Handle
                    type="target"
                    position={Position.Top}
                    className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white"
                />

                {/* Main Card */}
                <div
                    className={cn(
                        'relative w-[180px] rounded-2xl shadow-md border-2 overflow-hidden',
                        colors.bg,
                        colors.border,
                        data.is_focus_person && 'ring-4 ring-amber-400/50',
                        selected && 'ring-2 ring-blue-500'
                    )}
                >
                    {/* Generation Badge */}
                    <div className={cn(
                        'absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white',
                        colors.badge
                    )}>
                        {data.generation_level}
                    </div>

                    {/* Focus Person Badge */}
                    {data.is_focus_person && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                            المحور
                        </div>
                    )}

                    {/* Card Content */}
                    <div className="p-4 pt-8 flex flex-col items-center">
                        {/* Photo */}
                        <div className="relative">
                            {data.photo_url ? (
                                <Image
                                    src={data.photo_url}
                                    alt={data.full_name}
                                    width={64}
                                    height={64}
                                    className={cn(
                                        'rounded-full border-3',
                                        data.gender === 'male' ? 'border-blue-400' : 'border-pink-400'
                                    )}
                                />
                            ) : (
                                <div className={cn(
                                    'w-16 h-16 rounded-full flex items-center justify-center border-3',
                                    data.gender === 'male'
                                        ? 'bg-blue-100 border-blue-400'
                                        : 'bg-pink-100 border-pink-400'
                                )}>
                                    <User className={cn(
                                        'h-8 w-8',
                                        data.gender === 'male' ? 'text-blue-600' : 'text-pink-600'
                                    )} />
                                </div>
                            )}

                            {/* Gender Icon Badge */}
                            <div className={cn(
                                'absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm',
                                data.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500'
                            )}>
                                {data.gender === 'male' ? '♂' : '♀'}
                            </div>

                            {/* Deceased indicator */}
                            {!isAlive && (
                                <div className="absolute -top-1 -left-1 w-5 h-5 bg-gray-600 rounded-full border-2 border-white flex items-center justify-center">
                                    <span className="text-white text-[10px]">†</span>
                                </div>
                            )}
                        </div>

                        {/* Name */}
                        <h3 className="mt-3 text-sm font-bold text-gray-900 text-center leading-tight line-clamp-2">
                            {data.full_name}
                        </h3>

                        {/* Date Range */}
                        {dateRange && (
                            <p className="mt-1 text-xs text-gray-500">
                                {dateRange}
                            </p>
                        )}
                    </div>

                    {/* Action Buttons (on hover) */}
                    {isHovered && (
                        <div className="absolute -top-2 -right-2 flex flex-col gap-1 z-20">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 rounded-full bg-white shadow-md border hover:bg-gray-50"
                                        onClick={() => data.onEdit?.(data.id)}
                                    >
                                        <Edit2 className="h-3 w-3 text-gray-600" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>تعديل</TooltipContent>
                            </Tooltip>
                        </div>
                    )}

                    {/* Add Person Buttons (on hover) */}
                    {isHovered && (
                        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1 z-20">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md"
                                        onClick={() => data.onAddChild?.(data.id)}
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>إضافة ابن/ابنة</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 rounded-full bg-pink-500 hover:bg-pink-600 text-white shadow-md"
                                        onClick={() => data.onAddSpouse?.(data.id)}
                                    >
                                        <Users className="h-3 w-3" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>إضافة زوج/زوجة</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white shadow-md"
                                        onClick={() => data.onAddParent?.(data.id)}
                                    >
                                        <UserPlus className="h-3 w-3" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>إضافة والد/والدة</TooltipContent>
                            </Tooltip>
                        </div>
                    )}

                    {/* Expand/Collapse Button for children */}
                    {data.has_children && (
                        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 z-10">
                            <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6 rounded-full bg-white shadow-sm"
                                onClick={() => data.onToggleExpand?.(data.id)}
                            >
                                {data.is_expanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Bottom Handle for child connections */}
                <Handle
                    type="source"
                    position={Position.Bottom}
                    className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white !bottom-[-6px]"
                />
            </div>
        </TooltipProvider>
    )
})

EnhancedPersonCard.displayName = 'EnhancedPersonCard'
