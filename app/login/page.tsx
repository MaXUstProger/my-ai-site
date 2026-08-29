import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-5 py-16 font-sans text-white">
      <div aria-hidden="true" className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 block text-center text-xl font-bold tracking-tight transition-colors hover:text-violet-300">
          Neuro<span className="text-violet-400">Site</span>
        </Link>

        <section className="rounded-2xl border border-white/10 bg-zinc-900/80 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
          <div className="text-center">
            <p className="text-sm font-medium text-violet-400">С возвращением</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Вход в аккаунт</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-400">Введите данные, чтобы продолжить работу с NeuroSite.</p>
          </div>

          <form className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-200">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-violet-400/60" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-zinc-200">Пароль</label>
              <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Введите пароль" className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-violet-400/60" />
            </div>
            <button type="button" className="w-full rounded-xl bg-violet-500 px-5 py-3 font-semibold shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400">
              Войти
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Нет аккаунта?{" "}
            <Link href="/register" className="font-semibold text-violet-300 transition-colors hover:text-violet-200">Создать аккаунт</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
