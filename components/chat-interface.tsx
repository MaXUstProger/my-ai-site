"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

type ConversationSummary = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(data: unknown, fallback: string) {
  return isRecord(data) && typeof data.error === "string"
    ? data.error
    : fallback;
}

function parseConversationList(data: unknown): ConversationSummary[] | null {
  if (!Array.isArray(data)) {
    return null;
  }

  const conversations: ConversationSummary[] = [];

  for (const item of data) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.title !== "string" ||
      typeof item.createdAt !== "string" ||
      typeof item.updatedAt !== "string"
    ) {
      return null;
    }

    conversations.push({
      id: item.id,
      title: item.title,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  }

  return conversations;
}

function parseConversation(
  data: unknown,
): { id: string; messages: ChatMessage[] } | null {
  if (
    !isRecord(data) ||
    typeof data.id !== "string" ||
    !Array.isArray(data.messages)
  ) {
    return null;
  }

  const messages: ChatMessage[] = [];

  for (const item of data.messages) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" ||
      typeof item.createdAt !== "string"
    ) {
      return null;
    }

    messages.push({
      id: item.id,
      role: item.role,
      content: item.content,
      createdAt: item.createdAt,
    });
  }

  return { id: data.id, messages };
}

export function ChatInterface() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const listRequestRef = useRef<AbortController | null>(null);
  const conversationRequestRef = useRef<AbortController | null>(null);

  const loadConversation = useCallback(async (id: string) => {
    conversationRequestRef.current?.abort();

    const controller = new AbortController();
    conversationRequestRef.current = controller;
    setConversationId(id);
    setMessages([]);
    setError("");
    setIsLoadingConversation(true);

    try {
      const response = await fetch(`/api/conversations/${encodeURIComponent(id)}`, {
        signal: controller.signal,
      });
      const data: unknown = await response.json();

      if (conversationRequestRef.current !== controller) {
        return;
      }

      if (!response.ok) {
        setError(getErrorMessage(data, "Не удалось загрузить диалог."));
        return;
      }

      const conversation = parseConversation(data);

      if (!conversation || conversation.id !== id) {
        setError("Сервер вернул некорректный ответ.");
        return;
      }

      setMessages(conversation.messages);
    } catch (requestError) {
      if (
        requestError instanceof Error &&
        requestError.name === "AbortError"
      ) {
        return;
      }

      if (conversationRequestRef.current === controller) {
        setError("Не удалось связаться с сервером.");
      }
    } finally {
      if (conversationRequestRef.current === controller) {
        conversationRequestRef.current = null;
        setIsLoadingConversation(false);
      }
    }
  }, []);

  const loadConversations = useCallback(
    async (options?: { openNewest?: boolean; prioritizeId?: string }) => {
      listRequestRef.current?.abort();

      const controller = new AbortController();
      listRequestRef.current = controller;
      setIsLoadingConversations(true);

      try {
        const response = await fetch("/api/conversations", {
          signal: controller.signal,
        });
        const data: unknown = await response.json();

        if (listRequestRef.current !== controller) {
          return;
        }

        if (!response.ok) {
          setError(getErrorMessage(data, "Не удалось загрузить историю."));
          return;
        }

        const loadedConversations = parseConversationList(data);

        if (!loadedConversations) {
          setError("Сервер вернул некорректный ответ.");
          return;
        }

        const prioritizedId = options?.prioritizeId;
        const orderedConversations = prioritizedId
          ? [
              ...loadedConversations.filter((item) => item.id === prioritizedId),
              ...loadedConversations.filter((item) => item.id !== prioritizedId),
            ]
          : loadedConversations;

        setConversations(orderedConversations);

        if (options?.openNewest && orderedConversations[0]) {
          void loadConversation(orderedConversations[0].id);
        }
      } catch (requestError) {
        if (
          requestError instanceof Error &&
          requestError.name === "AbortError"
        ) {
          return;
        }

        if (listRequestRef.current === controller) {
          setError("Не удалось связаться с сервером.");
        }
      } finally {
        if (listRequestRef.current === controller) {
          listRequestRef.current = null;
          setIsLoadingConversations(false);
        }
      }
    },
    [loadConversation],
  );

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void loadConversations({ openNewest: true });
    }, 0);

    return () => {
      window.clearTimeout(initialLoad);
      const listRequest = listRequestRef.current;
      const conversationRequest = conversationRequestRef.current;

      listRequestRef.current = null;
      conversationRequestRef.current = null;
      listRequest?.abort();
      conversationRequest?.abort();
    };
  }, [loadConversations]);

  function handleNewConversation() {
    if (isSending || isLoadingConversations) {
      return;
    }

    conversationRequestRef.current?.abort();
    conversationRequestRef.current = null;
    setConversationId(null);
    setMessages([]);
    setInput("");
    setError("");
    setIsLoadingConversation(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSending || isLoadingConversation || isLoadingConversations) {
      return;
    }

    const message = input.trim();

    setError("");

    if (!message) {
      setError("Введите сообщение.");
      return;
    }

    if (message.length > 2_000) {
      setError("Сообщение не должно превышать 2000 символов.");
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          conversationId,
        }),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        setError(getErrorMessage(data, "Не удалось отправить сообщение."));
        return;
      }

      if (
        !isRecord(data) ||
        typeof data.conversationId !== "string" ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        setError("Сервер вернул некорректный ответ.");
        return;
      }

      const reply = data.reply;
      const newConversationId = data.conversationId;
      const responseTime = Date.now();

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `user-${newConversationId}-${responseTime}`,
          role: "user",
          content: message,
        },
        {
          id: `assistant-${newConversationId}-${responseTime}`,
          role: "assistant",
          content: reply,
        },
      ]);
      setConversationId(newConversationId);
      setInput("");
      await loadConversations({ prioritizeId: newConversationId });
    } catch {
      setError("Не удалось связаться с сервером. Попробуйте ещё раз.");
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const isInputDisabled =
    isSending || isLoadingConversation || isLoadingConversations;

  return (
    <div className="mt-8 grid flex-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-zinc-900/50 p-4 lg:max-h-[calc(100vh-13rem)]">
        <button
          type="button"
          onClick={handleNewConversation}
          disabled={isSending || isLoadingConversations}
          className="rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold transition-colors hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Новый диалог
        </button>

        <div className="mt-4 max-h-48 space-y-2 overflow-y-auto lg:max-h-none lg:flex-1">
          {isLoadingConversations && conversations.length === 0 ? (
            <p className="px-3 py-4 text-sm text-zinc-500">
              Загружаем историю...
            </p>
          ) : conversations.length === 0 ? (
            <p className="px-3 py-4 text-sm leading-6 text-zinc-500">
              Сохранённых диалогов пока нет.
            </p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => void loadConversation(conversation.id)}
                disabled={isSending}
                aria-current={
                  conversationId === conversation.id ? "true" : undefined
                }
                className={`w-full truncate rounded-xl px-3 py-3 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  conversationId === conversation.id
                    ? "bg-violet-400/15 text-violet-200"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
                title={conversation.title}
              >
                {conversation.title}
              </button>
            ))
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <section
          aria-live="polite"
          className="flex min-h-96 flex-1 rounded-2xl border border-white/10 bg-zinc-900/50 p-5 sm:p-8"
        >
          {isLoadingConversation ? (
            <p className="m-auto text-sm text-zinc-400">
              Загружаем сообщения...
            </p>
          ) : messages.length === 0 && !isSending ? (
            <div className="m-auto max-w-md text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-400/10 text-2xl text-violet-300">
                ✦
              </div>
              <h2 className="mt-5 text-xl font-semibold">
                Начните новый диалог
              </h2>
              <p className="mt-3 leading-7 text-zinc-400">
                Напишите сообщение, и ответ AI появится в этой области.
              </p>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-4">
              {messages.map((chatMessage) => (
                <div
                  key={chatMessage.id}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
                    chatMessage.role === "user"
                      ? "ml-auto bg-violet-500 text-white"
                      : "mr-auto border border-white/10 bg-zinc-800 text-zinc-200"
                  }`}
                >
                  {chatMessage.content}
                </div>
              ))}

              {isSending && (
                <div className="mr-auto rounded-2xl border border-white/10 bg-zinc-800 px-4 py-3 text-sm text-zinc-400">
                  AI готовит ответ...
                </div>
              )}
            </div>
          )}
        </section>

        <form
          onSubmit={handleSubmit}
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/80 p-3 sm:flex-row"
        >
          <label htmlFor="message" className="sr-only">
            Сообщение
          </label>
          <input
            id="message"
            name="message"
            type="text"
            autoComplete="off"
            placeholder="Введите сообщение..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={2_000}
            disabled={isInputDisabled}
            className="min-w-0 flex-1 rounded-xl bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:ring-1 focus:ring-violet-400/60 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isInputDisabled || !input.trim()}
            aria-busy={isSending}
            className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold transition-colors hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSending ? "Отправляем..." : "Отправить"}
          </button>
        </form>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
