import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ChatInterface } from "@/components/chat-interface";
import { auth } from "@/lib/auth";

export default async function ChatPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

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

        <ChatInterface />
      </main>
    </div>
  );
}
