import { GoogleGenerativeAI } from "@google/generative-ai";
import { kv } from "@vercel/kv";
import { NextResponse } from 'next/server';

export async function GET() {
  // This fetches all saved ideas from the database
  const keys = await kv.keys('idea:*');
  if (keys.length === 0) return NextResponse.json([]);
  
  const ideas = await kv.mget(...keys);
  // Sort ideas so the newest ones show up first
  const sorted = ideas.sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json(sorted);
}

export async function POST(request) {
  const { topic } = await request.json();
  
  // 1. Ask Google Gemini to generate an idea
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  const result = await model.generateContent(
    `Generate a single, short, creative idea for: ${topic}`
  );
  const ideaText = result.response.text();

  // 2. Save the result to the shared Vercel Database
  const id = `idea:${Date.now()}`;
  await kv.set(id, { 
    topic, 
    idea: ideaText, 
    createdAt: Date.now() 
  });

  return NextResponse.json({ idea: ideaText });
}