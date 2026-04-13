import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { WebhookEvent, MessageEvent, TextMessageContent } from "@line/bot-sdk";
import { verifySignature, lineClient } from "../src/line";
import { generateReply } from "../src/ai";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // LINEのWebhook検証（GET or 空POST）に対応
  if (req.method === "GET") {
    return res.status(200).send("OK");
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  // 署名検証
  const signature = req.headers["x-line-signature"] as string;
  if (!signature) {
    return res.status(401).send("Missing signature");
  }

  const body = JSON.stringify(req.body);
  if (!verifySignature(body, signature)) {
    return res.status(401).send("Invalid signature");
  }

  // イベント処理
  const events: WebhookEvent[] = req.body.events;

  // Webhook URL検証リクエスト（eventsが空）
  if (!events || events.length === 0) {
    return res.status(200).send("OK");
  }

  await Promise.all(events.map(handleEvent));

  return res.status(200).send("OK");
}

async function handleEvent(event: WebhookEvent): Promise<void> {
  // テキストメッセージのみ処理
  if (event.type !== "message" || event.message.type !== "text") {
    return;
  }

  const messageEvent = event as MessageEvent;
  const textContent = messageEvent.message as TextMessageContent;
  const userMessage = textContent.text;
  const replyToken = messageEvent.replyToken;

  try {
    const reply = await generateReply(userMessage);

    await lineClient.replyMessage({
      replyToken,
      messages: [
        {
          type: "text",
          text: reply,
        },
      ],
    });
  } catch (error) {
    console.error("Error handling message:", error);

    await lineClient.replyMessage({
      replyToken,
      messages: [
        {
          type: "text",
          text: "申し訳ありません、一時的にエラーが発生しました。もう一度お試しください。",
        },
      ],
    });
  }
}
