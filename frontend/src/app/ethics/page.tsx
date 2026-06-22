import Link from 'next/link'
import { ArrowLeft, Sparkles, AlertTriangle, Eye, ShieldCheck } from 'lucide-react'

export default function EthicalAIPolicyPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col">
      <header className="flex h-16 items-center px-6 border-b border-zinc-800 shrink-0">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center">
            <div className="h-2 w-2 rounded-full bg-black"></div>
          </div>
          Project Echo
        </Link>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <div className="space-y-4">
          <Link href="/" className="flex items-center text-sm text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
            Ethical AI Charter & Guidelines
          </h1>
          <p className="text-zinc-400 text-lg">
            Guiding the representation of human lives, memories, and consciousness with respect, transparency, and dignity.
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
            <h3 className="font-bold text-lg">Representational Truth</h3>
            <p className="text-sm text-zinc-400">AI should never synthesize memories, opinions, or facts that are not documented in the original archive source.</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <AlertTriangle className="w-8 h-8 text-yellow-500" />
            <h3 className="font-bold text-lg">Anti-Impersonation</h3>
            <p className="text-sm text-zinc-400">We prohibit real-time vocal or visual impersonation of the deceased to prevent psychological harm.</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <Eye className="w-8 h-8 text-blue-500" />
            <h3 className="font-bold text-lg">Transparency</h3>
            <p className="text-sm text-zinc-400">All interactions clearly demarcate AI responses from original audio clips and transcripts.</p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-8 bg-zinc-900/50 border border-zinc-800/80 p-8 rounded-2xl">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" /> 1. Human Dignity & Digital Afterlife
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              We believe a digital legacy is an archive, not an active agent. Project Echo represents a person's recorded knowledge and wisdom. The AI interface acts as an assistant to retrieve information and context, not as a replacement or continuation of the deceased's active consciousness.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" /> 2. Factuality & Hallucination Mitigation
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Our Hybrid Search and RAG system (combining Neo4j Knowledge Graphs and vector chunks) is configured with a zero-temperature model setting. If a question cannot be answered using the facts and documents present in the archive, the AI must explicitly state: <em>"This information is not preserved in the archive."</em>
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" /> 3. Consent Revocability
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Just as the archivist has the right to establish terms of access, descendants have the right to request the termination of AI features. If a descendant objects to AI synthesis of their ancestor's records, the interactive chat functions can be permanently disabled, reverting the workspace to a read-only document archive.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" /> 4. Respecting Cultural & Religious Contexts
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Certain cultures and religions have specific rules regarding images, voice recordings, and names of the deceased. Project Echo allows total customization of the UI (such as disabling image rendering or hiding audio playback components) to remain compliant with cultural traditions.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-zinc-500 border-t border-zinc-900 shrink-0">
        <p>© {new Date().getFullYear()} Project Echo. All rights reserved.</p>
      </footer>
    </div>
  )
}
