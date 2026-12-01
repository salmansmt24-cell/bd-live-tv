'use client';

import { useMemo, useState } from "react";
import { Search, Tv, Radio, Play, Menu, ShieldCheck, Globe2, Settings2 } from "lucide-react";
import { channels } from "@/data/channels";
import type { Channel } from "@/data/channels";

const categories = ["All", "News", "Sports", "Entertainment", "National", "International"];

function Player({ channel }: { channel: Channel }) {
  const configured = Boolean(channel.sourceUrl);
  return <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
    {configured && channel.sourceType === "youtube" ? (
      <iframe className="h-full w-full" src={channel.sourceUrl} title={channel.name} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
    ) : configured && channel.sourceType === "hls" ? (
      <video className="h-full w-full" controls playsInline src={channel.sourceUrl} />
    ) : (
      <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#173047,transparent_65%),#050912] p-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-300/30 bg-teal-300/10 text-teal-300"><Tv size={32}/></div>
        <p className="text-lg font-semibold">{channel.name}</p>
        <p className="mt-2 max-w-md text-sm text-slate-400">This channel is listed, but an authorized live source has not been configured yet.</p>
        <span className="mt-4 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs text-amber-200">Source not configured</span>
      </div>
    )}
    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-red-500"/> LIVE DIRECTORY</div>
  </div>;
}

export default function Home() {
  const [active, setActive] = useState<Channel>(channels[0]);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const filtered = useMemo(() => channels.filter(c => (category === "All" || c.category === category) && (c.name.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase()))), [category, query]);
  return <main className="min-h-screen">
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080d18]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <a href="#" className="flex items-center gap-3"><div className="rounded-xl bg-teal-400 p-2 text-slate-950"><Tv size={22}/></div><div><div className="text-lg font-black tracking-tight">BD <span className="text-teal-300">LIVE TV</span></div><div className="text-[10px] tracking-[.24em] text-slate-500">WATCH. DISCOVER. ENJOY.</div></div></a>
        <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex"><a className="text-teal-300" href="#">Home</a><a href="#channels" className="hover:text-white">Channels</a><a href="#about" className="hover:text-white">About</a><a href="/admin" className="hover:text-white">Admin</a></nav>
        <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg border border-white/10 p-2 md:hidden" aria-label="Toggle menu"><Menu size={20}/></button>
      </div>
      {mobileMenu && <div className="border-t border-white/10 px-5 py-3 text-sm md:hidden"><a href="#channels" className="block py-2">Channels</a><a href="/admin" className="block py-2">Admin</a></div>}
    </header>

    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:py-20">
      <div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/5 px-3 py-1.5 text-xs text-teal-200"><Radio size={14}/> YOUR LIVE TV DIRECTORY</div>
        <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Your screen.<br/><span className="text-teal-300">Your channels.</span></h1>
        <p className="mt-5 max-w-xl leading-7 text-slate-400">Discover television channels in one place. Watch through official embeds and authorized live streams from broadcasters.</p>
        <a href="#channels" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-300 px-5 py-3 font-bold text-slate-950 transition hover:bg-teal-200"><Play size={17} fill="currentColor"/> Explore channels</a>
        <div className="mt-10 flex flex-wrap gap-5 text-xs text-slate-500"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-teal-300"/> Authorized sources</span><span className="flex items-center gap-2"><Globe2 size={15} className="text-teal-300"/> Web & mobile ready</span></div>
      </div>
      <div className="rounded-3xl border border-white/10 bg-white/[.03] p-3 shadow-2xl shadow-black/30"><Player channel={active}/><div className="flex items-center justify-between gap-3 p-3"><div><p className="font-semibold">{active.name}</p><p className="mt-1 text-xs text-slate-500">{active.category} · {active.language}</p></div><span className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400">Preview</span></div></div>
    </section>

    <section id="channels" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.22em] text-teal-300">Browse television</p><h2 className="mt-2 text-3xl font-bold">Explore channels</h2><p className="mt-2 text-sm text-slate-500">Choose a channel to preview its configured player.</p></div>
        <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 sm:w-72"><Search size={17} className="text-slate-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search channels..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"/></label>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${category===c?"bg-teal-300 text-slate-950":"border border-white/10 bg-white/[.03] text-slate-400 hover:text-white"}`}>{c}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(channel=><button key={channel.id} onClick={()=>{setActive(channel);window.scrollTo({top:0,behavior:"smooth"});}} className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition ${active.id===channel.id?"border-teal-300/50 bg-teal-300/[.07]":"border-white/10 bg-white/[.025] hover:border-white/20 hover:bg-white/[.05]"}`}><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 text-xs font-black tracking-wide text-teal-200">{channel.logoText}</div><div className="min-w-0 flex-1"><div className="truncate font-semibold">{channel.name}</div><div className="mt-1 text-xs text-slate-500">{channel.category} · {channel.language}</div><div className="mt-2 text-[10px] text-amber-300/80">{channel.sourceUrl?"Source configured":"Awaiting authorized source"}</div></div><Play size={17} className="text-slate-600 transition group-hover:text-teal-300"/></button>)}</div>
      {filtered.length===0 && <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-slate-500">No channels match your search.</p>}
    </section>
    <footer id="about" className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6"><span>© {new Date().getFullYear()} BD Live TV</span><span>Only official embeds and authorized streams are supported.</span><a href="/admin" className="flex items-center gap-2 hover:text-teal-300"><Settings2 size={14}/> Source management</a></div></footer>
  </main>;
}
