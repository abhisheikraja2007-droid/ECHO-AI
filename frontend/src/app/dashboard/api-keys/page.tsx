import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ApiKeysClient from './ApiKeysClient'

export const metadata = {
  title: 'API Keys | Project Echo',
}

export default async function ApiKeysPage() {
  const supabase = await createClient()

  // Ensure user is logged in
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Developer API Keys</h1>
        <p className="text-zinc-400">
          Manage your API keys to programmatically access your digital legacy archives, 
          integrate with external applications, or utilize your own OpenAI credentials.
        </p>
      </div>

      <ApiKeysClient />
    </div>
  )
}
