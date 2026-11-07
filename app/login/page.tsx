"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Введите корректный email.");
      return;
    }

    if (password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов.");
      return;
    }

    setIsLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message || "Неверный email или пароль.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setIsLoading(false);
    }
  }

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

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-200">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required disabled={isLoading} className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-violet-400/60" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-zinc-200">Пароль</label>
              <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Введите пароль" required minLength={8} disabled={isLoading} className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-violet-400/60" />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                {error}
              </p>
            )}

            <button type="submit" disabled={isLoading} aria-busy={isLoading} className="w-full rounded-xl bg-violet-500 px-5 py-3 font-semibold shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? "Входим..." : "Войти"}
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
