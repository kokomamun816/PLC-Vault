import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const AIService = {
  /**
   * Generates an image based on a prompt using Gemini
   */
  generateImage: async (prompt: string): Promise<string> => {
    console.log(`[AIService] Generating image for prompt: ${prompt}`);
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          },
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          return `data:image/png;base64,${base64EncodeString}`;
        }
      }

      throw new Error("No image part found in AI response");
    } catch (error) {
      console.error("[AIService] Image generation failed:", error);
      throw error;
    }
  }
};
