"use client";

import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { PluginFull } from "@/app/page";
import { getDownloadUrl } from "@/lib/download";

export default function PluginDetail({
  plugin,
  onClose,
}: {
  plugin: PluginFull;
  onClose: () => void;
}) {
  const latest = plugin.versions[0] ?? null;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center">
      <div
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4 mt-[5vh] rounded-3xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl shadow-violet-500/5">
        {/* Top accent */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/40 to-transparent" />

        {/* Close */}
        <button
          onClick={onClose}
          className="sticky top-4 float-right mr-4 mt-4 z-10 rounded-full bg-white/5 border border-white/10 p-2 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 mb-8">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl border border-white/10 bg-slate-900 flex items-center justify-center shrink-0 overflow-hidden shadow-lg">
                {plugin.icon_url ? (
                  <img src={plugin.icon_url} alt={plugin.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-white/80">
                    {plugin.name[0]}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">{plugin.name}</h2>
                <div className="flex items-center gap-2 mt-1.5">
                  {latest && (
                    <span className="rounded-full bg-violet-500/15 border border-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
                      v{latest.version}
                    </span>
                  )}
                  <span className="text-xs text-slate-500 font-medium">Premiere Pro</span>
                </div>
              </div>
            </div>

            {latest && latest.file_url && (
              <a
                href={getDownloadUrl(latest.file_url, plugin.name, latest.version, latest.file_type)}
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:from-violet-500 hover:to-fuchsia-500 hover:shadow-violet-500/40 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Descargar {latest.file_type.toUpperCase()}
              </a>
            )}
          </div>

          {/* Description */}
          <p className="text-slate-300 leading-relaxed mb-10">
            {plugin.description}
          </p>

          {/* Docs: Installation */}
          {plugin.docs?.installation_md && (
            <Section title="Instalacion">
              <div className="prose-dark prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {plugin.docs.installation_md}
                </ReactMarkdown>
              </div>
            </Section>
          )}

          {/* Docs: Usage */}
          {plugin.docs?.usage_md && (
            <Section title="Como usarlo">
              <div className="prose-dark prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {plugin.docs.usage_md}
                </ReactMarkdown>
              </div>
            </Section>
          )}

          {/* Versions */}
          {plugin.versions.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-4">
                Versiones
              </h3>
              <div className="rounded-2xl border border-white/8 overflow-hidden">
                {plugin.versions.map((v, i) => (
                  <div
                    key={v.id}
                    className={`px-6 py-4 ${
                      i !== plugin.versions.length - 1
                        ? "border-b border-white/5"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-white text-sm">
                          v{v.version}
                        </span>
                        {i === 0 && (
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[10px] text-emerald-400 font-semibold">
                            Ultima
                          </span>
                        )}
                        <span className="text-xs text-slate-500">
                          {new Date(v.created_at).toLocaleDateString("es-AR", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      {v.file_url && (
                        <a
                          href={getDownloadUrl(v.file_url, plugin.name, v.version, v.file_type)}
                          className="text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          Descargar .{v.file_type}
                        </a>
                      )}
                    </div>
                    {v.release_notes && (
                      <div className="mt-2 text-sm text-slate-400 leading-relaxed">
                        <div className="prose-dark prose prose-sm max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {v.release_notes}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-4">
        {title}
      </h3>
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] px-7 py-6">
        {children}
      </div>
    </div>
  );
}
