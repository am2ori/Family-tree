'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactFlow, {
    MiniMap,
    Background,
    BackgroundVariant,
    Node,
    Edge,
    Position,
    ReactFlowProvider,
    useReactFlow,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { EnhancedPersonCard } from '@/components/admin/enhanced-person-card'
import { GenerationControls } from '@/components/admin/generation-controls'
import { FocusPersonSelector } from '@/components/admin/focus-person-selector'
import { EditSidebar } from '@/components/admin/edit-sidebar'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
    ZoomIn,
    ZoomOut,
    Maximize2,
    ArrowRight,
    Loader2,
    UserPlus
} from 'lucide-react'
import Link from 'next/link'

const nodeTypes = {
    person: EnhancedPersonCard,
}

interface AdminTreeEditorProps {
    familyId: string
    familyName: string
    locale: string
    focusPersonId?: string | null
}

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
    generation_level?: number
}

interface FamilyUnit {
    id: string
    partner1_id: string
    partner2_id: string | null
    family_id: string
}

interface FamilyChild {
    id: string
    family_unit_id: string
    child_id: string
    family_id: string
}

interface TreePerson extends PersonData {
    generation_level: number
    parentIds: string[]
    childIds: string[]
    spouseId: string | null
}

function AdminTreeEditorInner({ familyId, familyName, locale, focusPersonId: initialFocusId }: AdminTreeEditorProps) {
    const [persons, setPersons] = useState<PersonData[]>([])
    const [familyUnits, setFamilyUnits] = useState<FamilyUnit[]>([])
    const [familyChildren, setFamilyChildren] = useState<FamilyChild[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Focus and visibility state
    const [focusPersonId, setFocusPersonId] = useState<string | null>(initialFocusId || null)
    const [visibleAbove, setVisibleAbove] = useState(1)
    const [visibleBelow, setVisibleBelow] = useState(2)
    const [showSpouses, setShowSpouses] = useState(true)
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())

    // Sidebar state
    const [selectedPerson, setSelectedPerson] = useState<PersonData | null>(null)
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [sidebarMode, setSidebarMode] = useState<'edit' | 'add'>('edit')
    const [addType, setAddType] = useState<'child' | 'spouse' | 'parent'>('child')
    const [parentForNewChild, setParentForNewChild] = useState<string | null>(null)

    const { fitView, zoomIn, zoomOut } = useReactFlow()

    const fetchFamilyData = useCallback(async () => {
        try {
            const supabase = createClient()

            // Use RPC functions
            const [
                { data: personsJson },
                { data: unitsJson },
                { data: childrenJson }
            ] = await Promise.all([
                supabase.rpc('get_family_persons', { p_family_id: familyId }),
                supabase.rpc('get_family_units', { p_family_id: familyId }),
                supabase.rpc('get_family_children', { p_family_id: familyId })
            ])

            const fetchedPersons = personsJson ? (Array.isArray(personsJson) ? personsJson : []) : []
            const fetchedUnits = unitsJson ? (Array.isArray(unitsJson) ? unitsJson : []) : []
            const fetchedChildren = childrenJson ? (Array.isArray(childrenJson) ? childrenJson : []) : []

            setPersons(fetchedPersons)
            setFamilyUnits(fetchedUnits)
            setFamilyChildren(fetchedChildren)

            // Set focus person if not set
            if (!focusPersonId && fetchedPersons.length > 0) {
                // Try to find person with generation_level 0, otherwise use first
                const focusPerson = fetchedPersons.find((p: PersonData) => p.generation_level === 0) || fetchedPersons[0]
                setFocusPersonId(focusPerson?.id || null)
            }

            setLoading(false)
        } catch (err) {
            console.error('Error fetching family data:', err)
            setError(err instanceof Error ? err.message : 'Unknown error')
            setLoading(false)
        }
    }, [familyId, focusPersonId])

    useEffect(() => {
        fetchFamilyData()
    }, [fetchFamilyData])

    // Calculate generation levels based on focus person
    const personsWithGenerations = useMemo((): TreePerson[] => {
        if (persons.length === 0 || !focusPersonId) return []

        // Build relationship maps
        const parentMap = new Map<string, string[]>() // child -> parents
        const childMap = new Map<string, string[]>() // parent -> children
        const spouseMap = new Map<string, string>() // person -> spouse

        familyUnits.forEach(unit => {
            if (unit.partner1_id && unit.partner2_id) {
                spouseMap.set(unit.partner1_id, unit.partner2_id)
                spouseMap.set(unit.partner2_id, unit.partner1_id)
            }
        })

        familyChildren.forEach(fc => {
            const unit = familyUnits.find(u => u.id === fc.family_unit_id)
            if (unit) {
                // Add parent -> child
                if (unit.partner1_id) {
                    const existing = childMap.get(unit.partner1_id) || []
                    if (!existing.includes(fc.child_id)) {
                        existing.push(fc.child_id)
                        childMap.set(unit.partner1_id, existing)
                    }
                }
                if (unit.partner2_id) {
                    const existing = childMap.get(unit.partner2_id) || []
                    if (!existing.includes(fc.child_id)) {
                        existing.push(fc.child_id)
                        childMap.set(unit.partner2_id, existing)
                    }
                }
                // Add child -> parents
                const parents: string[] = []
                if (unit.partner1_id) parents.push(unit.partner1_id)
                if (unit.partner2_id) parents.push(unit.partner2_id)
                parentMap.set(fc.child_id, parents)
            }
        })

        // BFS from focus person to calculate generations
        const generationMap = new Map<string, number>()
        const visited = new Set<string>()
        const queue: { id: string; level: number }[] = [{ id: focusPersonId, level: 0 }]

        while (queue.length > 0) {
            const { id, level } = queue.shift()!
            if (visited.has(id)) continue
            visited.add(id)
            generationMap.set(id, level)

            // Children are level + 1
            const children = childMap.get(id) || []
            children.forEach(childId => {
                if (!visited.has(childId)) {
                    queue.push({ id: childId, level: level + 1 })
                }
            })

            // Parents are level - 1
            const parents = parentMap.get(id) || []
            parents.forEach(parentId => {
                if (!visited.has(parentId)) {
                    queue.push({ id: parentId, level: level - 1 })
                }
            })

            // Spouse same level
            const spouseId = spouseMap.get(id)
            if (spouseId && !visited.has(spouseId)) {
                queue.push({ id: spouseId, level })
            }
        }

        return persons.map(person => ({
            ...person,
            gender: (person.gender || 'male') as 'male' | 'female',
            generation_level: generationMap.get(person.id) ?? 0,
            parentIds: parentMap.get(person.id) || [],
            childIds: childMap.get(person.id) || [],
            spouseId: spouseMap.get(person.id) || null
        }))
    }, [persons, familyUnits, familyChildren, focusPersonId])

    // Get min/max generation levels
    const { minGeneration, maxGeneration } = useMemo(() => {
        if (personsWithGenerations.length === 0) return { minGeneration: -2, maxGeneration: 3 }
        const levels = personsWithGenerations.map(p => p.generation_level)
        return {
            minGeneration: Math.min(...levels, -2),
            maxGeneration: Math.max(...levels, 3)
        }
    }, [personsWithGenerations])

    // Filter visible persons based on generation settings
    const visiblePersons = useMemo(() => {
        return personsWithGenerations.filter(person => {
            const level = person.generation_level
            // Show if within visible range (ancestors above, descendants below)
            if (level < 0 && Math.abs(level) > visibleAbove) return false
            if (level > 0 && level > visibleBelow) return false
            return true
        })
    }, [personsWithGenerations, visibleAbove, visibleBelow])

    // Event handlers
    const handleEditPerson = (personId: string) => {
        const person = persons.find(p => p.id === personId)
        if (person) {
            setSelectedPerson(person)
            setSidebarMode('edit')
            setSidebarOpen(true)
        }
    }

    const handleAddChild = (parentId: string) => {
        setParentForNewChild(parentId)
        setSelectedPerson(null)
        setSidebarMode('add')
        setAddType('child')
        setSidebarOpen(true)
    }

    const handleAddSpouse = (personId: string) => {
        setParentForNewChild(personId)
        setSelectedPerson(null)
        setSidebarMode('add')
        setAddType('spouse')
        setSidebarOpen(true)
    }

    const handleAddParent = (personId: string) => {
        setParentForNewChild(personId)
        setSelectedPerson(null)
        setSidebarMode('add')
        setAddType('parent')
        setSidebarOpen(true)
    }

    const handleToggleExpand = (personId: string) => {
        setExpandedNodes(prev => {
            const next = new Set(prev)
            if (next.has(personId)) {
                next.delete(personId)
            } else {
                next.add(personId)
            }
            return next
        })
    }

    const handleSavePerson = async (personData: PersonData) => {
        const supabase = createClient()

        try {
            if (sidebarMode === 'edit' && personData.id) {
                await supabase
                    .from('persons')
                    .update({
                        full_name: personData.full_name,
                        gender: personData.gender,
                        birth_date: personData.birth_date,
                        death_date: personData.death_date,
                        bio: personData.bio,
                        occupation: personData.occupation,
                        photo_url: personData.photo_url,
                        is_core_family: personData.is_core_family,
                        updated_at: new Date().toISOString()
                    } as never)
                    .eq('id', personData.id)
            } else {
                // Determine generation level for new person
                let generationLevel = 0
                if (parentForNewChild) {
                    const parent = personsWithGenerations.find(p => p.id === parentForNewChild)
                    if (parent) {
                        if (addType === 'child') generationLevel = parent.generation_level + 1
                        else if (addType === 'parent') generationLevel = parent.generation_level - 1
                        else if (addType === 'spouse') generationLevel = parent.generation_level
                    }
                }

                const { data: newPerson, error: insertError } = await supabase
                    .from('persons')
                    .insert({
                        family_id: familyId,
                        full_name: personData.full_name,
                        gender: personData.gender,
                        birth_date: personData.birth_date,
                        death_date: personData.death_date,
                        bio: personData.bio,
                        occupation: personData.occupation,
                        photo_url: personData.photo_url,
                        is_core_family: personData.is_core_family,
                        generation_level: generationLevel
                    } as never)
                    .select()
                    .single()

                if (insertError) throw insertError

                // Create relationship
                if (parentForNewChild && newPerson) {
                    const np = newPerson as PersonData
                    if (addType === 'child') {
                        const { data: units } = await supabase
                            .from('family_units')
                            .select('id')
                            .or(`partner1_id.eq.${parentForNewChild},partner2_id.eq.${parentForNewChild}`)
                            .limit(1)

                        if (units && units.length > 0) {
                            await supabase.from('family_children').insert({
                                family_id: familyId,
                                family_unit_id: units[0].id,
                                child_id: np.id
                            } as never)
                        } else {
                            // Create single-parent family unit
                            const { data: newUnit } = await supabase
                                .from('family_units')
                                .insert({
                                    family_id: familyId,
                                    partner1_id: parentForNewChild,
                                    partner2_id: null
                                } as never)
                                .select()
                                .single()

                            if (newUnit) {
                                await supabase.from('family_children').insert({
                                    family_id: familyId,
                                    family_unit_id: (newUnit as FamilyUnit).id,
                                    child_id: np.id
                                } as never)
                            }
                        }
                    } else if (addType === 'spouse') {
                        await supabase.from('family_units').insert({
                            family_id: familyId,
                            partner1_id: parentForNewChild,
                            partner2_id: np.id
                        } as never)
                    } else if (addType === 'parent') {
                        // Create unit with new parent and link child
                        const { data: newUnit } = await supabase
                            .from('family_units')
                            .insert({
                                family_id: familyId,
                                partner1_id: np.id,
                                partner2_id: null
                            } as never)
                            .select()
                            .single()

                        if (newUnit) {
                            await supabase.from('family_children').insert({
                                family_id: familyId,
                                family_unit_id: (newUnit as FamilyUnit).id,
                                child_id: parentForNewChild
                            } as never)
                        }
                    }
                }
            }

            setSidebarOpen(false)
            await fetchFamilyData()
        } catch (err) {
            console.error('Error saving person:', err)
            alert('حدث خطأ أثناء الحفظ')
        }
    }

    const handleDeletePerson = async (personId: string) => {
        const supabase = createClient()
        try {
            await supabase.from('family_children').delete().eq('child_id', personId)
            await supabase.from('family_units').delete().or(`partner1_id.eq.${personId},partner2_id.eq.${personId}`)
            await supabase.from('persons').delete().eq('id', personId)
            setSidebarOpen(false)
            await fetchFamilyData()
        } catch (err) {
            console.error('Error deleting person:', err)
        }
    }

    const handleAddFirstPerson = () => {
        setSelectedPerson(null)
        setSidebarMode('add')
        setAddType('child')
        setParentForNewChild(null)
        setSidebarOpen(true)
    }

    // Build nodes and edges
    const { nodes, edges } = useMemo(() => {
        if (visiblePersons.length === 0) return { nodes: [], edges: [] }

        // Group by generation
        const byGeneration = new Map<number, TreePerson[]>()
        visiblePersons.forEach(p => {
            const list = byGeneration.get(p.generation_level) || []
            list.push(p)
            byGeneration.set(p.generation_level, list)
        })

        const nodeWidth = 200
        const nodeHeight = 180
        const xGap = 50
        const yGap = 100

        const reactFlowNodes: Node[] = []
        const reactFlowEdges: Edge[] = []

        // Position nodes by generation
        const generations = Array.from(byGeneration.keys()).sort((a, b) => a - b)

        generations.forEach((gen, genIndex) => {
            const personsInGen = byGeneration.get(gen) || []
            const totalWidth = personsInGen.length * (nodeWidth + xGap) - xGap
            const startX = -totalWidth / 2

            personsInGen.forEach((person, i) => {
                const x = startX + i * (nodeWidth + xGap)
                const y = genIndex * (nodeHeight + yGap)

                reactFlowNodes.push({
                    id: person.id,
                    type: 'person',
                    position: { x, y },
                    data: {
                        ...person,
                        is_focus_person: person.id === focusPersonId,
                        has_children: person.childIds.length > 0,
                        is_expanded: expandedNodes.has(person.id),
                        onEdit: handleEditPerson,
                        onAddChild: handleAddChild,
                        onAddSpouse: handleAddSpouse,
                        onAddParent: handleAddParent,
                        onToggleExpand: handleToggleExpand
                    },
                    sourcePosition: Position.Bottom,
                    targetPosition: Position.Top,
                })
            })
        })

        // Create edges
        const visibleIds = new Set(visiblePersons.map(p => p.id))

        visiblePersons.forEach(person => {
            // Parent-child edges
            person.parentIds.forEach(parentId => {
                if (visibleIds.has(parentId)) {
                    reactFlowEdges.push({
                        id: `child-${parentId}-${person.id}`,
                        source: parentId,
                        target: person.id,
                        type: 'smoothstep',
                        style: { stroke: '#3b82f6', strokeWidth: 2 },
                    })
                }
            })

            // Spouse edges
            if (person.spouseId && visibleIds.has(person.spouseId) && person.id < person.spouseId) {
                reactFlowEdges.push({
                    id: `spouse-${person.id}-${person.spouseId}`,
                    source: person.id,
                    target: person.spouseId,
                    type: 'straight',
                    style: { stroke: '#ec4899', strokeWidth: 2, strokeDasharray: '5,5' },
                })
            }
        })

        return { nodes: reactFlowNodes, edges: reactFlowEdges }
    }, [visiblePersons, focusPersonId, expandedNodes])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[600px]">
                <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-[600px] text-red-500">
                <p>خطأ: {error}</p>
            </div>
        )
    }

    return (
        <div className="relative h-[calc(100vh-120px)] bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl overflow-hidden shadow-inner">
            {/* Header Toolbar */}
            <div className="absolute top-0 left-0 right-0 z-10 bg-white/95 backdrop-blur-sm border-b shadow-sm p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href={`/${locale}/admin`}>
                        <Button variant="ghost" size="sm">
                            <ArrowRight className="h-4 w-4 ml-2" />
                            العودة
                        </Button>
                    </Link>
                    <div className="h-6 w-px bg-gray-200" />
                    <h1 className="text-lg font-bold text-gray-900">{familyName}</h1>
                </div>

                <div className="flex items-center gap-2">
                    {/* Generation Controls */}
                    <GenerationControls
                        minGeneration={minGeneration}
                        maxGeneration={maxGeneration}
                        visibleAbove={visibleAbove}
                        visibleBelow={visibleBelow}
                        onChangeAbove={setVisibleAbove}
                        onChangeBelow={setVisibleBelow}
                        showSpouses={showSpouses}
                        onToggleSpouses={setShowSpouses}
                    />

                    {/* Focus Person Selector */}
                    {persons.length > 0 && (
                        <FocusPersonSelector
                            persons={personsWithGenerations}
                            focusPersonId={focusPersonId}
                            onChangeFocus={setFocusPersonId}
                        />
                    )}

                    <div className="h-6 w-px bg-gray-200" />

                    {/* Zoom Controls */}
                    <Button variant="outline" size="icon" onClick={() => zoomIn()}>
                        <ZoomIn className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => zoomOut()}>
                        <ZoomOut className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => fitView()}>
                        <Maximize2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Empty State */}
            {persons.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md">
                        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserPlus className="h-8 w-8 text-amber-600" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">ابدأ شجرة العائلة</h2>
                        <p className="text-gray-500 mb-4">أضف الجد (الشخص المحوري) للبدء في بناء الشجرة</p>
                        <Button onClick={handleAddFirstPerson} className="bg-amber-500 hover:bg-amber-600">
                            <UserPlus className="h-4 w-4 ml-2" />
                            إضافة الجد
                        </Button>
                    </div>
                </div>
            )}

            {/* ReactFlow Canvas */}
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                fitView
                className="bg-transparent"
                proOptions={{ hideAttribution: true }}
            >
                <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#d1d5db" />
                <MiniMap
                    nodeColor={(node) => {
                        if (node.data?.is_focus_person) return '#f59e0b'
                        return node.data?.gender === 'male' ? '#93c5fd' : '#f9a8d4'
                    }}
                    className="!bg-white/80 !border-gray-200 !rounded-lg !shadow-md"
                    maskColor="rgba(0,0,0,0.05)"
                />
            </ReactFlow>

            {/* Edit Sidebar */}
            <EditSidebar
                person={selectedPerson}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onSave={handleSavePerson}
                onDelete={handleDeletePerson}
                mode={sidebarMode}
                addType={addType}
            />

            {/* Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-40"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    )
}

export function AdminTreeEditor(props: AdminTreeEditorProps) {
    return (
        <ReactFlowProvider>
            <AdminTreeEditorInner {...props} />
        </ReactFlowProvider>
    )
}
