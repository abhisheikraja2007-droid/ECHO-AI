'use client'

import { useState } from 'react'
import { approveItem, rejectItem } from './actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, X, Server } from 'lucide-react'

export default function ReviewQueueClient({ 
  archiveId, 
  initialEntities, 
  initialRelationships 
}: { 
  archiveId: string
  initialEntities: any[]
  initialRelationships: any[]
}) {
  const [entities, setEntities] = useState(initialEntities)
  const [relationships, setRelationships] = useState(initialRelationships)
  const [loading, setLoading] = useState<string | null>(null)

  const handleAction = async (id: string, type: 'entity' | 'relationship', action: 'approve' | 'reject') => {
    setLoading(id)
    try {
      if (action === 'approve') {
        await approveItem(archiveId, id, type)
      } else {
        await rejectItem(archiveId, id, type)
      }

      if (type === 'entity') {
        setEntities(entities.filter(e => e.id !== id))
      } else {
        setRelationships(relationships.filter(r => r.id !== id))
      }
    } catch (error) {
      console.error(error)
      alert("Failed to sync to graph. Make sure the FastAPI worker is running.")
    } finally {
      setLoading(null)
    }
  }

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
    if (score >= 0.7) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
    return "bg-red-500/10 text-red-500 border-red-500/20"
  }

  return (
    <div className="space-y-8">
      
      {/* Entities Queue */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Pending Entities ({entities.length})</span>
            <Badge variant="outline" className="bg-zinc-800 text-zinc-400 border-zinc-700">Nodes</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {entities.length === 0 ? (
            <div className="text-center py-6 text-zinc-500 text-sm">No pending entities.</div>
          ) : (
            entities.map(entity => (
              <div key={entity.id} className="p-4 border border-zinc-800 rounded-lg flex items-center justify-between bg-zinc-950/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg text-white">{entity.name}</span>
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                      {entity.entity_type}
                    </Badge>
                    <Badge variant="outline" className={getConfidenceColor(entity.confidence)}>
                      {(entity.confidence * 100).toFixed(0)}% Conf
                    </Badge>
                  </div>
                  <div className="text-sm text-zinc-400 font-mono">
                    {JSON.stringify(entity.properties)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-red-400 hover:text-red-300 hover:bg-red-950/50"
                    disabled={loading === entity.id}
                    onClick={() => handleAction(entity.id, 'entity', 'reject')}
                  >
                    <X className="w-4 h-4 mr-1" /> Reject
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-emerald-400 border-emerald-900/50 hover:bg-emerald-950/50 hover:text-emerald-300"
                    disabled={loading === entity.id}
                    onClick={() => handleAction(entity.id, 'entity', 'approve')}
                  >
                    <Server className="w-4 h-4 mr-1" /> Sync to Graph
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Relationships Queue */}
      <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Pending Relationships ({relationships.length})</span>
            <Badge variant="outline" className="bg-zinc-800 text-zinc-400 border-zinc-700">Edges</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {relationships.length === 0 ? (
            <div className="text-center py-6 text-zinc-500 text-sm">No pending relationships.</div>
          ) : (
            relationships.map(rel => (
              <div key={rel.id} className="p-4 border border-zinc-800 rounded-lg flex items-center justify-between bg-zinc-950/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <span className="font-semibold text-white">{rel.source_entity_name}</span>
                    <span className="text-zinc-500 text-sm font-mono">-[{rel.relation_type}]-{'>'}</span>
                    <span className="font-semibold text-white">{rel.target_entity_name}</span>
                    <Badge variant="outline" className={getConfidenceColor(rel.confidence)}>
                      {(rel.confidence * 100).toFixed(0)}% Conf
                    </Badge>
                  </div>
                  <div className="text-sm text-zinc-400 font-mono">
                    {JSON.stringify(rel.properties)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-red-400 hover:text-red-300 hover:bg-red-950/50"
                    disabled={loading === rel.id}
                    onClick={() => handleAction(rel.id, 'relationship', 'reject')}
                  >
                    <X className="w-4 h-4 mr-1" /> Reject
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-emerald-400 border-emerald-900/50 hover:bg-emerald-950/50 hover:text-emerald-300"
                    disabled={loading === rel.id}
                    onClick={() => handleAction(rel.id, 'relationship', 'approve')}
                  >
                    <Server className="w-4 h-4 mr-1" /> Sync to Graph
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      
    </div>
  )
}
