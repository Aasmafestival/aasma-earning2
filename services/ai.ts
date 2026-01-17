import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini
// Note: In a real production app, API calls should be proxied through a backend to hide the key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const verifyTaskCompliance = async (
  taskTitle: string,
  taskTerms: string,
  userProof: string
): Promise<{ valid: boolean; reason: string }> => {
  try {
    const model = "gemini-3-flash-preview";
    
    const prompt = `
      You are an AI Compliance Officer for a task earning website.
      
      Task Title: "${taskTitle}"
      Task Terms: "${taskTerms}"
      User's Proof/Input: "${userProof}"
      
      Determine if the user's input reasonably proves they engaged with the task or followed instructions.
      If the user input is gibberish, irrelevant, or clearly fake, mark as invalid.
      
      Respond in JSON format:
      {
        "valid": boolean,
        "reason": "short explanation of why accepted or rejected"
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            valid: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    
    return { valid: false, reason: "AI could not generate a response." };

  } catch (error) {
    console.error("AI Verification Failed:", error);
    // Fallback: If AI fails (e.g. network), we might want to default to true or strict false.
    // For security, strict false is safer, but for UX, we might allow it.
    // Here we return false to ensure terms are met.
    return { valid: false, reason: "Verification service unavailable. Please try again." };
  }
};
