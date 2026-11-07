import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/logout-button";
import { auth } from "@/lib/auth";

const tools = [
  { title: "AI-чат", description: "Задавайте вопросы и работайте над идеями вместе с AI.", href: "/chat", status: "Открыть чат" },
  { title: "Генерация контента", description: "Создавайте тексты и материалы для своих задач.", status: "Скоро" },
  { title: "История запросов", description: "Возвращайтесь к предыдущим диалогам и результатам.", status: "Скоро" },
];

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
          <p className="mt-5 leading-7 text-zinc-400">Выберите инструмент, с которым хотите начать работу.</p>
        </div>

        <section className="mt-12 grid gap-5 md:grid-cols-3" aria-label="Инструменты NeuroSite">
          {tools.map((tool, index) => {
            const content = (
              <>
                <div className="flex size-11 items-center justify-center rounded-xl bg-violet-400/10 text-sm font-bold text-violet-300">0{index + 1}</div>
                <h2 className="mt-6 text-xl font-semibold">{tool.title}</h2>
                <p className="mt-3 min-h-14 leading-7 text-zinc-400">{tool.description}</p>
                <span className={`mt-7 inline-block text-sm font-semibold ${tool.href ? "text-violet-300" : "text-zinc-500"}`}>{tool.status}</span>
              </>
            );

            return tool.href ? (
              <Link key={tool.title} href={tool.href} className="group rounded-2xl border border-white/10 bg-zinc-900/70 p-7 transition-colors hover:border-violet-400/35 hover:bg-zinc-900">
                {content}
              </Link>
            ) : (
              <article key={tool.title} className="rounded-2xl border border-white/10 bg-zinc-900/50 p-7">{content}</article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
