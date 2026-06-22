'use client'

import { useState, useCallback, useRef, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { X } from 'lucide-react'

// Dynamically import to avoid SSR Canvas issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false })

export default function GraphClient({ initialData }: { initialData: any }) {
  const [selectedNode, setSelectedNode] = useState<any | null>(null)
  const graphRef = useRef<any>(null)

  // Map Supabase RPC format to what ForceGraph2D expects
  const graphData = useMemo(() => {
    if (!initialData || !initialData.nodes) return { nodes: [], links: [] }
    return {
      nodes: initialData.nodes.map((n: any) => ({
        id: n.id,
        name: n.data?.label || 'Unknown',
        label: n.type || 'Entity',
        props: JSON.stringify(n.data || {})
      })),
      links: initialData.links.map((l: any) => ({
        id: l.id,
        source: l.source,
        target: l.target,
        type: l.label || 'RELATED_TO'
      }))
    }
  }, [initialData])

  const getNodeColor = (label: string) => {
    switch(label) {
      case 'Person': return '#3b82f6' // Blue
      case 'Event': return '#f97316' // Orange
      case 'Lesson': return '#10b981' // Emerald
      case 'Memory': return '#ec4899' // Pink
      case 'Location': return '#a855f7' // Purple
      case 'Organization': return '#06b6d4' // Cyan
      case 'Achievement': return '#eab308' // Yellow
      default: return '#71717a' // Zinc
    }
  }

  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(node)
    
    // Zoom in on node
    if (graphRef.current) {
      graphRef.current.centerAt(node.x, node.y, 1000)
      graphRef.current.zoom(8, 2000)
    }
  }, [])

  return (
    <div className="w-full h-full relative">
      
      {graphData.nodes.length === 0 ? (
        <div className="absolute inset-0 flex items-center justify-center text-zinc-500">
          No approved knowledge entities found in the graph.
        </div>
      ) : (
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeLabel="name"
          nodeColor={n => getNodeColor((n as any).label)}
          nodeRelSize={6}
          linkColor={() => 'rgba(255,255,255,0.2)'}
          linkDirectionalArrowLength={3.5}
          linkDirectionalArrowRelPos={1}
          onNodeClick={handleNodeClick}
          backgroundColor="#000000"
        />
      )}

      {/* Memory Connections Drawer */}
      {selectedNode && (
        <div className="absolute top-0 right-0 h-full w-96 bg-zinc-950/95 backdrop-blur-xl border-l border-zinc-800 shadow-2xl overflow-y-auto animate-in slide-in-from-right">
          <div className="p-4 border-b border-zinc-800 flex justify-between items-center sticky top-0 bg-zinc-950/90 z-10">
            <h2 className="text-lg font-bold text-white truncate max-w-[250px]">{selectedNode.name}</h2>
            <button 
              onClick={() => setSelectedNode(null)}
              className="p-1 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4 space-y-6">
            <div>
              <Badge style={{ backgroundColor: getNodeColor(selectedNode.label) }} className="text-white">
                {selectedNode.label}
              </Badge>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Properties</h3>
              {selectedNode.props && Object.keys(JSON.parse(selectedNode.props)).length > 0 ? (
                <div className="bg-zinc-900 rounded-lg p-3 space-y-2">
                  {Object.entries(JSON.parse(selectedNode.props)).map(([k, v]) => (
                    <div key={k} className="text-sm">
                      <span className="text-zinc-500 block mb-0.5 capitalize">{k}:</span>
                      <span className="text-zinc-200 block">{v as string}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-500">No additional properties.</p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Connections</h3>
              <div className="space-y-2">
                {/* Find incoming/outgoing links from graphData */}
                {graphData.links.filter((l: any) => l.source.id === selectedNode.id || l.target.id === selectedNode.id).map((link: any, i: number) => {
                  const isSource = link.source.id === selectedNode.id
                  const connectedNode = isSource ? link.target : link.source
                  
                  return (
                    <Card key={i} className="bg-zinc-900 border-zinc-800 cursor-pointer hover:bg-zinc-800 transition-colors" onClick={() => handleNodeClick(connectedNode)}>
                      <CardContent className="p-3 text-sm flex flex-col gap-1">
                        <div className="text-zinc-500 text-xs font-mono">
                          {isSource ? `-[${link.type}]->` : `<-[${link.type}]-`}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getNodeColor(connectedNode.label) }} />
                          <span className="text-zinc-200">{connectedNode.name}</span>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend Overlay */}
      <div className="absolute bottom-4 left-4 bg-zinc-900/80 backdrop-blur border border-zinc-800 p-3 rounded-lg text-xs space-y-2 pointer-events-none">
        <div className="font-semibold text-zinc-400 mb-1">Entity Legend</div>
        {[
          { label: 'Person', color: '#3b82f6' },
          { label: 'Event', color: '#f97316' },
          { label: 'Lesson', color: '#10b981' },
          { label: 'Memory', color: '#ec4899' },
          { label: 'Location', color: '#a855f7' },
          { label: 'Organization', color: '#06b6d4' },
          { label: 'Achievement', color: '#eab308' }
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-zinc-300">{item.label}</span>
          </div>
        ))}
      </div>

    </div>
  )
}
