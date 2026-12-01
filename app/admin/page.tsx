"use client";

import { useEffect, useState } from "react";

type Channel = {
  id: string; name: string; category: "News" | "Entertainment" | "Sports" | "Public";
  description: string; streamUrl: string | null; embedUrl: string | null; sourceUrl: string | null;
  isActive: boolean; sortOrder: number;
};
const blank: Channel = { id: "", name: "", category: "News", description: "", streamUrl: "", embedUrl: "", sourceUrl: "", isActive: true, sortOrder: 100 };

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [form, setForm] = useState<Channel>(blank);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadChannels() {
    const response = await fetch("/api/admin/channels", { cache: "no-store" });
    if (response.status === 401) { setAuthenticated(false); return; }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load channels");
    setChannels(data);
    setAuthenticated(true);
  }

  useEffect(() => { loadChannels().catch(() => undefined); }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed");
      setPassword(""); await loadChannels();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Login failed"); }
    finally { setBusy(false); }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/channels", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Save failed");
      setMessage(editing ? "Channel updated." : "Channel added.");
      setForm(blank); setEditing(false); await loadChannels();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Save failed"); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this channel?")) return;
    const response = await fetch("/api/admin/channels?id=" + encodeURIComponent(id), { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || "Delete failed"); return; }
    if (form.id === id) { setForm(blank); setEditing(false); }
    setMessage("Channel deleted."); await loadChannels();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false); setChannels([]); setForm(blank); setEditing(false);
  }

  function field<K extends keyof Channel>(key: K, value: Channel[K]) { setForm(current => ({ ...current, [key]: value })); }

  if (!authenticated) return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 text-white"><form onSubmit={login} className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#101e30] p-8"><a href="/" className="text-sm text-emerald-300">← Back to website</a><h1 className="mt-6 text-3xl font-black">Admin Login</h1><p className="mt-2 text-sm text-slate-400">BD Live TV channel management</p><label className="mt-6 block text-sm">Admin password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 outline-none focus:border-emerald-400" /></label>{message && <p className="mt-3 text-sm text-rose-300">{message}</p>}<button disabled={busy} className="mt-5 w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950 disabled:opacity-50">{busy ? "Please wait..." : "Sign in"}</button></form></main>;

  const inputClass = "mt-1 w-full rounded-xl border border-white/10 bg-[#07111f] px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400";
  return <main className="min-h-screen bg-[#07111f] px-5 py-8 text-white"><div className="mx-auto max-w-6xl"><header className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><a href="/" className="text-sm text-emerald-300">← View website</a><h1 className="mt-2 text-3xl font-black">Channel Dashboard</h1><p className="mt-1 text-sm text-slate-400">Manage official and authorized broadcast sources</p></div><button onClick={logout} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Sign out</button></header>
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]"><form onSubmit={save} className="h-fit rounded-2xl border border-white/10 bg-[#101e30] p-5"><h2 className="mb-4 text-xl font-bold">{editing ? "Edit channel" : "Add channel"}</h2><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Channel ID<input required disabled={editing} value={form.id} onChange={e => field("id", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="jamuna-tv" className={inputClass}/></label><label className="text-sm">Channel name<input required value={form.name} onChange={e => field("name", e.target.value)} className={inputClass}/></label><label className="text-sm">Category<select value={form.category} onChange={e => field("category", e.target.value as Channel["category"])} className={inputClass}>{["News","Entertainment","Sports","Public"].map(x => <option key={x}>{x}</option>)}</select></label><label className="text-sm">Sort order<input type="number" value={form.sortOrder} onChange={e => field("sortOrder", Number(e.target.value))} className={inputClass}/></label></div><label className="mt-3 block text-sm">Description<input value={form.description} onChange={e => field("description", e.target.value)} className={inputClass}/></label><label className="mt-3 block text-sm">Authorized HLS stream URL<input value={form.streamUrl || ""} onChange={e => field("streamUrl", e.target.value)} placeholder="https://.../live.m3u8" className={inputClass}/></label><label className="mt-3 block text-sm">Embeddable player URL<input value={form.embedUrl || ""} onChange={e => field("embedUrl", e.target.value)} placeholder="https://www.youtube.com/embed/..." className={inputClass}/></label><label className="mt-3 block text-sm">Official source URL<input value={form.sourceUrl || ""} onChange={e => field("sourceUrl", e.target.value)} placeholder="https://..." className={inputClass}/></label><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e => field("isActive", e.target.checked)}/> Publicly visible</label>{message && <p className="mt-3 text-sm text-emerald-300">{message}</p>}<div className="mt-5 flex gap-2"><button disabled={busy} className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50">{busy ? "Saving..." : editing ? "Update channel" : "Add channel"}</button><button type="button" onClick={() => { setForm(blank); setEditing(false); }} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm">Clear</button></div></form>
    <section className="rounded-2xl border border-white/10 bg-[#101e30] p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Channels ({channels.length})</h2><button onClick={() => loadChannels().catch(e => setMessage(e.message))} className="text-sm text-emerald-300">Refresh</button></div><div className="space-y-3">{channels.map(channel => <article key={channel.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#07111f] p-4"><div><div className="flex flex-wrap items-center gap-2"><strong>{channel.name}</strong><span className="rounded-full bg-white/10 px-2 py-1 text-[10px]">{channel.category}</span><span className={channel.isActive ? "text-xs text-emerald-300" : "text-xs text-amber-300"}>{channel.isActive ? "Visible" : "Hidden"}</span></div><p className="mt-1 text-xs text-slate-500">{channel.id} · {channel.streamUrl ? "HLS configured" : channel.embedUrl ? "Embed configured" : "Source pending"}</p></div><div className="flex gap-2"><button onClick={() => { setForm(channel); setEditing(true); setMessage(""); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Edit</button><button onClick={() => remove(channel.id)} className="rounded-lg border border-rose-400/30 px-3 py-2 text-xs text-rose-300">Delete</button></div></article>)}</div></section></div></div></main>;
}
