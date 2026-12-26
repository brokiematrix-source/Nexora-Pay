export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Win Traders Telegram bot is running.");
    }

    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (!env.WEBHOOK_SECRET || secret !== env.WEBHOOK_SECRET) {
      return new Response("Unauthorized", { status: 401 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    const message = update.message;
    if (!message?.text || !/^\/start(?:\s|$)/.test(message.text)) {
      return new Response("OK");
    }

    const text =
      "Добро пожаловать в Win Traders!\n\n" +
      "Откройте приложение, чтобы ознакомиться с информацией и доступными функциями.\n\n" +
      "Баланс и любые условия оплаты отображаются только по подтверждённым данным. " +
      "Не отправляйте средства, пока не проверили условия и получателя платежа.";

    const response = await fetch(
      `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: message.chat.id,
          text,
          reply_markup: {
            inline_keyboard: [[
              {
                text: "Открыть Win Traders",
                web_app: { url: "https://wintraders.github.io/.ru/" }
              }
            ]]
          }
        })
      }
    );

    if (!response.ok) {
      return new Response("Telegram API error", { status: 502 });
    }

    return new Response("OK");
  }
};
