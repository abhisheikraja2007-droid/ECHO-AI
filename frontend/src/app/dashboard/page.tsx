import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { PlusCircle, FileText, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAdminSupabase } from '@/lib/supabase/admin'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Ensure user is logged in
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch archives for this user using admin client to bypass RLS recursion
  const adminSupabase = getAdminSupabase()
  const { data: archives, error } = await adminSupabase
    .from('archives')
    .select('*')
    .eq('owner_id', user.id) // Manually filter by owner since RLS is bypassed
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Your Archives</h1>
          <p className="text-zinc-400">Manage your digital legacies and preserved knowledge.</p>
        </div>
        <Link href="/dashboard/archives/new" className={cn(buttonVariants({ variant: "default" }), "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] transition-all")}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create New Archive
        </Link>
      </div>

      {(!archives || archives.length === 0) ? (
        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm text-center py-16">
          <CardContent className="space-y-4 flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center">
              <FileText className="h-6 w-6 text-zinc-400" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-medium text-white">No archives found</h3>
              <p className="text-zinc-400">You haven't created any digital legacies yet.</p>
            </div>
            <Link href="/dashboard/archives/new" className={cn(buttonVariants({ variant: "default" }), "mt-4 bg-white text-black hover:bg-zinc-200")}>
              Create Your First Archive
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {archives.map((archive: any) => (
            <Card key={archive.id} className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/50 transition-colors flex flex-col group">
              <CardHeader>
                <CardTitle className="text-xl text-white group-hover:text-indigo-400 transition-colors">
                  {archive.name}
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Preserving: {archive.person_preserved}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-zinc-500 line-clamp-3">
                  {archive.description || 'No description provided.'}
                </p>
                <div className="mt-4 text-xs text-zinc-600">
                  Created {new Date(archive.created_at).toLocaleDateString()}
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/dashboard/archives/${archive.id}`} className={cn(buttonVariants({ variant: "outline" }), "w-full border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 group-hover:border-indigo-500/50")}>
                  Open Archive <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
