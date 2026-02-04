'use client'

import { memo } from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import Image from 'next/image'
import { User, Calendar, Briefcase } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PersonNodeData {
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

type PersonNodeProps = NodeProps<PersonNodeData>

export const PersonNode = memo(({ data }: PersonNodeProps) => {
  const isAlive = !data.death_date
  const age = data.birth_date 
    ? new Date().getFullYear() - new Date(data.birth_date).getFullYear() - (data.death_date ? new Date(data.death_date).getFullYear() : 0)
    : null

  return (
    <div className={cn(
      'bg-white border-2 border-gray-300 rounded-lg p-3 shadow-md min-w-[180px] max-w-[220px] transition-all duration-200 hover:shadow-lg hover:border-blue-400',
      data.gender === 'male' && 'border-blue-300',
      data.gender === 'female' && 'border-pink-300',
      !data.is_core_family && 'opacity-75'
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      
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

          {/* Age or Status */}
          {age && (
            <div className="text-xs text-gray-500">
              {isAlive ? `${age} years` : `Age: ${age}`}
            </div>
          )}

          {/* Occupation */}
          {data.occupation && (
            <div className="flex items-center justify-center gap-1 text-xs text-gray-600 mt-1">
              <Briefcase className="h-3 w-3" />
              <span className="line-clamp-1">{data.occupation}</span>
            </div>
          )}

          {/* Core Family Indicator */}
          <div className={cn(
            'text-xs px-2 py-1 rounded-full mt-2',
            data.is_core_family 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          )}>
            {data.is_core_family ? 'Core Family' : 'Extended Family'}
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  )
})

PersonNode.displayName = 'PersonNode'