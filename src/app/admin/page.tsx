"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { Plugin, PluginVersion, PluginDoc } from "@/lib/supabase";
import Link from "next/link";

type Tab = "plugins" | "versions" | "edit";

interface PluginWithDocs extends Plugin {
  docs: PluginDoc | null;
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("plugins");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // New plugin
  const [pluginName, setPluginName] = useState("");
  const [pluginSlug, setPluginSlug] = useState("");
  const [pluginDesc, setPluginDesc] = useState("");
  const [installMd, setInstallMd] = useState("");
  const [usageMd, setUsageMd] = useState("");
  const [pluginStatus, setPluginStatus] = useState<"draft" | "published">("published");
  const [iconFile, setIconFile] = useState<File | null>(null);

  // New version
  const [pluginId, setPluginId] = useState("");
  const [version, setVersion] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Edit plugin
  const [allPlugins, setAllPlugins] = useState<PluginWithDocs[]>([]);
  const [editPlugin, setEditPlugin] = useState<PluginWithDocs | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editInstall, setEditInstall] = useState("");
  const [editUsage, setEditUsage] = useState("");
  const [editStatus, setEditStatus] = useState<"draft" | "published">("published");
  const [editIconFile, setEditIconFile] = useState<File | null>(null);
  const [editVersions, setEditVersions] = useState<PluginVersion[]>([]);

  const slugify = (val: string) =>
    val.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  async function revalidateHome() {
    try { await fetch("/api/revalidate", { method: "POST" }); } catch {}
  }

  const loadPlugins = useCallback(async () => {
    const { data } = await supabase.from("plugins").select("*").order("created_at", { ascending: false });
    const plugins = (data ?? []) as Plugin[];
    const withDocs: PluginWithDocs[] = await Promise.all(
      plugins.map(async (p) => {
        const { data: docsData } = await supabase.from("plugin_docs").select("*").eq("plugin_id", p.id).single();
        return { ...p, docs: (docsData as PluginDoc) ?? null };
      })
    );
    setAllPlugins(withDocs);
  }, []);

  useEffect(() => {
    if (tab === "edit" || tab === "versions") loadPlugins();
  }, [tab, loadPlugins]);

  function selectPluginForEdit(p: PluginWithDocs) {
    setEditPlugin(p);
    setEditName(p.name);
    setEditDesc(p.description);
    setEditInstall(p.docs?.installation_md ?? "");
    setEditUsage(p.docs?.usage_md ?? "");
    setEditStatus(p.status);
    setEditIconFile(null);
    // Load versions
    supabase.from("plugin_versions").select("*").eq("plugin_id", p.id).order("created_at", { ascending: false })
      .then(({ data }) => setEditVersions((data ?? []) as PluginVersion[]));
  }

  async function uploadIcon(file: File, slug: string): Promise<string> {
    const ext = file.name.split(".").pop() ?? "png";
    const path = `icons/${slug}.${ext}`;
    await supabase.storage.from("plugin-files").upload(path, file, { upsert: true });
    const { data } = supabase.storage.from("plugin-files").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleCreatePlugin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const slug = pluginSlug || slugify(pluginName);

    let iconUrl: string | null = null;
    if (iconFile) iconUrl = await uploadIcon(iconFile, slug);

    const { data: pluginData, error } = await supabase
      .from("plugins")
      .insert({ name: pluginName, slug, description: pluginDesc, status: pluginStatus, icon_url: iconUrl })
      .select().single();

    if (error || !pluginData) {
      setMessage({ type: "error", text: error?.message ?? "Error" });
      setLoading(false);
      return;
    }
    const created = pluginData as { id: string; name: string };
    if (installMd || usageMd) {
      await supabase.from("plugin_docs").insert({
        plugin_id: created.id, installation_md: installMd || null, usage_md: usageMd || null,
      });
    }
    await revalidateHome();
    setMessage({ type: "ok", text: `Plugin "${created.name}" creado. ID: ${created.id}` });
    setPluginName(""); setPluginSlug(""); setPluginDesc(""); setInstallMd(""); setUsageMd(""); setIconFile(null);
    setLoading(false);
  }

  async function handleUploadVersion(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setMessage(null);
    const ext = file.name.split(".").pop() ?? "ccx";
    const path = `${pluginId}/${version}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("plugin-files").upload(path, file, { upsert: true });
    if (uploadError) { setMessage({ type: "error", text: uploadError.message }); setLoading(false); return; }
    const { data: urlData } = supabase.storage.from("plugin-files").getPublicUrl(path);
    const { error: versionError } = await supabase.from("plugin_versions").insert({
      plugin_id: pluginId, version, release_notes: releaseNotes || null,
      file_url: urlData.publicUrl, file_type: ext,
    });
    if (versionError) { setMessage({ type: "error", text: versionError.message }); setLoading(false); return; }
    await revalidateHome();
    setMessage({ type: "ok", text: `Version v${version} subida correctamente.` });
    setVersion(""); setReleaseNotes(""); setFile(null);
    setLoading(false);
  }

  async function handleUpdatePlugin(e: React.FormEvent) {
    e.preventDefault();
    if (!editPlugin) return;
    setLoading(true);
    setMessage(null);

    let iconUrl = editPlugin.icon_url;
    if (editIconFile) iconUrl = await uploadIcon(editIconFile, editPlugin.slug);

    const { error } = await supabase
      .from("plugins")
      .update({ name: editName, description: editDesc, status: editStatus, icon_url: iconUrl })
      .eq("id", editPlugin.id);

    if (error) { setMessage({ type: "error", text: error.message }); setLoading(false); return; }

    // Upsert docs
    const { data: existingDoc } = await supabase.from("plugin_docs").select("id").eq("plugin_id", editPlugin.id).single();
    if (existingDoc) {
      await supabase.from("plugin_docs").update({
        installation_md: editInstall || null, usage_md: editUsage || null,
      }).eq("plugin_id", editPlugin.id);
    } else {
      await supabase.from("plugin_docs").insert({
        plugin_id: editPlugin.id, installation_md: editInstall || null, usage_md: editUsage || null,
      });
    }

    await revalidateHome();
    setMessage({ type: "ok", text: `"${editName}" actualizado.` });
    setLoading(false);
    loadPlugins();
  }

  async function handleUpdateVersionFile(versionId: string, newFile: File) {
    if (!editPlugin) return;
    setLoading(true);
    setMessage(null);
    const v = editVersions.find((v) => v.id === versionId);
    if (!v) return;
    const ext = newFile.name.split(".").pop() ?? "ccx";
    const path = `${editPlugin.id}/${v.version}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("plugin-files").upload(path, newFile, { upsert: true });
    if (uploadError) { setMessage({ type: "error", text: uploadError.message }); setLoading(false); return; }
    const { data: urlData } = supabase.storage.from("plugin-files").getPublicUrl(path);
    await supabase.from("plugin_versions").update({ file_url: urlData.publicUrl, file_type: ext }).eq("id", versionId);
    await revalidateHome();
    setMessage({ type: "ok", text: `Archivo de v${v.version} actualizado.` });
    setLoading(false);
    // Reload versions
    const { data } = await supabase.from("plugin_versions").select("*").eq("plugin_id", editPlugin.id).order("created_at", { ascending: false });
    setEditVersions((data ?? []) as PluginVersion[]);
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-white/30 transition";
  const labelClass = "block text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5";

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin</h1>
          <p className="text-white/30 text-sm mt-0.5">Gestion de plugins</p>
        </div>
        <Link href="/" className="text-sm text-white/30 hover:text-white/60 transition-colors">← Hub</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass p-1 rounded-2xl mb-8 w-fit">
        {([["plugins", "Nuevo plugin"], ["versions", "Nueva version"], ["edit", "Editar plugin"]] as [Tab, string][]).map(([t, label]) => (
          <button key={t} onClick={() => { setTab(t); setMessage(null); }}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              tab === t ? "bg-white/15 text-white shadow-sm" : "text-white/40 hover:text-white/60"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {message && (
        <div className={`mb-6 relative glass rounded-xl px-4 py-3 text-sm overflow-hidden ${
          message.type === "ok" ? "border-emerald-400/20 text-emerald-300" : "border-red-400/20 text-red-300"
        }`}>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          {message.text}
        </div>
      )}

      {/* New plugin */}
      {tab === "plugins" && (
        <form onSubmit={handleCreatePlugin} className="relative glass rounded-3xl p-8 space-y-5 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <div><label className={labelClass}>Nombre</label><input value={pluginName} onChange={(e) => setPluginName(e.target.value)} required className={inputClass} placeholder="PropDrop" /></div>
          <div><label className={labelClass}>Slug <span className="normal-case font-normal text-white/30">(opcional)</span></label><input value={pluginSlug} onChange={(e) => setPluginSlug(slugify(e.target.value))} className={inputClass} placeholder="prop-drop" /></div>
          <div><label className={labelClass}>Descripcion</label><textarea value={pluginDesc} onChange={(e) => setPluginDesc(e.target.value)} required rows={3} className={inputClass} placeholder="Plugin para..." /></div>
          <div><label className={labelClass}>Icono</label><input type="file" accept="image/*" onChange={(e) => setIconFile(e.target.files?.[0] ?? null)} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/50 focus:outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white/70 cursor-pointer" /></div>
          <div><label className={labelClass}>Instalacion <span className="normal-case font-normal text-white/30">(Markdown)</span></label><textarea value={installMd} onChange={(e) => setInstallMd(e.target.value)} rows={5} className={`${inputClass} font-mono text-xs`} /></div>
          <div><label className={labelClass}>Como usarlo <span className="normal-case font-normal text-white/30">(Markdown)</span></label><textarea value={usageMd} onChange={(e) => setUsageMd(e.target.value)} rows={5} className={`${inputClass} font-mono text-xs`} /></div>
          <div>
            <label className={labelClass}>Estado</label>
            <select value={pluginStatus} onChange={(e) => setPluginStatus(e.target.value as "draft" | "published")} className={inputClass}>
              <option value="published">Publicado</option>
              <option value="draft">Borrador</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="relative w-full glass rounded-xl py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-40 transition-all overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            {loading ? "Creando..." : "Crear plugin"}
          </button>
        </form>
      )}

      {/* New version */}
      {tab === "versions" && (
        <form onSubmit={handleUploadVersion} className="relative glass rounded-3xl p-8 space-y-5 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <div><label className={labelClass}>Plugin</label>
            <select value={pluginId} onChange={(e) => setPluginId(e.target.value)} required className={inputClass}>
              <option value="">Seleccionar plugin...</option>
              {allPlugins.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {allPlugins.length === 0 && <p className="mt-1 text-xs text-white/20">Cargando plugins...</p>}
          </div>
          <div><label className={labelClass}>Version</label><input value={version} onChange={(e) => setVersion(e.target.value)} required className={inputClass} placeholder="1.0.0" /></div>
          <div><label className={labelClass}>Notas de version <span className="normal-case font-normal text-white/30">(Markdown)</span></label><textarea value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} rows={4} className={`${inputClass} font-mono text-xs`} /></div>
          <div>
            <label className={labelClass}>Archivo (.ccx, .zip)</label>
            <input type="file" accept=".ccx,.zip" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/50 focus:outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white/70 cursor-pointer" />
          </div>
          <button type="submit" disabled={loading || !file} className="relative w-full glass rounded-xl py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-40 transition-all overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            {loading ? "Subiendo..." : "Subir version"}
          </button>
        </form>
      )}

      {/* Edit plugin */}
      {tab === "edit" && !editPlugin && (
        <div className="space-y-3">
          {allPlugins.length === 0 && <p className="text-white/30 text-sm">No hay plugins para editar.</p>}
          {allPlugins.map((p) => (
            <button key={p.id} onClick={() => selectPluginForEdit(p)}
              className="w-full text-left glass rounded-2xl p-5 hover:bg-white/[0.06] transition-all flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {p.icon_url ? <img src={p.icon_url} alt={p.name} className="w-full h-full object-cover" /> : <span className="font-bold text-white/60">{p.name[0]}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{p.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.status === "published" ? "bg-emerald-500/10 text-emerald-400" : "bg-yellow-500/10 text-yellow-400"}`}>{p.status}</span>
                </div>
                <p className="text-xs text-white/30 truncate">{p.description}</p>
              </div>
              <span className="text-white/20 text-sm">Editar →</span>
            </button>
          ))}
        </div>
      )}

      {tab === "edit" && editPlugin && (
        <div>
          <button onClick={() => setEditPlugin(null)} className="text-sm text-white/30 hover:text-white/60 mb-6 transition-colors">
            ← Volver a la lista
          </button>
          <form onSubmit={handleUpdatePlugin} className="relative glass rounded-3xl p-8 space-y-5 overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                {editPlugin.icon_url ? <img src={editPlugin.icon_url} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-white/60">{editPlugin.name[0]}</span>}
              </div>
              <div>
                <h3 className="font-semibold text-white">Editando: {editPlugin.name}</h3>
                <p className="text-xs text-white/30">ID: {editPlugin.id}</p>
              </div>
            </div>

            <div><label className={labelClass}>Nombre</label><input value={editName} onChange={(e) => setEditName(e.target.value)} required className={inputClass} /></div>
            <div><label className={labelClass}>Descripcion</label><textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} required rows={3} className={inputClass} /></div>
            <div><label className={labelClass}>Cambiar icono</label><input type="file" accept="image/*" onChange={(e) => setEditIconFile(e.target.files?.[0] ?? null)} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/50 focus:outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-white/70 cursor-pointer" /></div>
            <div><label className={labelClass}>Instalacion (Markdown)</label><textarea value={editInstall} onChange={(e) => setEditInstall(e.target.value)} rows={5} className={`${inputClass} font-mono text-xs`} /></div>
            <div><label className={labelClass}>Como usarlo (Markdown)</label><textarea value={editUsage} onChange={(e) => setEditUsage(e.target.value)} rows={5} className={`${inputClass} font-mono text-xs`} /></div>
            <div>
              <label className={labelClass}>Estado</label>
              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as "draft" | "published")} className={inputClass}>
                <option value="published">Publicado</option>
                <option value="draft">Borrador</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="relative w-full glass rounded-xl py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-40 transition-all overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>

          {/* Versions of this plugin */}
          {editVersions.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wide mb-4">Versiones</h3>
              <div className="space-y-3">
                {editVersions.map((v) => (
                  <div key={v.id} className="glass rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">v{v.version}</span>
                        <span className="text-xs text-white/30">{v.file_type.toUpperCase()}</span>
                      </div>
                      {v.file_url ? (
                        <a href={v.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-400 hover:text-violet-300">Ver archivo ↗</a>
                      ) : (
                        <span className="text-xs text-yellow-400">Sin archivo</span>
                      )}
                    </div>
                    {v.release_notes && <p className="text-xs text-white/30 whitespace-pre-line">{v.release_notes}</p>}
                    <div>
                      <label className="text-[10px] text-white/30 uppercase tracking-wide">Reemplazar archivo</label>
                      <input type="file" accept=".ccx,.zip" onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpdateVersionFile(v.id, f);
                      }}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/50 focus:outline-none file:mr-2 file:rounded file:border-0 file:bg-white/10 file:px-2 file:py-0.5 file:text-[10px] file:font-medium file:text-white/70 cursor-pointer" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
