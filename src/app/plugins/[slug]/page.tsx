import { supabase, type Plugin, type PluginVersion, type PluginDoc } from "@/lib/supabase";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PluginPage({ params }: Props) {
  const { slug } = await params;

  const { data: pluginData } = await supabase
    .from("plugins").select("*").eq("slug", slug).eq("status", "published").single();

  if (!pluginData) notFound();
  const plugin = pluginData as Plugin;

  const [{ data: docsData }, { data: versionsData }] = await Promise.all([
    supabase.from("plugin_docs").select("*").eq("plugin_id", plugin.id).single(),
    supabase.from("plugin_versions").select("*").eq("plugin_id", plugin.id).order("created_at", { ascending: false }),
  ]);

  const docs = docsData as PluginDoc | null;
  const versions = (versionsData ?? []) as PluginVersion[];
  const latestVersion = versions[0] ?? null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors mb-12">
        ← Todos los plugins
      </Link>

      {/* Header del plugin */}
      <div className="relative glass rounded-3xl p-8 md:p-12 mb-8 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="relative w-20 h-20 rounded-2xl glass-strong flex items-center justify-center shadow-xl shadow-black/30 shrink-0">
              <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              <span className="text-4xl font-black text-white">{plugin.name[0]}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-3xl md:text-4xl font-bold text-white">{plugin.name}</h1>
                {latestVersion && (
                  <span className="glass rounded-full px-2.5 py-0.5 text-xs text-white/50">
                    v{latestVersion.version}
                  </span>
                )}
              </div>
              <p className="text-white/40">Premiere Pro Extension</p>
            </div>
          </div>

          {latestVersion && (
            <a
              href={latestVersion.file_url}
              download
              className="relative shrink-0 group overflow-hidden glass-strong rounded-2xl px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-all duration-300 shadow-xl shadow-black/20"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              <span className="relative flex items-center gap-2">
                ↓ Descargar {latestVersion.file_type.toUpperCase()}
              </span>
            </a>
          )}
        </div>

        <p className="text-white/60 text-lg leading-relaxed mt-8">{plugin.description}</p>
      </div>

      {/* Docs */}
      {docs && (
        <div className="space-y-6 mb-8">
          {docs.installation_md && (
            <div className="relative glass rounded-3xl p-8 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <h2 className="text-base font-semibold text-white/90 mb-6 flex items-center gap-2">
                <span className="glass rounded-lg w-7 h-7 flex items-center justify-center text-white/60 text-xs">↓</span>
                Instalación
              </h2>
              <div className="prose-dark prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{docs.installation_md}</ReactMarkdown>
              </div>
            </div>
          )}
          {docs.usage_md && (
            <div className="relative glass rounded-3xl p-8 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              <h2 className="text-base font-semibold text-white/90 mb-6 flex items-center gap-2">
                <span className="glass rounded-lg w-7 h-7 flex items-center justify-center text-white/60 text-xs">▶</span>
                Cómo usarlo
              </h2>
              <div className="prose-dark prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{docs.usage_md}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Versiones */}
      {versions.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-widest mb-4 px-1">
            Historial de versiones
          </h2>
          <div className="space-y-3">
            {versions.map((v, i) => (
              <div key={v.id} className="relative glass rounded-2xl p-6 overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-white">v{v.version}</span>
                    {i === 0 && (
                      <span className="glass rounded-full px-2 py-0.5 text-xs text-emerald-300 border-emerald-400/20">
                        Última versión
                      </span>
                    )}
                    <span className="text-xs text-white/30">
                      {new Date(v.created_at).toLocaleDateString("es-AR", { year: "numeric", month: "long", day: "numeric" })}
                    </span>
                  </div>
                  <a href={v.file_url} download className="text-xs text-white/40 hover:text-white/70 transition-colors flex items-center gap-1 shrink-0">
                    ↓ Descargar
                  </a>
                </div>
                {v.release_notes && (
                  <div className="prose-dark prose prose-sm max-w-none mt-3">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{v.release_notes}</ReactMarkdown>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
