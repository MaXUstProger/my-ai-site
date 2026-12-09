process.loadEnvFile(".env.local");

const apiKey = process.env.OPENROUTER_API_KEY?.trim();
const model = process.env.OPENROUTER_MODEL?.trim() || "openrouter/free";

if (!apiKey) {
  throw new Error(
    "Переменная OPENROUTER_API_KEY не найдена в файле .env.local.",
  );
}

if (model !== "openrouter/free" && !/^[\w.-]+\/[\w.-]+:free$/.test(model)) {
  throw new Error("Выберите openrouter/free или модель с суффиксом :free.");
}

const response = await fetch(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: "Ответь одним словом: привет",
        },
      ],
      max_tokens: 256,
      provider: { max_price: { prompt: 0, completion: 0, request: 0 } },
    }),
    signal: AbortSignal.timeout(30_000),
  },
);

console.log(`HTTP-статус: ${response.status}`);

if (!response.ok) {
  throw new Error(`OpenRouter вернул HTTP ${response.status}.`);
}

const responseData = await response.json().catch(() => {
  throw new Error("Не удалось прочитать JSON-ответ OpenRouter.");
});

const choice = responseData?.choices?.[0];
const answer = choice?.message?.content;

const safeText = (value) => typeof value === "string"
  ? value.replaceAll(apiKey, "[скрыто]")
  : "Не указано";
console.log("Модель:", safeText(responseData?.model));
console.log("Причина завершения:", safeText(choice?.finish_reason));

console.log("Использование токенов:", {
  prompt: typeof responseData?.usage?.prompt_tokens === "number" ? responseData.usage.prompt_tokens : undefined,
  completion: typeof responseData?.usage?.completion_tokens === "number" ? responseData.usage.completion_tokens : undefined,
});

console.log(
  "Ответ модели:",
  typeof answer === "string" && answer.trim()
    ? safeText(answer)
    : "Ответ модели отсутствует.",
);
