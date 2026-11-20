'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Key, Copy, Check, Plus, Trash2, Eye, EyeOff, AlertTriangle } from 'lucide-react'

// Mock Data for demonstration purposes
const INITIAL_KEYS = [
  {
    id: 'key_1',
    name: 'Personal Research App',
    keyPrefix: 'echo_sk_...a9f2',
    createdAt: '2025-10-14T10:00:00Z',
    lastUsed: '2026-06-20T14:30:00Z',
  },
  {
    id: 'key_2',
    name: 'Family Timeline Visualizer',
    keyPrefix: 'echo_sk_...b7c4',
    createdAt: '2026-02-05T08:15:00Z',
    lastUsed: 'Never',
  }
]

export default function ApiKeysClient() {
  const [keys, setKeys] = useState(INITIAL_KEYS)
  const [isCreating, setIsCreating] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleCreateKey = () => {
    if (!newKeyName.trim()) return
    
    // Simulate API key generation
    const randomSuffix = Math.random().toString(36).substring(2, 10)
    const newKey = `echo_sk_live_${randomSuffix}x9yz8${Math.random().toString(36).substring(2, 6)}`
    
    setNewlyGeneratedKey(newKey)
    setKeys([
      ...keys,
      {
        id: `key_${Date.now()}`,
        name: newKeyName,
        keyPrefix: `echo_sk_...${randomSuffix.substring(0, 4)}`,
        createdAt: new Date().toISOString(),
        lastUsed: 'Never',
      }
    ])
    setNewKeyName('')
    setIsCreating(false)
  }

  const handleDeleteKey = (id: string) => {
    // In a real app, this would call the backend to revoke the key
    setKeys(keys.filter(k => k.id !== id))
  }

  return (
    <div className="space-y-8">
      {newlyGeneratedKey && (
        <Card className="border-emerald-500/50 bg-emerald-500/10">
          <CardHeader>
            <CardTitle className="text-emerald-400 flex items-center gap-2">
              <Check className="h-5 w-5" />
              New API Key Generated
            </CardTitle>
            <CardDescription className="text-emerald-200/70">
              Please copy this key and store it somewhere safe. For security reasons, you will not be able to view it again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 bg-black/40 p-3 rounded-md border border-emerald-500/20">
              <code className="text-emerald-300 flex-1 font-mono">{newlyGeneratedKey}</code>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/20"
                onClick={() => handleCopy(newlyGeneratedKey, 'new')}
              >
                {copiedId === 'new' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
              onClick={() => setNewlyGeneratedKey(null)}
            >
              I have saved my key securely
            </Button>
          </CardFooter>
        </Card>
      )}

      <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl text-white">Active Keys</CardTitle>
            <CardDescription className="text-zinc-400">
              Do not share your API keys in publicly accessible areas such as GitHub, client-side code, and so forth.
            </CardDescription>
          </div>
          <Button 
            className="bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] transition-all"
            onClick={() => setIsCreating(!isCreating)}
            disabled={isCreating || newlyGeneratedKey !== null}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create new secret key
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {isCreating && (
            <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
              <div>
                <label className="text-sm font-medium text-zinc-300">Name</label>
                <Input 
                  placeholder="e.g., Mobile App Integration" 
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="bg-zinc-900 border-zinc-700 text-white mt-1"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setIsCreating(false)} className="text-zinc-400">Cancel</Button>
                <Button 
                  onClick={handleCreateKey} 
                  disabled={!newKeyName.trim()}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Create Key
                </Button>
              </div>
            </div>
          )}

          <div className="rounded-md border border-zinc-800 overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-900/80 text-zinc-400 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Secret Key</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Last Used</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 bg-zinc-950/30">
                {keys.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                      You do not have any API keys yet.
                    </td>
                  </tr>
                ) : (
                  keys.map(key => (
                    <tr key={key.id} className="hover:bg-zinc-900/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-zinc-200">{key.name}</td>
                      <td className="px-4 py-3 font-mono text-zinc-400 flex items-center gap-2">
                        {key.keyPrefix}
                      </td>
                      <td className="px-4 py-3 text-zinc-500">{new Date(key.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-zinc-500">{key.lastUsed === 'Never' ? 'Never' : new Date(key.lastUsed).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                          onClick={() => handleDeleteKey(key.id)}
                          title="Revoke Key"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Bring Your Own Key (BYOK)
          </CardTitle>
          <CardDescription className="text-zinc-400">
            If you wish to use your own OpenAI or Anthropic API keys for processing archives, you can configure them here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div>
              <label className="text-sm font-medium text-zinc-300">OpenAI API Key</label>
              <div className="flex gap-2 mt-1">
                <Input 
                  type="password" 
                  placeholder="sk-..." 
                  className="bg-zinc-950 border-zinc-800 text-white font-mono"
                  defaultValue="sk-mock-key-for-demonstration"
                />
                <Button variant="outline" className="border-zinc-700 text-white hover:bg-zinc-800">
                  Save
                </Button>
              </div>
              <p className="text-xs text-zinc-500 mt-2">
                This key is encrypted at rest using AES-256 and only decrypted during your active RAG operations.
              </p>
           </div>
        </CardContent>
      </Card>
    </div>
  )
}
