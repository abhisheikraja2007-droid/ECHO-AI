'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createArchive } from './actions'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

export default function NewArchivePage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [visibility, setVisibility] = useState('Private')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const name = formData.get('name') as string
    const person_preserved = formData.get('person_preserved') as string
    const relationship_to_owner = formData.get('relationship_to_owner') as string
    const birth_year = formData.get('birth_year') ? parseInt(formData.get('birth_year') as string, 10) : null
    const death_year = formData.get('death_year') ? parseInt(formData.get('death_year') as string, 10) : null
    const biography_summary = formData.get('biography_summary') as string
    const cultural_background = formData.get('cultural_background') as string
    const languages_spoken = (formData.get('languages_spoken') as string)
      ?.split(',').map((s) => s.trim()).filter(Boolean) || []

    startTransition(async () => {
      try {
        const archiveId = await createArchive({
          name,
          person_preserved,
          relationship_to_owner,
          birth_year,
          death_year,
          biography_summary,
          cultural_background,
          languages_spoken,
          visibility,
        })

        router.push(`/dashboard/archives/${archiveId}`)
        router.refresh()
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.')
      }
    })
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Create New Legacy Archive</h1>
        <p className="text-zinc-400">Establish a secure digital vault to preserve a lifetime of memories, knowledge, and history.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
          <CardHeader>
            <CardTitle>Archive Details</CardTitle>
            <CardDescription className="text-zinc-400">
              Provide context about the person and contents being preserved.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">

            {error && (
              <div className="rounded-md bg-red-900/30 border border-red-800 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Archive Title <span className="text-red-500">*</span></Label>
              <Input id="name" name="name" required placeholder="e.g. Grandma's Letters & Recipes" className="border-zinc-700 bg-zinc-950" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="person_preserved">Person Being Preserved <span className="text-red-500">*</span></Label>
                <Input id="person_preserved" name="person_preserved" required placeholder="e.g. Eleanor Smith" className="border-zinc-700 bg-zinc-950" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="relationship_to_owner">Relationship to You <span className="text-red-500">*</span></Label>
                <Input id="relationship_to_owner" name="relationship_to_owner" required placeholder="e.g. Grandmother" className="border-zinc-700 bg-zinc-950" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="birth_year">Birth Year</Label>
                <Input id="birth_year" name="birth_year" type="number" min="1000" max={new Date().getFullYear()} placeholder="YYYY" className="border-zinc-700 bg-zinc-950" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="death_year">Death Year (if applicable)</Label>
                <Input id="death_year" name="death_year" type="number" min="1000" max={new Date().getFullYear()} placeholder="YYYY" className="border-zinc-700 bg-zinc-950" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="biography_summary">Biography Summary</Label>
              <Textarea id="biography_summary" name="biography_summary" rows={4} placeholder="A brief summary of their life and legacy..." className="border-zinc-700 bg-zinc-950" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cultural_background">Cultural Background</Label>
                <Input id="cultural_background" name="cultural_background" placeholder="e.g. Italian-American" className="border-zinc-700 bg-zinc-950" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="languages_spoken">Languages Spoken (comma separated)</Label>
                <Input id="languages_spoken" name="languages_spoken" placeholder="e.g. English, Italian" className="border-zinc-700 bg-zinc-950" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Archive Visibility</Label>
              <Select value={visibility} onValueChange={(val) => setVisibility(val || 'Private')}>
                <SelectTrigger className="border-zinc-700 bg-zinc-950 w-full sm:w-[200px]">
                  <SelectValue placeholder="Select visibility" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                  <SelectItem value="Private">Private</SelectItem>
                  <SelectItem value="Shared">Shared (Family/Friends)</SelectItem>
                  <SelectItem value="Public">Public (Research)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-zinc-500 mt-1">This sets the default access level for new items.</p>
            </div>

          </CardContent>
          <CardFooter className="flex justify-end border-t border-zinc-800 pt-6">
            <Button type="submit" disabled={isPending} className="bg-white text-zinc-900 hover:bg-zinc-200">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : 'Initialize Archive'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
