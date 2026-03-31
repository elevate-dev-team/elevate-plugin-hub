"use client";

import type { PluginFull } from "@/app/page";

export default function PluginCard({
  plugin,
  onClick,
}: {
  plugin: PluginFull;
  onClick: () => void;
}) {
  const latest = plugin.versions[0] ?? null;

  return (
    <button
      onClick={onClick}
      className="group relative text-left rounded-2xl border border-white/10 bg-white/[0.04] p-6 hover:bg-white/[0.08] hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-300 overflow-hidden"
    >
      {/* Hover glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Icon */}
      <div className="w-14 h-14 rounded-xl border border-white/10 bg-slate-900 flex items-center justify-center mb-5 overflow-hidden shadow-md">
        {plugin.icon_url ? (
          <img src={plugin.icon_url} alt={plugin.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl font-black text-white/80">
            {plugin.name[0]}
          </span>
        )}
      </div>

      {/* Name + version */}
      <div className="flex items-center gap-2.5 mb-2">
        <h3 className="text-lg font-semibold text-white group-hover:text-violet-200 transition-colors">
          {plugin.name}
        </h3>
        {latest && (
          <span className="rounded-full bg-violet-500/15 border border-violet-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-violet-300">
            v{latest.version}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 mb-5">
        {plugin.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500 font-medium">Premiere Pro</span>
          {plugin.versions.length > 0 && (
            <>
              <span className="text-slate-700">·</span>
              <span className="text-xs text-slate-500">
                {plugin.versions.length}{" "}
                {plugin.versions.length === 1 ? "version" : "versiones"}
              </span>
            </>
          )}
        </div>
        <span className="text-xs font-medium text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Ver detalle →
        </span>
      </div>
    </button>
  );
}
