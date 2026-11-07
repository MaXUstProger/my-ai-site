"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    if (isLoading) {
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const { error: signOutError } = await authClient.signOut();

      if (signOutError) {
        setError(signOutError.message || "Не удалось выйти из аккаунта.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Не удалось связаться с сервером.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoading}
        aria-busy={isLoading}
        className="text-sm text-zinc-400 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Выходим..." : "Выйти"}
      </button>

      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full mt-2 w-max max-w-64 text-right text-xs text-red-300"
        >
          {error}
        </p>
      )}
    </div>
  );
}
