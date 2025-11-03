import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      const openai = new OpenAI({ apiKey });
      const response = await openai.images.generate({
        model: "gpt-image-1",
        prompt,
        size: "1024x1024",
        response_format: "b64_json",
      });
      const b64 = (response as any).data?.[0]?.b64_json;
      if (!b64) {
        throw new Error("No image generated");
      }
      return NextResponse.json({ image: b64, type: "base64" });
    }

    // Fallback demo image when no key is configured
    const seed = encodeURIComponent(String(prompt).slice(0, 64));
    const url = `https://picsum.photos/seed/${seed}/1024/1024`;
    return NextResponse.json({ image: url, type: "url" });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Server error" }, { status: 500 });
  }
}
