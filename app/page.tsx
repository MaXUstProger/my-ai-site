import Link from "next/link";

const features = [
  {
    title: "AI-чат",
    description:
      "Общайтесь с AI-помощником, находите идеи и получайте понятные ответы на свои вопросы.",
    icon: (
      <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm3.75 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm3.75 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM21 12c0 4.142-4.03 7.5-9 7.5a10.22 10.22 0 0 1-3.61-.646L3 20.25l1.63-4.347A6.86 6.86 0 0 1 3 12c0-4.142 4.03-7.5 9-7.5s9 3.358 9 7.5Z" />
      </svg>
    ),
  },
  {
    title: "Генерация контента",
    description:
      "Создавайте тексты, посты и описания за несколько минут — от первой идеи до готового результата.",
    icon: (
      <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931ZM16.862 4.487 19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21h-10.5A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
      </svg>
    ),
  },
  {
    title: "История запросов",
    description:
      "Возвращайтесь к прошлым диалогам и материалам — всё важное остаётся под рукой.",
    icon: (
      <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-3.219-6.906M21 3v6h-6" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-zinc-950 font-sans text-white">
      <header className="relative z-20 border-b border-white/10">
        <nav aria-label="Основная навигация" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <a href="#home" className="text-xl font-bold tracking-tight transition-colors hover:text-violet-300">
            Neuro<span className="text-violet-400">Site</span>
          </a>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="hidden items-center gap-7 text-sm text-zinc-300 md:flex">
              <a className="transition-colors hover:text-white" href="#features">Возможности</a>
              <a className="transition-colors hover:text-white" href="#how-it-works">Как это работает</a>
              <a className="transition-colors hover:text-white" href="#pricing">Тарифы</a>
            </div>
            <Link href="/login" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold transition-colors hover:border-white/25 hover:bg-white/10">
              Войти
            </Link>
          </div>
        </nav>
      </header>

      <main id="home">
        <section className="relative isolate">
          <div aria-hidden="true" className="absolute left-1/2 top-12 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-600/25 blur-3xl sm:h-96 sm:w-96" />
          <div aria-hidden="true" className="absolute right-0 top-56 -z-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="mx-auto flex max-w-5xl flex-col items-center px-5 pb-24 pt-24 text-center sm:px-8 sm:pb-32 sm:pt-32 lg:pt-40">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-400/10 px-3.5 py-1.5 text-sm font-medium text-violet-200">
              <span className="size-1.5 rounded-full bg-violet-400" />
              AI-платформа
            </div>
            <h1 className="max-w-4xl text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              Создавайте больше с помощью{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                искусственного интеллекта
              </span>
            </h1>
            <p className="mt-7 max-w-2xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              NeuroSite помогает находить идеи, создавать качественный контент и решать повседневные задачи быстрее — в одном удобном пространстве.
            </p>
            <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <Link href="/register" className="rounded-xl bg-violet-500 px-6 py-3.5 text-sm font-semibold shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400">
                Начать бесплатно
              </Link>
              <a href="#features" className="rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold transition-colors hover:border-white/25 hover:bg-white/10">
                Узнать больше
              </a>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-white/10 bg-white/[0.02] px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">Возможности</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Всё необходимое для продуктивной работы</h2>
              <p className="mt-4 leading-7 text-zinc-400">
                Простые AI-инструменты, которые помогают сосредоточиться на идеях, а не на рутинных задачах.
              </p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {features.map((feature) => (
                <article key={feature.title} className="group rounded-2xl border border-white/10 bg-zinc-900/70 p-6 transition-colors hover:border-violet-400/30 hover:bg-zinc-900 sm:p-7">
                  <div className="flex size-12 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/10 text-violet-300 transition-colors group-hover:bg-violet-400/15">
                    {feature.icon}
                  </div>
                  <h3 className="mt-6 text-xl font-semibold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-zinc-400">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
