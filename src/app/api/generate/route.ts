import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { announcementType, companyName, keyFacts, spokespersonQuote, supportingData, contactName, contactEmail } = await req.json();
    if (!announcementType || !companyName || !keyFacts) {
      return NextResponse.json({ error: "Announcement type, company name, and key facts are required." }, { status: 400 });
    }

    const prompt = `You are an expert PR copywriter. Write a professional AP-style press release for:

**Company Name:** ${companyName}
**Announcement Type:** ${announcementType}
**Key Facts & Details:** ${keyFacts}
**Spokesperson Quote:** ${spokespersonQuote || "Please craft an appropriate placeholder quote."}
**Supporting Data / Statistics:** ${supportingData || "None provided"}
**Media Contact:** ${contactName || "PR Contact"} | ${contactEmail || "press@company.com"}

Format the press release as:
- FOR IMMEDIATE RELEASE at the top
- Location/City, Date
- Compelling HEADLINE (under 100 characters, maximum impact)
- Subheadline (one sentence expanding on the headline)
- DATELINE (city, date)
- LEDE paragraph (5 Ws — who, what, when, where, why — in 25 words or less)
- BODY (2-3 additional paragraphs with quotes, data, context)
- BOILERPLATE paragraph (about the company, 50-75 words)
- ### (traditional end marker)
- MEDIA CONTACT block

Make it journalist-ready: compelling lede, no marketing speak, active voice, short paragraphs. Include a suggested distribution list recommendation at the end.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const result = completion.choices[0]?.message?.content || "Failed to generate press release.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
