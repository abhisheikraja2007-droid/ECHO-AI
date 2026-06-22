import Link from 'next/link'
import { ArrowLeft, Shield, Lock, FileText, CheckCircle } from 'lucide-react'

export default function PrivacyPolicyPage() {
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
            Privacy Policy & Data Sovereignity
          </h1>
          <p className="text-zinc-400 text-lg">
            Effective Date: June 22, 2026. Your memories and identity belong strictly to you and your designated descendants.
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <Shield className="w-8 h-8 text-emerald-500" />
            <h3 className="font-bold text-lg">Granular Consent</h3>
            <p className="text-sm text-zinc-400">We require explicit opt-in for all operations, including AI transcription, summarization, and RAG retrieval.</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <Lock className="w-8 h-8 text-blue-500" />
            <h3 className="font-bold text-lg">Zero-Knowledge Storage</h3>
            <p className="text-sm text-zinc-400">All uploaded media assets are encrypted at rest with industry-standard AES-256 protocols.</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
            <FileText className="w-8 h-8 text-purple-500" />
            <h3 className="font-bold text-lg">Right to Destruct</h3>
            <p className="text-sm text-zinc-400">At any moment, you can request a soft or permanent deletion of your entire archive, or export all data.</p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-8 bg-zinc-900/50 border border-zinc-800/80 p-8 rounded-2xl">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> 1. Data Classification Tiers
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Project Echo enables you to categorize every file asset into one of four distinct privacy tiers:
            </p>
            <ul className="list-disc pl-6 text-zinc-400 text-sm space-y-2">
              <li><strong>Public:</strong> Accessible to anyone who has access to the public legacy directory.</li>
              <li><strong>Family Private:</strong> Restricted strictly to confirmed family members invited via email.</li>
              <li><strong>Restricted:</strong> Requires secondary password confirmation or owner approval.</li>
              <li><strong>Research Approved:</strong> Shared in an anonymized, aggregated format with academic partners.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> 2. Sensitive Content Safeguards
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Users can flag files containing sensitive information (Medical, Financial, Personal Identity, Family Conflict, Cultural Secrets). Flagged content is excluded from automated AI summarization, cannot be exported by standard members, and requires explicit owner-level authorization to read.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> 3. Emergency Trustee & Multi-Gen Access
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              If an account remains inactive for longer than the nominated retention period, designated Trustees will receive a secure transfer key to claim and preserve the legacy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> 4. Data Deletion Workflows
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              We support two types of deletion:
            </p>
            <ul className="list-disc pl-6 text-zinc-400 text-sm space-y-2">
              <li><strong>Soft Deletion:</strong> Instantly hides all data and halts processing. Data can be fully restored within 30 days.</li>
              <li><strong>Permanent Deletion:</strong> Physically wipes files from S3/Supabase storage, removes nodes and relationships from Neo4j, and cleanses the database records. This cannot be recovered.</li>
            </ul>
          </section>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-zinc-500 border-t border-zinc-900 shrink-0">
        <p>© {new Date().getFullYear()} Project Echo. All rights reserved.</p>
      </footer>
    </div>
  )
}
