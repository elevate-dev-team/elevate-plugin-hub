import { supabase, type Plugin, type PluginVersion, type PluginDoc } from "@/lib/supabase";
import PluginGrid from "@/components/PluginGrid";

export const revalidate = 60;

export interface PluginFull extends Plugin {
  versions: PluginVersion[];
  docs: PluginDoc | null;
}

export default async function HomePage() {
  const { data } = await supabase
    .from("plugins")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const plugins = (data ?? []) as Plugin[];

  const pluginsFull: PluginFull[] = await Promise.all(
    plugins.map(async (plugin) => {
      const [{ data: versionsData }, { data: docsData }] = await Promise.all([
        supabase
          .from("plugin_versions")
          .select("*")
          .eq("plugin_id", plugin.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("plugin_docs")
          .select("*")
          .eq("plugin_id", plugin.id)
          .single(),
      ]);
      return {
        ...plugin,
        versions: (versionsData ?? []) as PluginVersion[],
        docs: (docsData ?? null) as PluginDoc | null,
      };
    })
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      {/* Hero */}
      <div className="mb-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs text-violet-300 font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Equipo Elevate · Herramientas internas
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
          <span className="text-white">Plugin </span>
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">Hub</span>
        </h1>
        <p className="text-slate-300 text-lg">
          Extensiones para Premiere Pro — descargalas e instalalas en segundos.
        </p>
      </div>

      {plugins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 py-32 text-center text-slate-600">
          No hay plugins publicados todavia.
        </div>
      ) : (
        <PluginGrid plugins={pluginsFull} />
      )}
    </div>
  );
}
