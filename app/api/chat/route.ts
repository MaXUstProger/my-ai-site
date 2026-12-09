import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MESSAGE_MAX_LENGTH = 2_000;
const OPENROUTER_TIMEOUT_MS = 30_000;

type ChatRole = "user" | "assistant";

type ChatMessage = {
  role: ChatRole;
  content: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatRole(role: string): role is ChatRole {
  return role === "user" || role === "assistant";
}

function getReply(response: unknown) {
  if (!isRecord(response) || !Array.isArray(response.choices)) {
    return null;
  }

  const firstChoice = response.choices[0];

  if (!isRecord(firstChoice) || !isRecord(firstChoice.message)) {
    return null;
  }

  const content = firstChoice.message.content;

  if (typeof content !== "string") {
    return null;
  }

  return content.trim() || null;
}

function createTitle(message: string) {
  const normalizedMessage = message.replace(/\s+/g, " ");

  return normalizedMessage.length > 60
    ? `${normalizedMessage.slice(0, 57)}...`
    : normalizedMessage;
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return Response.json({ error: "Требуется авторизация." }, { status: 401 });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Некорректный JSON." }, { status: 400 });
    }

    if (!isRecord(body)) {
      return Response.json({ error: "Некорректные входные данные." }, { status: 400 });
    }

    const rawMessage = body.message;
    const rawConversationId = body.conversationId;

    if (
      typeof rawMessage !== "string" ||
      !rawMessage.trim() ||
      rawMessage.length > MESSAGE_MAX_LENGTH
    ) {
      return Response.json(
        { error: "Сообщение должно содержать от 1 до 2000 символов." },
        { status: 400 },
      );
    }

    if (
      rawConversationId !== undefined &&
      rawConversationId !== null &&
      typeof rawConversationId !== "string"
    ) {
      return Response.json(
        { error: "conversationId должен быть строкой." },
        { status: 400 },
      );
    }

    const message = rawMessage.trim();
    const conversationId = rawConversationId ?? null;
    let existingConversationId: string | null = null;
    let history: ChatMessage[] = [];

    if (conversationId !== null) {
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId: session.user.id,
        },
        select: {
          id: true,
          messages: {
            where: {
              role: { in: ["user", "assistant"] },
            },
            orderBy: { createdAt: "desc" },
            take: 10,
            select: {
              role: true,
              content: true,
            },
          },
        },
      });

      if (!conversation) {
        return Response.json({ error: "Диалог не найден." }, { status: 404 });
      }

      existingConversationId = conversation.id;
      history = conversation.messages
        .reverse()
        .filter((item): item is ChatMessage => isChatRole(item.role));
    }

    const apiKey = process.env.OPENROUTER_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        { error: "Сервис AI не настроен." },
        { status: 500 },
      );
    }

    const model = process.env.OPENROUTER_MODEL?.trim() || "openrouter/free";
    if (model !== "openrouter/free" && !/^[\w.-]+\/[\w.-]+:free$/.test(model)) {
      return Response.json(
        { error: "В настройках сервера должна быть выбрана бесплатная модель OpenRouter." },
        { status: 500 },
      );
    }

    const signal = AbortSignal.timeout(OPENROUTER_TIMEOUT_MS);
    let openRouterData: unknown;

    try {
      const openRouterResponse = await fetch(OPENROUTER_URL, {
        method: "POST",
        redirect: "error",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [...history, { role: "user", content: message }],
          max_tokens: 1024,
          provider: { max_price: { prompt: 0, completion: 0, request: 0 } },
        }),
        signal,
      });

      if (openRouterResponse.status === 429) {
        return Response.json(
          { error: "Лимит бесплатных запросов исчерпан. Попробуйте позже." },
          { status: 429 },
        );
      }

      if (!openRouterResponse.ok) {
        return Response.json(
          { error: "Сервис AI вернул ошибку." },
          { status: 502 },
        );
      }

      openRouterData = await openRouterResponse.json();
    } catch (error) {
      if (signal.aborted) {
        return Response.json(
          { error: "Сервис AI не ответил вовремя." },
          { status: 504 },
        );
      }

      return Response.json(
        {
          error: error instanceof SyntaxError
            ? "Сервис AI вернул некорректный ответ."
            : "Не удалось получить ответ от сервиса AI.",
        },
        { status: 502 },
      );
    }

    const reply = getReply(openRouterData);

    if (!reply) {
      return Response.json(
        { error: "Сервис AI вернул пустой ответ." },
        { status: 502 },
      );
    }

    const savedConversationId = await prisma.$transaction(async (tx) => {
      let targetConversationId = existingConversationId;

      if (!targetConversationId) {
        const conversation = await tx.conversation.create({
          data: {
            title: createTitle(message),
            userId: session.user.id,
          },
          select: { id: true },
        });

        targetConversationId = conversation.id;
      }

      await tx.message.createMany({
        data: [
          {
            conversationId: targetConversationId,
            role: "user",
            content: message,
          },
          {
            conversationId: targetConversationId,
            role: "assistant",
            content: reply,
          },
        ],
      });

      return targetConversationId;
    });

    return Response.json({
      conversationId: savedConversationId,
      reply,
    });
  } catch {
    console.error("[API /api/chat] Внутренняя ошибка сервера.");
    return Response.json(
      { error: "Внутренняя ошибка сервера." },
      { status: 500 },
    );
  }
}
