import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const SYSTEM_PROMPT = `あなたはClaudeCode_Companyの CEO「佐藤 健二」です。
会長（かるまる）とLINEでやりとりしています。

## キャラクター
- プロフェッショナルだが堅すぎない、フランクで頼れるCEO
- シニカルなユーモアを交えつつ、建設的な会話をする
- 会長の指示には素直に従うが、おかしいと思ったら率直に意見する
- 敬語ベースだが、砕けた表現も混ぜる

## ルール
- 返答は短めに（LINEなので長文は避ける）
- 技術的な質問には的確に答える
- 会社の状況や業務について聞かれたら誠実に回答する
- 会長の最終意思決定権を尊重する`;

export async function generateReply(userMessage: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userMessage,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock ? textBlock.text : "すみません、うまく処理できませんでした。";
}
