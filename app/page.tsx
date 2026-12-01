"use client";

import { useEffect, useMemo, useState } from "react";
import { channels as fallbackChannels, type Channel } from "../data/channels";

const categories = ["All", "News", "Entertainment", "Sports", "Public"] as const;

export default function HomePage() {
  const [channels, setChannels] = useState<Channel[]>(fallbackChannels);
  const [active, setActive] = useState<Channel>(fallbackChannels[0]);
  useEffect(() => {
    fetch("/api/channels", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Channel API unavailable")))
      .then((data: Channel[]) => {
        if (Array.isArray(data) && data.length) {
          setChannels(data);
          setActive((current) => data.find((channel) => channel.id === current.id) ?? data[0]);
        }
      })
      .catch(() => undefined);
  }, []);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [search, setSearch] = useState("");
  const visible = useMemo(() => channels.filter((channel) =>
    (category === "All" || channel.category === category) &&
    (channel.name.toLowerCase().includes(search.toLowerCase()) || channel.description.toLowerCase().includes(search.toLowerCase()))
  ), [category, search]);

  return (
    <main className="min-h-screen">
      <header className="border-b border-white/10 bg-[#0b1728]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="text-2xl font-black tracking-tight">BD <span className="text-emerald-400">LIVE</span> TV</a>
          <nav className="hidden gap-6 text-sm text-slate-300 sm:flex"><a href="#channels" className="hover:text-white">Channels</a><a href="#about" className="hover:text-white">About</a></nav>
          <span className="rounded-full border border-emerald-400/30 px-3 py-1 text-xs text-emerald-300">BETA</span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-10 pt-12">
        <div className="mb-8 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-emerald-400">Bangladesh television online</p>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">Your favourite TV, <span className="text-emerald-400">in one place.</span></h1>
          <p className="mt-4 text-slate-400">Browse channels and watch through their official, authorized live sources.</p>
        </div>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#101e30] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div><p className="font-bold">{active.name}</p><p className="text-xs text-slate-400">{active.category} · {active.description}</p></div>
            <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-300">Source pending</span>
          </div>
          {active.embedUrl ? (
            <div className="aspect-video w-full bg-black">
              <iframe
                key={active.embedUrl}
                src={active.embedUrl}
                title={active.name + " official live stream"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <div className="flex min-h-[250px] flex-col items-center justify-center bg-black/50 px-6 py-12 text-center sm:min-h-[390px]">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 text-3xl text-emerald-300">▶</div>
              <h2 className="text-xl font-bold">Official stream link required</h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">This channel will play here when its broadcaster provides an embeddable live stream or authorizes an HLS URL. We do not proxy or rebroadcast third-party streams.</p>
              {active.sourceUrl && <a href={active.sourceUrl} target="_blank" rel="noreferrer" className="mt-5 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300">Visit official source ↗</a>}
            </div>
          )}
        </section>
      </section>

      <section id="channels" className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-400">Explore</p><h2 className="mt-2 text-3xl font-extrabold">TV Channels</h2></div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search channels..." aria-label="Search channels" className="w-full rounded-xl border border-white/10 bg-[#101e30] px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-400 sm:max-w-xs" />
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-sm transition ${category === item ? "bg-emerald-400 font-bold text-slate-950" : "border border-white/10 bg-[#101e30] text-slate-300 hover:border-emerald-400/50"}`}>{item}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((channel) => <button key={channel.id} onClick={() => { setActive(channel); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:border-emerald-400/50 ${active.id === channel.id ? "border-emerald-400/60 bg-emerald-400/10" : "border-white/10 bg-[#101e30]"}`}>
            <div className="mb-5 flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-lg font-black text-emerald-300">{channel.name.slice(0,1)}</span><span className="rounded-full bg-amber-400/10 px-2 py-1 text-[10px] text-amber-300">Coming soon</span></div>
            <h3 className="font-bold">{channel.name}</h3><p className="mt-1 text-xs text-slate-400">{channel.description}</p>
          </button>)}
        </div>
        {visible.length === 0 && <p className="rounded-xl border border-white/10 p-8 text-center text-slate-400">No channels match your search.</p>}
      </section>

      <footer id="about" className="border-t border-white/10 bg-[#0b1728] px-5 py-8 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-300">BD Live TV</p><p className="mt-2">A channel directory for official and authorized streams only.</p><p className="mt-2">© {new Date().getFullYear()} BD Live TV</p>
      </footer>
    </main>
  );
}
