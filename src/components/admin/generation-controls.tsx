'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

interface GenerationControlsProps {
    minGeneration: number  // e.g. -2 (great-grandparents)
    maxGeneration: number  // e.g. 3 (great-grandchildren)
    visibleAbove: number   // how many levels above focus to show
    visibleBelow: number   // how many levels below focus to show
    onChangeAbove: (value: number) => void
    onChangeBelow: (value: number) => void
    showSpouses: boolean
    onToggleSpouses: (show: boolean) => void
}

const generationLabels: Record<number, string> = {
    [-2]: 'جد الجد',
    [-1]: 'الأب/الأم',
    [0]: 'الجد (المحور)',
    [1]: 'الأبناء',
    [2]: 'الأحفاد',
    [3]: 'أبناء الأحفاد',
}

export function GenerationControls({
    minGeneration,
    maxGeneration,
    visibleAbove,
    visibleBelow,
    onChangeAbove,
    onChangeBelow,
    showSpouses,
    onToggleSpouses
}: GenerationControlsProps) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Layers className="h-4 w-4" />
                    المستويات
                    <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                        {visibleAbove + visibleBelow + 1}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="start" dir="rtl">
                <div className="space-y-4">
                    <h4 className="font-medium text-sm text-gray-900">التحكم بالمستويات</h4>

                    {/* Ancestors control */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label className="text-sm">الأجداد (للأعلى)</Label>
                            <span className="text-xs text-gray-500">{visibleAbove} مستوى</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => onChangeAbove(Math.max(0, visibleAbove - 1))}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-indigo-500 transition-all"
                                    style={{ width: `${(visibleAbove / Math.abs(minGeneration)) * 100}%` }}
                                />
                            </div>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => onChangeAbove(Math.min(Math.abs(minGeneration), visibleAbove + 1))}
                            >
                                <ChevronUp className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Descendants control */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label className="text-sm">الأحفاد (للأسفل)</Label>
                            <span className="text-xs text-gray-500">{visibleBelow} مستوى</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => onChangeBelow(Math.max(0, visibleBelow - 1))}
                            >
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 transition-all"
                                    style={{ width: `${(visibleBelow / maxGeneration) * 100}%` }}
                                />
                            </div>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => onChangeBelow(Math.min(maxGeneration, visibleBelow + 1))}
                            >
                                <ChevronUp className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Quick presets */}
                    <div className="flex gap-2 pt-2 border-t">
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs"
                            onClick={() => { onChangeAbove(0); onChangeBelow(1); }}
                        >
                            الجد + الأبناء
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs"
                            onClick={() => { onChangeAbove(0); onChangeBelow(2); }}
                        >
                            + الأحفاد
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs"
                            onClick={() => { onChangeAbove(Math.abs(minGeneration)); onChangeBelow(maxGeneration); }}
                        >
                            الكل
                        </Button>
                    </div>

                    {/* Spouses toggle */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <Label className="text-sm">إظهار الأزواج</Label>
                        <Switch
                            checked={showSpouses}
                            onCheckedChange={onToggleSpouses}
                        />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
