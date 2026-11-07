process.loadEnvFile(".env.local");

const apiKey = process.env.OPENROUTER_API_KEY;
const model = process.env.OPENROUTER_MODEL || "openrouter/free";

if (!apiKey) {
  throw new Error(
    "Переменная OPENROUTER_API_KEY не найдена в файле .env.local.",
  );
}

const response = await fetch(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    method: "POST",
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
    }),
  },
);

console.log(`HTTP-статус: ${response.status} ${response.statusText}`);

const responseText = await response.text();
let responseData;

try {
  responseData = JSON.parse(responseText);
} catch {
  responseData = null;
}

if (!response.ok) {
  const errorMessage =
    responseData?.error?.message || responseText || "Неизвестная ошибка OpenRouter.";

  throw new Error(`Ошибка OpenRouter: ${errorMessage}`);
}

const choice = responseData?.choices?.[0];
const answer = choice?.message?.content;

console.log("Модель:", responseData?.model ?? "Не указана");
console.log("Причина завершения:", choice?.finish_reason ?? "Не указана");

console.log("Использование токенов:", {
  prompt: responseData?.usage?.prompt_tokens,
  completion: responseData?.usage?.completion_tokens,
});

console.log(
  "Ответ модели:",
  typeof answer === "string" && answer.trim()
    ? answer
    : "Ответ модели отсутствует.",
);