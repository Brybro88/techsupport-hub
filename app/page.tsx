import Link from "next/link";
import { Ticket, Users, ShieldAlert, Cpu, ArrowRight, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500/30">
      
      {/* Decorative background grid and gradient glow */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60" />
      <div className="absolute top-0 left-1/2 -z-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full border-b border-slate-800 bg-slate-950/40 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 shadow-md">
              <Ticket className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight bg-gradient-to-r from-white to-slate-100 bg-clip-text text-transparent">
              TechSupport Hub
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-300 font-mono hidden sm:inline-block">v1.0.0 Stable</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl w-full text-center space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/5 text-indigo-400 text-xs font-semibold uppercase tracking-wider mx-auto">
            <Cpu className="h-3.5 w-3.5" />
            Soporte Centralizado de Nivel Empresarial
          </div>

          {/* Main Title & Subtitle */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-white via-slate-100 to-slate-200 bg-clip-text text-transparent">
              Gestión Centralizada de Soporte IT
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              La plataforma definitiva para registrar incidencias técnicas, gestionar flujos de trabajo de soporte y acelerar tiempos de respuesta de manera transparente y eficiente.
            </p>
          </div>

          {/* Call-to-action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-md mx-auto">
            {/* User portal */}
            <Link
              href="/dashboard/user"
              className="w-full sm:flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-500/25 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Users className="h-5 w-5" />
              Portal de Clientes
            </Link>

            {/* Admin portal */}
            <Link
              href="/dashboard/admin"
              className="w-full sm:flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 hover:border-slate-600 text-slate-200 hover:text-white font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <ShieldAlert className="h-5 w-5" />
              Panel de Admin IT
            </Link>
          </div>

          {/* Micro-Features Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 border-t border-slate-800/50 max-w-2xl mx-auto">
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-sm">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Flujo en Tiempo Real
              </div>
              <p className="text-xs text-slate-300 leading-normal">
                Modifica y visualiza prioridades y estados al instante sin retrasos.
              </p>
            </div>
            
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-sm">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Seguridad PostgreSQL
              </div>
              <p className="text-xs text-slate-300 leading-normal">
                Relación relacional fuerte entre usuarios y reportes técnicos con Prisma.
              </p>
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1.5">
              <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-sm">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Optimizado para IT
              </div>
              <p className="text-xs text-slate-300 leading-normal">
                Diseñado exclusivamente para el personal técnico y atención de usuarios.
              </p>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/20 py-6 text-center">
        <p className="text-xs text-slate-300">
          © {new Date().getFullYear()} TechSupport Hub. Diseñado bajo Next.js App Router, Tailwind CSS v4 y Prisma ORM.
        </p>
      </footer>
    </div>
  );
}
