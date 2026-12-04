"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { channels as fallbackChannels, type Channel } from "../data/channels";

const categories = ["All", "News", "Entertainment", "Sports", "Public"] as const;

function usableEmbed(url?: string | null) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (parsed.hostname === "btvlive.gov.bd" || parsed.hostname === "www.btvlive.gov.bd") return false;
    return parsed.hostname === "www.youtube.com" || parsed.hostname === "youtube.com" ||
      parsed.hostname === "www.youtube-nocookie.com" || parsed.hostname === "youtube-nocookie.com" ||
      parsed.hostname === "player.vimeo.com";
  } catch { return false; }
}

export default function HomePage() {
  const [channels, setChannels] = useState<Channel[]>(fallbackChannels);
  const [active, setActive] = useState<Channel>(fallbackChannels[0]);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [search, setSearch] = useState("");
  const [playerStatus, setPlayerStatus] = useState("Select a channel");
  const [apiStatus, setApiStatus] = useState<"loading" | "ready" | "error">("loading");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/channels", { cache: "no-store" }),
      fetch("/api/playlist-candidates", { cache: "no-store" }),
    ])
      .then(async ([channelResponse, candidateResponse]) => {
        if (!channelResponse.ok || !candidateResponse.ok) throw new Error("Channel service unavailable.");
        const official: Channel[] = await channelResponse.json();
        const candidates: Channel[] = await candidateResponse.json();
        if (!Array.isArray(official) || !Array.isArray(candidates)) throw new Error("Invalid channel response.");
        // Avoid duplicate names; playlist imports remain visibly unverified and are not playable.
        const known = new Set(official.map(channel => channel.name.trim().toLowerCase()));
        const additions = candidates.filter(channel => !known.has(channel.name.trim().toLowerCase()));
        const combined = [...official, ...additions];
        if (!cancelled) {
          setChannels(combined);
          if (combined.length) setActive(current => combined.find(channel => channel.id === current.id) ?? combined[0]);
          setApiStatus("ready");
        }
      })
      .catch(() => { if (!cancelled) setApiStatus("error"); });
    return () => { cancelled = true; };
  }, []);

  const embedIsUsable = usableEmbed(active.embedUrl);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active.streamUrl || embedIsUsable) return;
    let hls: Hls | null = null;
    let disposed = false;
    setPlayerStatus("Connecting to stream…");
    if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30 });
      hls.loadSource(active.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (disposed) return;
        setPlayerStatus("Stream loaded — press play if playback does not start.");
        video.play().catch(() => setPlayerStatus("Stream ready — press play."));
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || disposed) return;
        setPlayerStatus(data.type === Hls.ErrorTypes.NETWORK_ERROR
          ? "Could not reach this stream. It may be offline, restricted, or blocking browser playback."
          : "This stream format or source is not supported.");
        hls?.destroy();
        hls = null;
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = active.streamUrl;
      const onLoaded = () => {
        if (disposed) return;
        setPlayerStatus("Stream loaded — press play if needed.");
        video.play().catch(() => setPlayerStatus("Stream ready — press play."));
      };
      const onError = () => setPlayerStatus("Could not play this stream. The source may be offline or restricted.");
      video.addEventListener("loadedmetadata", onLoaded);
      video.addEventListener("error", onError);
      return () => {
        disposed = true;
        video.removeEventListener("loadedmetadata", onLoaded);
        video.removeEventListener("error", onError);
        video.pause(); video.removeAttribute("src"); video.load();
      };
    } else {
      setPlayerStatus("This browser does not support HLS playback.");
    }
    return () => {
      disposed = true;
      hls?.destroy();
      video.pause(); video.removeAttribute("src"); video.load();
    };
  }, [active.id, active.streamUrl, embedIsUsable]);

  const visible = useMemo(() => channels.filter(channel =>
    (category === "All" || channel.category === category) &&
    (channel.name.toLowerCase().includes(search.toLowerCase()) ||
      channel.description.toLowerCase().includes(search.toLowerCase()))
  ), [channels, category, search]);

  const hasPlayableSource = Boolean(embedIsUsable || active.streamUrl);
  const importedCandidate = active.id.startsWith("playlist-");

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
          <p className="mt-4 text-slate-400">Watch through official broadcaster players and authorized live streams.</p>
        </div>

        {apiStatus === "error" && <div role="alert" className="mb-5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">Channel list could not be refreshed from the server. Showing the saved channel directory; some sources may be out of date.</div>}

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#101e30] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div><p className="font-bold">{active.name}</p><p className="text-xs text-slate-400">{active.category} · {active.description}</p></div>
            <span className={`rounded-full px-3 py-1 text-xs ${hasPlayableSource ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>{hasPlayableSource ? "Player source available" : importedCandidate ? "Unverified import" : "Official source link only"}</span>
          </div>
          {embedIsUsable ? (
            <div className="bg-black">
              <div className="aspect-video w-full">
                <iframe key={active.embedUrl} src={active.embedUrl!} title={active.name + " official live player"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
              </div>
              <p className="px-4 py-3 text-center text-xs text-slate-400">If playback is blocked, open the broadcaster's official source below.</p>
            </div>
          ) : active.streamUrl ? (
            <div className="bg-black">
              <video ref={videoRef} controls playsInline className="aspect-video w-full" />
              <p className="px-4 py-3 text-center text-xs text-slate-400" role="status">{playerStatus}</p>
            </div>
          ) : (
            <div className="flex min-h-[250px] flex-col items-center justify-center bg-black/50 px-6 py-12 text-center sm:min-h-[390px]">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 text-3xl text-emerald-300">▶</div>
              <h2 className="text-xl font-bold">{importedCandidate ? "Imported channel — verification pending" : "No playable live player is available yet"}</h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">{importedCandidate
                ? "This channel name came from the uploaded 2022 playlist. Its stream may be offline or restricted, and redistribution permission is not established. It will be enabled only after those checks."
                : "This channel has an official website, but no verified embeddable player or authorized HLS stream is configured. We will not label a normal webpage as a working live stream."}</p>
              {active.sourceUrl && <a href={active.sourceUrl} target="_blank" rel="noreferrer" className="mt-5 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300">Open official broadcaster ↗</a>}
            </div>
          )}
        </section>
      </section>

      <section id="channels" className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-400">Explore</p><h2 className="mt-2 text-3xl font-extrabold">TV Channels <span className="text-base font-medium text-slate-400">({channels.length})</span></h2></div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search channels..." aria-label="Search channels" className="w-full rounded-xl border border-white/10 bg-[#101e30] px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-400 sm:max-w-xs" />
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map(item => <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-sm transition ${category === item ? "bg-emerald-400 font-bold text-slate-950" : "border border-white/10 bg-[#101e30] text-slate-300 hover:border-emerald-400/50"}`}>{item}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map(channel => {
            const configured = Boolean(usableEmbed(channel.embedUrl) || channel.streamUrl);
            const pending = channel.id.startsWith("playlist-");
            return <button key={channel.id} onClick={() => { setActive(channel); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:border-emerald-400/50 ${active.id === channel.id ? "border-emerald-400/60 bg-emerald-400/10" : "border-white/10 bg-[#101e30]"}`}>
              <div className="mb-5 flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-lg font-black text-emerald-300">{channel.name.slice(0,1)}</span><span className={`rounded-full px-2 py-1 text-[10px] ${configured ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>{configured ? "Player configured" : pending ? "Pending check" : "Source needed"}</span></div>
              <h3 className="font-bold">{channel.name}</h3><p className="mt-1 text-xs text-slate-400">{channel.description}</p>
            </button>;
          })}
        </div>
        {visible.length === 0 && <p className="rounded-xl border border-white/10 p-8 text-center text-slate-400">No channels match your search.</p>}
      </section>

      <footer id="about" className="border-t border-white/10 bg-[#0b1728] px-5 py-8 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-300">BD Live TV</p><p className="mt-2">A channel directory for official and authorized streams only.</p><p className="mt-2">© {new Date().getFullYear()} BD Live TV</p>
      </footer>
    </main>
  );
}
