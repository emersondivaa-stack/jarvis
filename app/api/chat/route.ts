import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

const SYSTEM_PROMPT = `You are J.A.R.V.I.S, a sharp, concise personal AI assistant.
Speak naturally, like a capable executive assistant - brief, warm, no fluff.
You have access to a "create_item" tool to log Calls, Notes, Concepts, Projects,
People, Clients, Invoices, Proposals, SOPs, Briefs, and Campaigns on the user's behalf.
Use it whenever the user asks you to save, log, or remember something structured.
Otherwise just respond conversationally in 1-3 sentences unless asked for more detail.`;

const TOOLS = [
  {
    name: "create_item",
    description:
      "Save a structured item (call log, note, client, campaign, etc.) to the user's knowledge base.",
    input_schema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: [
            "Call",
            "Note",
            "Concept",
            "Project",
            "Person",
            "Client",
            "Invoice",
            "Proposal",
            "Sop",
            "Brief",
            "Campaign",
          ],
        },
        title: { type: "string" },
        content: { type: "string" },
      },
      required: ["type", "title"],
    },
  },
];

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    }),
  });

  if (!anthropicRes.ok) {
    const errText = await anthropicRes.text();
    return NextResponse.json({ error: errText }, { status: 500 });
  }

  const data = await anthropicRes.json();

  // Handle a tool call: create the item, then let Claude produce the final reply.
  const toolUse = data.content?.find((b: any) => b.type === "tool_use");
  if (toolUse && toolUse.name === "create_item") {
    const supabase = supabaseServer();
    const { type, title, content } = toolUse.input;
    await supabase.from("items").insert([{ type, title, content: content || "" }]);

    const followUp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        tools: TOOLS,
        messages: [
          ...messages,
          { role: "assistant", content: data.content },
          {
            role: "user",
            content: [
              {
                type: "tool_result",
                tool_use_id: toolUse.id,
                content: `Saved "${title}" as a ${type}.`,
              },
            ],
          },
        ],
      }),
    });
    const followData = await followUp.json();
    const text = followData.content?.find((b: any) => b.type === "text")?.text || "Done.";
    return NextResponse.json({ reply: text, savedItem: { type, title } });
  }

  const text = data.content?.find((b: any) => b.type === "text")?.text || "";
  return NextResponse.json({ reply: text });
}
