
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");

    // Защита от простых спам-ботов
    if (data.website) {
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true })
      };
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      throw new Error("Telegram credentials are missing");
    }

    const labels = {
      name: "Имя",
      age: "Возраст",
      contact: "Контакт",
      service: "Услуга",
      goal: "Цель",
      experience: "Опыт тренировок",
      location: "Место тренировок",
      frequency: "Частота тренировок",
      limitations: "Ограничения",
      comment: "Комментарий"
    };

    let message = "🏋️ НОВАЯ ЗАЯВКА С DANIL.PONOMAREV\n\n";

    for (const [key, label] of Object.entries(labels)) {
      const value = data[key];
      if (value) {
        message += `${label}: ${String(value)}\n`;
      }
    }

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error("Telegram delivery failed");
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Could not send application" })
    };
  }
};
