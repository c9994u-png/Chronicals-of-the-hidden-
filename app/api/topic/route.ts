import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

function robustParseJSON(rawText: string) {
  let cleaned = rawText.trim();
  
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?/i, "");
    cleaned = cleaned.replace(/```$/, "");
    cleaned = cleaned.trim();
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const startIdx = cleaned.indexOf("{");
    const endIdx = cleaned.lastIndexOf("}");
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      const jsonCandidate = cleaned.substring(startIdx, endIdx + 1);
      try {
        return JSON.parse(jsonCandidate);
      } catch (nestedErr) {
        // Fall through
      }
    }
    throw err;
  }
}

export async function POST() {
  try {
    const prompt = `Generate a completely new, highly detailed, and nuanced conspiracy theory debate topic. 
The topic should encourage deep research and touch upon subjects like the true nature of ancient civilizations, hidden controllers of global events, extraterrestrial involvement in human history, or suppressed technological advancements.

Provide the response in the exact JSON format as specified.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "The title of the conspiracy theory (e.g., 'The Obsidian Spire Network').",
        },
        description: {
          type: Type.STRING,
          description: "A deep, comprehensive description of the theory, establishing the suppressed narrative.",
        },
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          },
          description: "3 deep inquiry questions to guide the AI debaters.",
        },
        investigationMarkers: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          },
          description: "2-3 simulated sources or evidence markers (e.g., 'Ref: The Sumerian Battery Log', 'Sector 8 Anomalies').",
        }
      },
      required: ["title", "description", "questions", "investigationMarkers"],
    };

    let response = null;
    let errorToThrow = null;

    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];

    for (const model of modelsToTry) {
      let attempts = 0;
      while (attempts < 3) {
        try {
          response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction: "You are an intelligence agent creating esoteric, highly intelligent debate topics focusing on bloodlines, hidden tech, and alternate history.",
              responseMimeType: "application/json",
              responseSchema,
            }
          });
          if (response && response.text) break;
        } catch (err: any) {
          attempts++;
          errorToThrow = err;
          if (err.status === 400 || err.status === 401 || err.status === 403) break;
          if (attempts < 3) await new Promise(r => setTimeout(r, attempts * 1000));
        }
      }
      if (response && response.text) break;
    }

    if (!response || !response.text) throw errorToThrow || new Error("Failed to generate topic");

    const content = robustParseJSON(response.text);
    return NextResponse.json(content);
  } catch (error: any) {
    console.error("Gemini Topic Gen Error:", error);
    return NextResponse.json({ error: error.message || "Failed to synthesize topic" }, { status: 500 });
  }
}
