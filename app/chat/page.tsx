import Link from "next/link";

export default function ChatPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 font-sans text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
            <span aria-hidden="true">←</span>
            В личный кабинет
          </Link>
          <Link href="/" className="text-lg font-bold tracking-tight">Neuro<span className="text-violet-400">Site</span></Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-8 sm:px-8 sm:py-10">
        <div>
          <p className="text-sm font-semibold text-violet-400">Рабочее пространство</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">AI-чат</h1>
        </div>

        <section className="mt-8 flex min-h-96 flex-1 items-center justify-center rounded-2xl border border-white/10 bg-zinc-900/50 p-8 text-center">
          <div className="max-w-md">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-400/10 text-2xl text-violet-300">✦</div>
            <h2 className="mt-5 text-xl font-semibold">Начните новый диалог</h2>
            <p className="mt-3 leading-7 text-zinc-400">Здесь появится история переписки с AI. Пока это демонстрационный интерфейс без подключения к AI API.</p>
          </div>
        </section>

        <form className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-3 sm:flex-row">
          <label htmlFor="message" className="sr-only">Сообщение</label>
          <input id="message" name="message" type="text" autoComplete="off" placeholder="Введите сообщение..." className="min-w-0 flex-1 rounded-xl bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:ring-1 focus:ring-violet-400/60" />
          <button type="button" className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold transition-colors hover:bg-violet-400">Отправить</button>
        </form>
      </main>
    </div>
  );
}
