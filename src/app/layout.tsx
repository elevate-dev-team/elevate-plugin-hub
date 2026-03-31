import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elevate Plugin Hub",
  description: "Plugins de Premiere Pro del equipo Elevate",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-950 text-white">
        {/* Blobs fijos de fondo */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[15%] w-[600px] h-[600px] bg-violet-600 rounded-full blur-[160px] opacity-20 animate-blob" />
          <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-fuchsia-600 rounded-full blur-[160px] opacity-15 animate-blob-delay" />
          <div className="absolute bottom-[10%] left-[40%] w-[700px] h-[500px] bg-cyan-500 rounded-full blur-[160px] opacity-10 animate-blob-delay2" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:72px_72px]" />
        </div>

        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
            <a href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-semibold text-white">Elevate</span>
                <span className="text-violet-400/60 text-sm font-medium">Plugin Hub</span>
              </div>
            </a>
            <a href="/admin" className="text-xs text-slate-500 hover:text-violet-400 transition-colors">
              Admin →
            </a>
          </div>
        </header>

        <main className="pt-16 relative z-10">{children}</main>

        <footer className="relative z-10 border-t border-white/5 mt-32">
          <div className="mx-auto max-w-6xl px-6 py-8 flex items-center justify-between">
            <span className="text-slate-600 text-sm">Elevate © {new Date().getFullYear()}</span>
            <span className="text-slate-700 text-xs">Herramientas internas</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
