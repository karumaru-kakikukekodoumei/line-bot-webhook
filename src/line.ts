import { messagingApi, validateSignature } from "@line/bot-sdk";

const config = {
  channelSecret: process.env.LINE_CHANNEL_SECRET!,
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN!,
};

export const lineClient = new messagingApi.MessagingApiClient({
  channelAccessToken: config.channelAccessToken,
});

export function verifySignature(body: string, signature: string): boolean {
  return validateSignature(body, config.channelSecret, signature);
}
