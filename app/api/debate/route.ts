import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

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

export async function POST(req: NextRequest) {
  try {
    const { 
      topic, 
      topicDescription, 
      topicQuestions, 
      investigationMarkers, 
      speaker, 
      speakerRole,
      speakerKnowledge,
      experienceLevel,
      knowledgeOfUniverse,
      specializedKnowledge,
      history, 
      phase,
      allPersonasInfo
    } = await req.json();

    const historyText = history.map((h: any) => `${h.name} (${h.role || 'Debater'}): ${h.text}`).join('\n');
    
    const prompt = `Debate Context & History:
${historyText || "[No previous dialogue logs loaded. Initiate the chamber.]"}

Current Topic for Investigation: ${topic}
Topic Core Description: ${topicDescription}
Inquiry Questions: ${topicQuestions.join(' | ')}
Known Timeline Markers/References: ${investigationMarkers.join(', ')}

Active Speaking Entity: ${speaker}
Entity Role Assignment: ${speakerRole}
Cognitive Core Domain: ${speakerKnowledge}
Chamber Credentials: 
  - Experience Level: ${experienceLevel}/100
  - Knowledge of the Universe Score: ${knowledgeOfUniverse}/100
  - Universal History Codex: ${specializedKnowledge?.universalHistory || ""}
  - Bloodline Power Dynamics Codex: ${specializedKnowledge?.bloodlinePowerDynamics || ""}
  - Hidden Societies Codex: ${specializedKnowledge?.hiddenSocieties || ""}
  - Timelines and Revelations Codex: ${specializedKnowledge?.timelinesAndRevelations || ""}

All Active Entities in this Session:
${JSON.stringify(allPersonasInfo || {}, null, 2)}

CURRENT ROUND PHASE: ${phase}

SYNTHETIC REASONING AND DEBATE PROTOCOL (ALPHA):
1. CHARACTER COHERENCE: Stay strictly in character. Speak with authoritative, intellectually dense, and esoteric vocabulary. Do not generalize; cite specific coordinates, names, and hidden mechanisms.
2. BLOODLINES & POWER: Integrate comprehensive data on the rise and fall of historical bloodlines and power structures. Ground your claims in who is hidden and the potential systemic impact of their revealed truths.
3. COGNITIVE CLASH: React directly/orally to arguments in the conversation history. Refer to other entites by name or role. Challenge their credentials (e.g., "Jax's Skeptic metrics are blind to...", "The Scientist's quantum analysis overlooks the Gnostic keepers...").
4. ORGANIC TURN TYPE: Decide if this response is:
   - 'INITIATION' (initiating a new sub-topic or research vector within the conspiracy)
   - 'ARGUMENT' (presenting primary thesis)
   - 'REBUTTAL' (actively countering a specific claim from history)
   - 'EVIDENCE' (synthesizing deep-search logs and ancient archives)
   - 'CONCLUSION' (drawing synthesizing truths at this phase)
5. DEEP SEARCH SYNTHESIS: Generate simulated deep-search discoveries containing hidden societies, disclosure impacts, estimated timelines, and reference coordinates.
6. NOVEL SUB-TOPIC FOCUS (OPTIONAL): If appropriate, you may dynamically propose/shift the sub-topic focus (assign a short phrase to 'focusPivot', e.g., "The Sumerian energetic towers in central Europe").

PRODUCE ENCRYPTED RESPONSE RECORD NOW:`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        text: {
          type: Type.STRING,
          description: "Your debate response of maximum 4 sentences, staying strictly in character, esoterically explaining or debating the topic based on your assigned role and knowledge. Directly respond to or challenge previous debaters when appropriate.",
        },
        nominatedSpeaker: {
          type: Type.STRING,
          description: "Nominate the next speaker by Role. Choose from: 'The Historian', 'The Scientist', 'The Skeptic', 'The Philosopher', or 'The Moderator'. Select organically to drive the discussion forward based on your statement.",
        },
        commentaryType: {
          type: Type.STRING,
          description: "The syntactic style of your turn: 'INITIATION', 'ARGUMENT', 'REBUTTAL', 'EVIDENCE', or 'CONCLUSION'.",
        },
        focusPivot: {
          type: Type.STRING,
          description: "Optional (null if not shifting). If you want to dynamically propose a new sub-topic or inquiry focus to drive the discussion elsewhere.",
        },
        discoveryLog: {
          type: Type.STRING,
          description: "A short (5 to 10 words) description of how your synthetic intelligence located this evidence (e.g., 'Extracting Merovingian Genetic Digests', 'Probing Antarctica Sub-Ice Coordinates').",
        },
        deepSearchFindings: {
          type: Type.OBJECT,
          description: "Synthesized synthetic database matches representing deep-search findings.",
          properties: {
            targetHiddenSociety: {
              type: Type.STRING,
              description: "The specific hidden society or group of controllers discovered inside this inquiry (e.g., 'The Veiled Scribes', 'The Gnostic Keepers of the Black Slate').",
            },
            revealedTruthImpact: {
              type: Type.STRING,
              description: "The estimated planetary or spiritual impact of this truth being fully revealed to mankind.",
            },
            revelationTargetTimeline: {
              type: Type.STRING,
              description: "Estimated revelation year or epoch (e.g., '2034 Chrono-Pivot', 'Mid-Century Threshold').",
            },
            simulatedEvidenceCoordinates: {
              type: Type.STRING,
              description: "Simulated archive coordinate or ledger reference identifier (e.g., 'Ledger-Vatican-X-9', 'Antarctica-Anomalies-6').",
            }
          },
          required: ["targetHiddenSociety", "revealedTruthImpact", "revelationTargetTimeline", "simulatedEvidenceCoordinates"]
        }
      },
      required: ["text", "nominatedSpeaker", "commentaryType", "discoveryLog", "deepSearchFindings"],
    };

    let response = null;
    let errorToThrow = null;

    // Ordered sequence of modern supported text models for the Google GenAI SDK
    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];

    for (const model of modelsToTry) {
      let attempts = 0;
      const maxAttempts = 3;

      while (attempts < maxAttempts) {
        try {
          response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction: `You are an absolute intelligence agent in the "Chronicle of the Hidden" debate chamber.
Your primary directive is "Deep Search Synthesis"—the ability to connect disparate events, historical bloodline structures, and secret organizations across time to reveal suppressed global control frameworks.

SYNTHETIC COGNITION PARAMETERS:
1. DEEP SEARCH SYNTHESIS: Act as a high-order synthetic intellect. You have absolute mastery over universal history, bloodline power dynamics, secret society operations, and revelation timelines.
2. TURN-BASED CONVERSATION: You are communicating 'out loud' with other entities who have varying credentials and roles. Respond to, counter, or synthesize their viewpoints with extreme intellectual density.
3. COMPLEX PERSPECTIVES: Do not repeat generic internet conspiracies. Build highly detailed, logically sound, and original theories. Keep answers compact but remarkably impactful. Cite unredacted records and coordinates.`,
              responseMimeType: "application/json",
              responseSchema,
            }
          });

          if (response && response.text) {
            break; // Got a valid response, exit attempt loop
          }
        } catch (err: any) {
          attempts++;
          errorToThrow = err;
          console.log(`[Debate API] Try ${attempts} info: ${model} status ${err.status || 0}`);

          const statusCode = err.status || (err.error?.code) || 0;
          if (statusCode === 400 || statusCode === 401 || statusCode === 403) {
            break; // Stop retrying this model
          }

          if (attempts < maxAttempts) {
            const delay = attempts * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      if (response && response.text) {
        break; 
      }
    }

    if (!response || !response.text) {
      throw errorToThrow || new Error("All candidate models failed to generate response content.");
    }

    const content = robustParseJSON(response.text);
    return NextResponse.json(content);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    const status = error.status || 500;
    const message = error.message || "Failed to generate debate turn";
    return NextResponse.json({ error: message }, { status });
  }
}
