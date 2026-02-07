import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GenerationResult, UserPreferences } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Use gemini-3-flash-preview as it supports both text and multimodal tasks reliably.
const SAFE_MODEL_NAME = 'gemini-3-flash-preview'; 

export const analyzeReel = async (
  frames: string[],
  manualTranscript: string
): Promise<AnalysisResult> => {
  try {
    const hasVisuals = frames.length > 0;

    const imageParts = frames.map((frame) => {
        // Strip the data:image/jpeg;base64, prefix
        const base64Data = frame.split(',')[1];
        return {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Data
            }
        }
    });

    let promptText = "";
    if (hasVisuals) {
        promptText = `
        You are an expert Instagram Reel Analyst for Anime content.
        Analyze these video frames. 
        ${manualTranscript ? `Here is the user-provided transcript/context: "${manualTranscript}"` : 'Extract any visible text (OCR) and infer the dialogue/audio context from the visual cues or subtitles.'}
        `;
    } else {
        // Fallback prompt for when no frames are available (Link mode without video file)
        promptText = `
        You are an expert Instagram Reel Analyst for Anime content.
        I am providing a transcript or description of a reel instead of the video itself.
        
        Context provided by user: "${manualTranscript}"
        
        Since you cannot see the video, infer the visual elements and emotions based on the context provided.
        `;
    }

    promptText += `
    Output a JSON object with:
    - summary: A visual summary of what happens (scene + emotions + characters + context).
    - emotions: List of detected emotions.
    - key_moments: List of key visual happenings.
    - searchable_keywords: 15-20 specific SEO keywords for an anime meme niche.
    - audience_fit: Who is this for?
    - content_category: e.g., 'Relatable Meme', 'Action Edit', 'Wholesome Moment'.
    - detected_text: All on-screen text you can read (or infer from context).
    - transcript: A summary of the spoken content or dialogue.
    `;

    const response = await ai.models.generateContent({
      model: SAFE_MODEL_NAME,
      contents: {
          parts: [...imageParts, { text: promptText }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.OBJECT,
           properties: {
             summary: { type: Type.STRING },
             emotions: { type: Type.ARRAY, items: { type: Type.STRING } },
             key_moments: { type: Type.ARRAY, items: { type: Type.STRING } },
             searchable_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
             audience_fit: { type: Type.STRING },
             content_category: { type: Type.STRING },
             detected_text: { type: Type.STRING },
             transcript: { type: Type.STRING },
           }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as AnalysisResult;
    }
    throw new Error("No response from analysis model");

  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to analyze video. Please try again.");
  }
};

export const generateCaptions = async (
  analysis: AnalysisResult,
  prefs: UserPreferences
): Promise<GenerationResult> => {
  try {
    const prompt = `
      CONTEXT:
      Summary: ${analysis.summary}
      Emotions: ${analysis.emotions.join(', ')}
      Key Moments: ${analysis.key_moments.join(', ')}
      Transcript: ${analysis.transcript}
      OCR Text: ${analysis.detected_text}
      Keywords: ${analysis.searchable_keywords.join(', ')}

      USER PREFERENCES:
      Tone: ${prefs.tone}
      Length: ${prefs.captionLength}
      Target Audience: ${prefs.targetAudience}
      Niche Keywords: ${prefs.nicheKeywords}

      STYLE REFERENCE (MIMIC THIS EXACT STRUCTURE & TONE):
      "A Interesting Fact You Might Like 🌊:

      We’ve all been there. You’re finally having a chill session, landing your shots, and enjoying the game. Then, the algorithm decides you’ve had too much fun and drops you into a lobby full of “Upper Moons” who haven't seen sunlight since 2022.

      The jump from a "normal lobby" to "tournament finals" is the ultimate gaming jumpscare. One minute you're Tanjiro practicing in the woods, the next you're staring down Kokushibo and Akaza without a sword."

      TASK:
      Write a high-performing Instagram caption for this video.
      
      MANDATORY STRUCTURE FOR EACH VARIATION:
      1. HEADLINE: A hooky, specific title line (e.g., "A Hard Truth About [Character] 💊", "POV: You Watch [Anime] 💀").
      2. BODY (Paragraph 1): A relatable scenario opening with phrases like "We've all been there", "Imagine this", or "POV:". Use specific Anime terms (e.g., "Upper Moons", "Chunin Exams", "Domain Expansion") to build trust.
      3. MICRO-INSIGHT (Paragraph 2): The punchline or deeper emotional realization. Connect the scenario to the user's feelings or a funny truth about the fandom.
      4. CTA: Short, growth-focused (Follow/Save/Share).
      5. HASHTAGS: 3-5 clusters.

      Output JSON with 3 variations (A, B, C) and analysis data.
    `;

    const response = await ai.models.generateContent({
      model: SAFE_MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                variations: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            label: { type: Type.STRING },
                            headline: { type: Type.STRING },
                            body: { type: Type.STRING },
                            micro_insight: { type: Type.STRING },
                            cta: { type: Type.STRING },
                            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                    }
                },
                primary_seo_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                performance_reasons: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as GenerationResult;
    }
    throw new Error("No response from caption generator");

  } catch (error) {
    console.error("Caption Gen Error:", error);
    throw new Error("Failed to generate captions.");
  }
};
