
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { QuizResponse, SyncAnalysis } from "../types";
import { QUESTIONS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeMindBrainSync(responses: QuizResponse): Promise<SyncAnalysis> {
  const scoreDetails = QUESTIONS.map(q => ({
    question: q.text,
    category: q.category,
    responseValue: responses[q.id],
    maxPossible: 4
  }));

  const prompt = `
    Analyze this Mind-o-meter diagnostic. 
    Data: ${JSON.stringify(scoreDetails)}
    
    The user is looking to understand their Mind-Brain Sync.
    Mind = The "Software" (Consciousness, will, emotions).
    Brain = The "Hardware" (Neurons, chemical pathways, grey matter).
    
    Provide a detailed JSON response explaining:
    1. The syncPercentage (0-100).
    2. A status title.
    3. relationshipExplanation: A deep philosophical/scientific explanation of the relation between THEIR mind and brain based on results.
    4. cognitiveProfile: Their current mental archetype.
    5. recoveryStrategies: 4 specific actionable items with title, description, and a clear action.
    6. brainRegionFocus: A single string naming a brain region (e.g., 'Prefrontal Cortex', 'Amygdala') that needs most attention.
    7. scientificContext: A short paragraph on neuro-sync science.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          syncPercentage: { type: Type.NUMBER },
          status: { type: Type.STRING },
          relationshipExplanation: { type: Type.STRING },
          cognitiveProfile: { type: Type.STRING },
          recoveryStrategies: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                action: { type: Type.STRING }
              }
            }
          },
          scientificContext: { type: Type.STRING },
          brainRegionFocus: { type: Type.STRING }
        },
        required: ["syncPercentage", "status", "relationshipExplanation", "cognitiveProfile", "recoveryStrategies", "scientificContext", "brainRegionFocus"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateAnalysisSpeech(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this diagnosis in a calm, professional, and empathetic clinical voice: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");
  return base64Audio;
}
