import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/logout-button";
import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-white">
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10" aria-label="Навигация личного кабинета">
          <Link href="/" className="text-xl font-bold tracking-tight transition-colors hover:text-violet-300">Neuro<span className="text-violet-400">Site</span></Link>
          <LogoutButton />
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">Личный кабинет</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Добро пожаловать в NeuroSite</h1>
          <p className="mt-5 leading-7 text-zinc-400">Начните новый разговор или продолжите сохранённый диалог.</p>
        </div>

        <section className="mt-12 max-w-xl" aria-label="AI-чат NeuroSite">
          <Link href="/chat" className="block rounded-2xl border border-white/10 bg-zinc-900/70 p-7 transition-colors hover:border-violet-400/35 hover:bg-zinc-900">
            <h2 className="text-xl font-semibold">AI-чат</h2>
            <p className="mt-3 leading-7 text-zinc-400">Задавайте вопросы и возвращайтесь к истории переписки в чате.</p>
            <span className="mt-7 inline-block text-sm font-semibold text-violet-300">Открыть чат</span>
          </Link>
        </section>
      </main>
    </div>
  );
}
