'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  Position,
  NodeChange,
  EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
  ReactFlowInstance,
  useReactFlow,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { PersonNode } from './person-node'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/lib/supabase/types'
import { Button } from '@/components/ui/button'
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  RotateCcw,
  TreePine
} from 'lucide-react'
import { useTranslations } from 'next-intl'

const nodeTypes = {
  person: PersonNode,
}

interface FamilyTreeProps {
  familyId: string
  locale?: string
}

interface TreeNode {
  id: string
  x: number
  y: number
  person: Database['public']['Tables']['persons']['Row']
  partnerIds: string[]
  childIds: string[]
}

export function FamilyTree({ familyId, locale = 'ar' }: FamilyTreeProps) {
  const [familyData, setFamilyData] = useState<{
    persons: Database['public']['Tables']['persons']['Row'][]
    familyUnits: Database['public']['Tables']['family_units']['Row'][]
    familyChildren: Database['public']['Tables']['family_children']['Row'][]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const t = useTranslations('tree')

  const { fitView, zoomIn, zoomOut } = useReactFlow()

  // Fetch family tree data
  const fetchFamilyData = useCallback(async () => {
    try {
      const supabase = createClient()

      const [{ data: persons }, { data: familyUnits }, { data: familyChildren }] = await Promise.all([
        supabase
          .from('persons')
          .select('*')
          .eq('family_id', familyId)
          .order('birth_date', { ascending: true }),
        supabase
          .from('family_units')
          .select('*')
          .eq('family_id', familyId),
        supabase
          .from('family_children')
          .select('*')
          .eq('family_id', familyId)
      ])

      if (error || !persons || !familyUnits || !familyChildren) {
        throw new Error('Failed to fetch family tree data')
      }

      setFamilyData({ persons, familyUnits, familyChildren })
      setLoading(false)
    } catch (err) {
      console.error('Error fetching family data:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
      setLoading(false)
    }
  }, [familyId])

  // Load data on mount
  useEffect(() => {
    fetchFamilyData()
  }, [fetchFamilyData])

  // Build tree layout with organic positioning
  const { nodes, edges } = useMemo(() => {
    if (!familyData) return { nodes: [], edges: [] }

    const { persons, familyUnits, familyChildren } = familyData
    const nodeMap = new Map<string, TreeNode>()
    const processedNodes = new Set<string>()

    // Create person nodes
    persons.forEach(person => {
      nodeMap.set(person.id, {
        id: person.id,
        x: 0, // Will be calculated
        y: 0, // Will be calculated
        person,
        partnerIds: [],
        childIds: []
      })
    })

    // Build relationships
    familyChildren.forEach(child => {
      const node = nodeMap.get(child.child_id)
      if (node) {
        node.childIds.push(child.child_id)
      }
    })

    familyUnits.forEach(unit => {
      const node1 = nodeMap.get(unit.partner1_id)
      const node2 = unit.partner2_id ? nodeMap.get(unit.partner2_id) : null

      if (node1 && node2) {
        node1.partnerIds.push(unit.partner2_id)
        node2.partnerIds.push(unit.partner1_id)
      }
    })

    // Find root person (could be from family.root_person_id or oldest person)
    const rootId = findRootPerson(nodeMap, persons, familyData.familyChildren)

    // Position nodes organically
    const positionedNodes = positionNodesOrganic(rootId, nodeMap, familyData.familyChildren, locale === 'ar')

    // Convert to ReactFlow format
    const reactFlowNodes: Node[] = []
    const reactFlowEdges: Edge[] = []

    positionedNodes.forEach(node => {
      reactFlowNodes.push({
        id: node.id,
        type: 'person',
        position: { x: node.x, y: node.y },
        data: node.person,
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
      })

      // Add edges for partnerships (horizontal)
      node.partnerIds.forEach(partnerId => {
        const partner = nodeMap.get(partnerId)
        if (partner && !processedNodes.has(`${node.id}-${partnerId}`)) {
          processedNodes.add(`${node.id}-${partnerId}`)
          reactFlowEdges.push({
            id: `partner-${node.id}-${partnerId}`,
            source: node.id,
            target: partnerId,
            type: 'smoothstep',
            style: {
              stroke: '#ef4444',
              strokeWidth: 2,
              strokeDasharray: '5,5'
            },
            animated: true,
          })
        }
      })

      // Add edges for parent-child relationships
      node.childIds.forEach(childId => {
        const child = nodeMap.get(childId)
        if (child && !processedNodes.has(`${node.id}-${childId}`)) {
          processedNodes.add(`${node.id}-${childId}`)
          reactFlowEdges.push({
            id: `parent-${node.id}-${childId}`,
            source: node.id,
            target: childId,
            type: 'smoothstep',
            style: {
              stroke: '#3b82f6',
              strokeWidth: 2
            },
            animated: false,
          })
        }
      })
    })

    return { nodes: reactFlowNodes, edges: reactFlowEdges }
  }, [familyData, locale])

  const [flowNodes, setNodes, onNodesChange] = useNodesState(nodes)
  const [flowEdges, setEdges, onEdgesChange] = useEdgesState(edges)

  // Sync React Flow state with computed values
  useEffect(() => {
    if (nodes.length === 0 && edges.length === 0) return
    
    setNodes(nodes)
    setEdges(edges)
  }, [nodes, edges, setNodes, setEdges])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  const onNodesChangeHandler = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  )

  const onEdgesChangeHandler = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  )

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.2, duration: 800 })
  }, [fitView])

  const handleRefresh = useCallback(() => {
    setLoading(true)
    setError(null)
    fetchFamilyData()
  }, [fetchFamilyData])

  const handleExport = useCallback(() => {
    // TODO: Implement export functionality
    console.log('Export tree')
  }, [])

  if (loading) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <TreePine className="h-12 w-12 mx-auto text-blue-600 mb-4 animate-pulse" />
          <p className="text-lg text-gray-600">{t('tree_loading')}</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="h-12 w-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg text-gray-600 mb-2">Error Loading Family Tree</p>
          <p className="text-sm text-gray-500">{error}</p>
          <Button onClick={handleRefresh} className="mt-4">
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (!familyData || nodes.length === 0) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <TreePine className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-lg text-gray-600">{t('no_tree_data')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-[600px] bg-gray-50 rounded-lg">
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => zoomIn()}
          title={t('zoom_in')}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => zoomOut()}
          title={t('zoom_out')}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleFitView}
          title={t('fit_view')}
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          title="Refresh"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          title={t('export_tree')}
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChangeHandler}
        onEdgesChange={onEdgesChangeHandler}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(node) => {
            const data = node.data as any
            return data.gender === 'male' ? '#3b82f6' : '#ec4899'
          }}
        />
        <Controls />
      </ReactFlow>
    </div>
  )
}

// Helper function to find root person
function findRootPerson(
  nodeMap: Map<string, TreeNode>,
  persons: Database['public']['Tables']['persons']['Row'][],
  familyChildren: Database['public']['Tables']['family_children']['Row'][]
): string {
  // Find person with no parents (no family_children where they are child)
  const childIds = new Set(familyChildren.map(fc => fc.child_id))
  const rootCandidates = persons.filter(person => !childIds.has(person.id))

  if (rootCandidates.length === 0) {
    // Fallback to oldest person
    return persons.reduce((oldest, person) => {
      if (!oldest || !person.birth_date) return oldest
      if (!oldest.birth_date) return person
      return new Date(person.birth_date) < new Date(oldest.birth_date) ? person : oldest
    }).id
  }

  // Return the first root candidate (could be made smarter with more logic)
  return rootCandidates[0].id
}

// Helper function for organic tree positioning
function positionNodesOrganic(
  rootId: string,
  nodeMap: Map<string, TreeNode>,
  familyChildren: Database['public']['Tables']['family_children']['Row'][],
  isRTL: boolean
): TreeNode[] {
  const positionedNodes: TreeNode[] = []
  const LEVEL_HEIGHT = 150
  const NODE_WIDTH = 200
  const PARTNER_SPACING = 80
  const CHILD_SPACING = 250

  const positionNode = (nodeId: string, x: number, y: number, visited: Set<string>) => {
    if (visited.has(nodeId)) return

    const node = nodeMap.get(nodeId)
    if (!node) return

    node.x = x
    node.y = y
    positionedNodes.push(node)
    visited.add(nodeId)

    // Position partners horizontally
    const partnerStartX = isRTL ? x - PARTNER_SPACING : x + NODE_WIDTH + PARTNER_SPACING
    node.partnerIds.forEach((partnerId, index) => {
      const partnerX = isRTL
        ? partnerStartX - (index * (NODE_WIDTH + PARTNER_SPACING))
        : partnerStartX + (index * (NODE_WIDTH + PARTNER_SPACING))

      positionNode(partnerId, partnerX, y, visited)
    })

    // Position children below
    const children = familyChildren.filter(fc =>
      fc.family_unit_id && (
        nodeMap.get(fc.family_unit_id.split('-')[0])?.id === nodeId ||
        node.partnerIds.includes(fc.family_unit_id.split('-')[1] || '')
      )
    )

    const totalChildrenWidth = children.length * CHILD_SPACING
    const childrenStartX = x - (totalChildrenWidth / 2) + (CHILD_SPACING / 2)

    children.forEach((child, index) => {
      const childX = childrenStartX + (index * CHILD_SPACING)
      const childY = y + LEVEL_HEIGHT

      positionNode(child.child_id, childX, childY, visited)
    })
  }

  positionNode(rootId, 400, 50, new Set())
  return positionedNodes
}