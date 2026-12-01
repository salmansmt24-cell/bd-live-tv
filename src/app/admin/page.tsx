import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
export default function AdminPage() {
  return <main className="min-h-screen bg-[#080d18] px-4 py-12 text-slate-100"><div className="mx-auto max-w-2xl">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-teal-300"><ArrowLeft size={16}/> Back to website</Link>
    <div className="rounded-3xl border border-white/10 bg-white/[.03] p-7 sm:p-10"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-300/10 text-teal-300"><ShieldCheck/></div>
    <p className="text-xs font-bold uppercase tracking-[.2em] text-teal-300">Administration</p><h1 className="mt-2 text-3xl font-bold">Source management</h1>
    <p className="mt-4 leading-7 text-slate-400">This starter includes the admin entry point. Before enabling channel edits, connect authentication and a database. Do not expose source-management actions publicly.</p>
    <div className="mt-7 rounded-xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm leading-6 text-amber-100">Security note: Admin authentication and Neon database integration are not configured yet. This page is intentionally informational and does not accept credentials.</div>
    </div></div></main>;
}
