import { login, signup } from './actions'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedSearchParams = await searchParams;
  const error = resolvedSearchParams?.error as string | undefined;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-800/20 via-[#050505] to-[#050505] p-4 relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none" />

      <Card className="w-full max-w-md border border-white/5 bg-black/40 backdrop-blur-2xl shadow-2xl text-zinc-100 z-10 rounded-2xl overflow-hidden">
        <form>
          <CardHeader className="space-y-2 pb-6 pt-8 text-center">
            <div className="mx-auto bg-white/10 p-3 rounded-full w-fit mb-2 ring-1 ring-white/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-200"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-white">Project Echo</CardTitle>
            <CardDescription className="text-zinc-400 text-sm">
              Sign in to your secure digital legacy archive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-8">
            {error && (
              <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200 border border-red-500/20 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {error}
              </div>
            )}
            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-zinc-400 text-xs uppercase tracking-wider group-focus-within:text-indigo-400 transition-colors">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="h-12 border-zinc-800 bg-zinc-950/50 text-white placeholder:text-zinc-600 focus-visible:ring-indigo-500/50 focus-visible:border-indigo-500 transition-all rounded-xl"
              />
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-zinc-400 text-xs uppercase tracking-wider group-focus-within:text-indigo-400 transition-colors">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="h-12 border-zinc-800 bg-zinc-950/50 text-white placeholder:text-zinc-600 focus-visible:ring-indigo-500/50 focus-visible:border-indigo-500 transition-all rounded-xl"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3 px-8 pb-8 pt-4">
            <Button type="submit" formAction={login} className="w-full h-11 bg-white text-black hover:bg-zinc-200 hover:scale-[1.02] transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] rounded-xl font-medium text-sm">
              Sign In
            </Button>
            <Button type="submit" formAction={signup} variant="outline" className="w-full h-11 border-zinc-800 text-zinc-300 bg-transparent hover:bg-zinc-800/50 hover:text-white hover:scale-[1.02] transition-all duration-200 rounded-xl font-medium text-sm">
              Create Account
            </Button>

            <div className="relative my-4 flex items-center w-full opacity-50 py-2">
              <div className="flex-grow border-t border-zinc-800"></div>
              <span className="mx-3 text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Or</span>
              <div className="flex-grow border-t border-zinc-800"></div>
            </div>

            <Button type="button" variant="outline" className="w-full h-11 border-zinc-800 text-zinc-400 bg-zinc-950/30 hover:bg-zinc-800/50 hover:text-white transition-all duration-200 rounded-xl font-medium text-sm">
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
              Continue with Google
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
