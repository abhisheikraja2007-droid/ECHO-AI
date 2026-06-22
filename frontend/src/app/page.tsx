import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-50 font-sans">
      <header className="flex h-16 items-center px-6 border-b border-zinc-800">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center">
            <div className="h-2 w-2 rounded-full bg-black"></div>
          </div>
          Project Echo
        </div>
        <nav className="ml-auto flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link href="/login" className={cn(buttonVariants({ variant: "default" }), "bg-white text-black hover:bg-zinc-200")}>
            Get Started
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm font-medium text-zinc-300 mb-8 backdrop-blur-sm">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2"></span>
          Echo Eternity is currently in Alpha
        </div>
        
        <h1 className="max-w-4xl text-5xl font-extrabold tracking-tight sm:text-7xl mb-6 bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
          Preserve your legacy.<br />
          For eternity.
        </h1>
        
        <p className="max-w-2xl text-lg text-zinc-400 mb-10 leading-relaxed">
          A secure, AI-powered digital sanctuary for your life's work, memories, and wisdom. 
          Curate your knowledge, and allow future generations to converse with your legacy.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "bg-white text-black hover:bg-zinc-200 h-12 px-8 text-base")}>
            Begin Your Archive
          </Link>
          <Link href="#features" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-zinc-800 text-white hover:bg-zinc-900 hover:text-white h-12 px-8 text-base")}>
            Learn More
          </Link>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-zinc-500 border-t border-zinc-900">
        <div className="flex justify-center gap-6 mb-2">
          <Link href="/privacy" className="hover:underline hover:text-zinc-300 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/ethics" className="hover:underline hover:text-zinc-300 transition-colors">
            Ethical AI Charter
          </Link>
        </div>
        <p>© {new Date().getFullYear()} Project Echo. All rights reserved.</p>
      </footer>
    </div>
  )
}
