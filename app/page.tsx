"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import {
  ArrowUpRight, CheckCircle2, ChevronRight, ExternalLink, Film, Globe2,
  Menu, MonitorPlay, Play, Radio, Search, ShieldCheck, Signal, Tv, X,
} from "lucide-react";
import { channels as fallbackChannels, type Channel } from "../data/channels";

const categories = ["All", "News", "Entertainment", "Sports", "Public"] as const;
type Category = (typeof categories)[number];

function usableEmbed(url?: string | null) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return [
      "youtube.com", "www.youtube.com", "youtube-nocookie.com",
      "www.youtube-nocookie.com", "player.vimeo.com",
    ].includes(parsed.hostname);
  } catch {
    return false;
  }
}

function ChannelMark({ name, active = false }: { name: string; active?: boolean }) {
  const initials = name.trim().split(/\\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
  return (
    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border text-sm font-black tracking-wide ${active ? "border-cyan-300/40 bg-cyan-300/15 text-cyan-200" : "border-white/10 bg-white/[.06] text-slate-300"}`}>
      {initials || "TV"}
    </span>
  );
}

function Player({ channel }: { channel: Channel }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Choose a channel to begin");
  const [retry, setRetry] = useState(0);
  const embed = usableEmbed(channel.embedUrl);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || embed || !channel.streamUrl) {
      setStatus(embed ? "Official embedded player" : "No direct player configured");
      return;
    }

    let disposed = false;
    let hls: Hls | null = null;
    let networkRetries = 0;
    let mediaRetries = 0;
    setStatus("Connecting to authorized stream…");

    let parsed: URL;
    try {
      parsed = new URL(channel.streamUrl);
    } catch {
      setStatus("The configured stream URL is invalid.");
      return;
    }
    if (parsed.protocol !== "https:") {
      setStatus("This stream uses HTTP. A secure HTTPS stream is required on this website.");
      return;
    }

    const onNativeReady = () => {
      if (disposed) return;
      setStatus("Stream connected · press play if needed");
      video.play().catch(() => undefined);
    };
    const onNativeError = () => {
      if (!disposed) setStatus("Playback failed. The source may be offline or may block browser playback.");
    };

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = channel.streamUrl;
      video.addEventListener("loadedmetadata", onNativeReady);
      video.addEventListener("error", onNativeError);
      video.load();
    } else if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 30,
        maxBufferLength: 30,
        manifestLoadingMaxRetry: 3,
        levelLoadingMaxRetry: 3,
        fragLoadingMaxRetry: 3,
      });
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (disposed) return;
        setStatus("Stream connected · press play if needed");
        video.play().catch(() => undefined);
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (disposed || !data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRetries < 2) {
          networkRetries += 1;
          setStatus(`Connection interrupted · retrying (${networkRetries}/2)…`);
          hls?.startLoad();
          return;
        }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRetries < 1) {
          mediaRetries += 1;
          setStatus("Recovering media playback…");
          hls?.recoverMediaError();
          return;
        }
        setStatus("Playback failed. The source may be offline, restricted, or CORS-blocked.");
        hls?.destroy();
        hls = null;
      });
    } else {
      setStatus("This browser does not support HLS playback.");
    }

    return () => {
      disposed = true;
      hls?.destroy();
      video.removeEventListener("loadedmetadata", onNativeReady);
      video.removeEventListener("error", onNativeError);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [channel.id, channel.streamUrl, embed, retry]);

  if (embed) {
    return (
      <div className="relative aspect-video overflow-hidden bg-black">
        <iframe
          key={channel.embedUrl}
          src={channel.embedUrl!}
          title={`${channel.name} official player`}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  if (channel.streamUrl) {
    return (
      <div className="relative aspect-video overflow-hidden bg-black">
        <video ref={videoRef} className="h-full w-full bg-black object-contain" controls playsInline muted preload="none" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
          <span className="max-w-[80%] truncate rounded-full border border-white/10 bg-black/70 px-3 py-1.5 text-[11px] text-slate-200 backdrop-blur">{status}</span>
          <button onClick={() => setRetry(value => value + 1)} className="rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,rgba(8,145,178,.18),transparent_55%),#050b16] px-6 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-3xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"><Tv size={30} /></div>
      <p className="text-lg font-bold text-white">No live player configured</p>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">This channel is in the directory, but a verified official embed or authorized HTTPS stream has not been added yet.</p>
      {channel.sourceUrl && <a href={channel.sourceUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">Open broadcaster <ExternalLink size={15} /></a>}
    </div>
  );
}

export default function HomePage() {
  const [channels, setChannels] = useState<Channel[]>(fallbackChannels);
  const [active, setActive] = useState<Channel>(fallbackChannels.find(channel => usableEmbed(channel.embedUrl) || channel.streamUrl) ?? fallbackChannels[0]);
  const [category, setCategory] = useState<Category>("All");
  const [search, setSearch] = useState("");
  const [apiStatus, setApiStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/channels", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Channel directory unavailable");
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error("Invalid channel response");
        if (cancelled) return;
        const list = result as Channel[];
        setChannels(list);
        setActive(current => list.find(channel => channel.id === current.id) ?? list.find(channel => usableEmbed(channel.embedUrl) || channel.streamUrl) ?? list[0]);
        setApiStatus("ready");
      })
      .catch(() => { if (!cancelled) setApiStatus("fallback"); });
    return () => { cancelled = true; };
  }, []);

  const visible = useMemo(() => channels.filter(channel => {
    const matchesCategory = category === "All" || channel.category === category;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || channel.name.toLowerCase().includes(term) || channel.description.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  }), [channels, category, search]);

  const playableCount = channels.filter(channel => usableEmbed(channel.embedUrl) || Boolean(channel.streamUrl)).length;

  function chooseChannel(channel: Channel) {
    setActive(channel);
    setMobileMenu(false);
    if (typeof window !== "undefined" && window.innerWidth < 900) {
      document.getElementById("watch")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_0%,rgba(8,145,178,.13),transparent_36%),radial-gradient(ellipse_at_90%_30%,rgba(13,148,136,.08),transparent_30%)]" />
      <header className="sticky top-0 z-40 border-b border-white/[.08] bg-[#060d18]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 sm:px-7 lg:px-10">
          <a href="/" className="group flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-300/20"><Tv size={21} strokeWidth={2.5} /></span>
            <span><span className="block text-[17px] font-black tracking-tight text-white">BD <span className="text-cyan-300">LIVE TV</span></span><span className="block text-[9px] font-semibold tracking-[.25em] text-slate-500">TELEVISION, CONNECTED</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-400 md:flex">
            <a href="#watch" className="transition hover:text-cyan-200">Watch</a>
            <a href="#channels" className="transition hover:text-cyan-200">Channels</a>
            <a href="#about" className="transition hover:text-cyan-200">About</a>
            <a href="/admin" className="rounded-xl border border-white/10 px-4 py-2 text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200">Admin</a>
          </nav>
          <button onClick={() => setMobileMenu(value => !value)} aria-label="Toggle navigation" className="rounded-xl border border-white/10 p-2.5 text-slate-200 md:hidden">{mobileMenu ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
        {mobileMenu && <div className="border-t border-white/10 bg-[#081321] px-5 py-3 md:hidden"><a href="#watch" onClick={() => setMobileMenu(false)} className="block py-2 text-sm text-slate-300">Watch</a><a href="#channels" onClick={() => setMobileMenu(false)} className="block py-2 text-sm text-slate-300">Channels</a><a href="/admin" className="block py-2 text-sm text-slate-300">Admin dashboard</a></div>}
      </header>

      <section className="mx-auto max-w-[1440px] px-4 pb-8 pt-10 sm:px-7 sm:pt-14 lg:px-10 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-[.82fr_1.18fr] lg:items-end">
          <div className="pb-2">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[.07] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[.16em] text-cyan-200"><Radio size={14} /> Bangladesh television hub</div>
            <h1 className="max-w-2xl text-[clamp(2.6rem,6vw,5.2rem)] font-black leading-[.98] tracking-[-.055em] text-white">All your channels.<br /><span className="bg-gradient-to-r from-cyan-200 via-teal-300 to-emerald-300 bg-clip-text text-transparent">One live space.</span></h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">Discover Bangladesh and international television in one clean directory. Watch using official broadcaster players and authorized live streams.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#channels" className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-300/10 transition hover:-translate-y-0.5 hover:bg-cyan-200">Explore channels <ChevronRight size={17} /></a>
              <a href="/admin" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[.06]">Manage sources <ArrowUpRight size={16} /></a>
            </div>
            <div className="mt-9 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-3.5"><p className="text-2xl font-black text-white tabular-nums">{channels.length}</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Channels</p></div>
              <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-3.5"><p className="text-2xl font-black text-cyan-200 tabular-nums">{playableCount}</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Players set</p></div>
              <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-3.5"><p className="flex items-center gap-1.5 text-2xl font-black text-emerald-200"><ShieldCheck size={20} /> <span className="text-base">Sources</span></p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Rights-aware</p></div>
            </div>
          </div>

          <section id="watch" className="scroll-mt-24 overflow-hidden rounded-[28px] border border-white/[.1] bg-[#0b1727]/90 p-2.5 shadow-[0_30px_100px_-35px_rgba(0,0,0,.9)] sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-3 pt-1 sm:px-3">
              <div className="flex min-w-0 items-center gap-3"><ChannelMark name={active.name} active /><div className="min-w-0"><p className="truncate text-sm font-bold text-white sm:text-base">{active.name}</p><p className="mt-0.5 text-xs text-slate-500">{active.category} · {active.description}</p></div></div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> {usableEmbed(active.embedUrl) ? "Official player" : active.streamUrl ? "HLS source" : "Directory listing"}</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10"><Player key={active.id} channel={active} /></div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 pt-3 sm:px-3">
              <div className="flex items-center gap-2 text-xs text-slate-500"><MonitorPlay size={15} className="text-cyan-300" /> Selected channel</div>
              {active.sourceUrl && <a href={active.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 transition hover:text-white">Broadcaster website <ExternalLink size={13} /></a>}
            </div>
          </section>
        </div>
        {apiStatus === "fallback" && <div role="status" className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-300/[.06] px-4 py-3 text-sm text-amber-100/90">The live channel directory could not be refreshed. Showing the built-in channel list instead.</div>}
      </section>

      <section id="channels" className="mx-auto max-w-[1440px] scroll-mt-24 px-4 pb-20 pt-8 sm:px-7 lg:px-10">
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div><div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-cyan-300"><Globe2 size={14} /> Find your favourite</div><h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Browse channels</h2><p className="mt-2 text-sm text-slate-500">Choose a channel to load its configured player.</p></div>
          <label className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#0b1727] px-4 py-3.5 transition focus-within:border-cyan-300/50 lg:max-w-sm"><Search size={18} className="shrink-0 text-slate-500" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search channels or categories…" aria-label="Search channels" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600" /><span className="text-[10px] text-slate-600">{visible.length}</span></label>
        </div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">{categories.map(item => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition ${category === item ? "bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-300/10" : "border border-white/10 bg-white/[.025] text-slate-400 hover:border-white/20 hover:text-white"}`}>{item}</button>)}</div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map(channel => {
            const hasPlayer = usableEmbed(channel.embedUrl) || Boolean(channel.streamUrl);
            const selected = active.id === channel.id;
            return <button key={channel.id} onClick={() => chooseChannel(channel)} className={`group flex min-w-0 items-center gap-3.5 rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 ${selected ? "border-cyan-300/40 bg-cyan-300/[.07] shadow-lg shadow-cyan-950/20" : "border-white/[.08] bg-[#0b1727]/75 hover:border-white/20 hover:bg-white/[.04]"}`}>
              <ChannelMark name={channel.name} active={selected} />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-white">{channel.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{channel.category}</span><span className={`mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold ${hasPlayer ? "text-emerald-300" : "text-slate-500"}`}><span className={`h-1.5 w-1.5 rounded-full ${hasPlayer ? "bg-emerald-300" : "bg-slate-600"}`} />{hasPlayer ? "Player configured" : "Official link only"}</span></span>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${selected ? "bg-cyan-300 text-slate-950" : "bg-white/[.05] text-slate-500 group-hover:bg-white/10 group-hover:text-cyan-200"}`}><Play size={13} fill={selected ? "currentColor" : "none"} /></span>
            </button>;
          })}
        </div>
        {visible.length === 0 && <div className="rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center"><Film size={28} className="mx-auto text-slate-600" /><p className="mt-4 font-semibold text-slate-300">No channels found</p><p className="mt-1 text-sm text-slate-500">Try another name or category.</p></div>}
      </section>

      <footer id="about" className="border-t border-white/[.08] bg-[#050b14]/80">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:px-7 md:flex-row md:items-center md:justify-between lg:px-10">
          <div><p className="font-bold text-slate-200">BD LIVE TV</p><p className="mt-1">A directory for official broadcaster players and authorized streams.</p></div>
          <div className="flex flex-wrap items-center gap-5"><span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-cyan-300" /> Rights-aware sources</span><span>© {new Date().getFullYear()} BD Live TV</span><a href="/admin" className="inline-flex items-center gap-1.5 transition hover:text-cyan-200">Admin dashboard <ArrowUpRight size={13} /></a></div>
        </div>
      </footer>
    </main>
  );
}
