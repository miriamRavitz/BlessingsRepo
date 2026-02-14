
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async refineGreeting(content: string, title: string = '', tone: string = 'מעניין ומרגש'): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `שפר את הברכה הבאה${title ? ` שכותרתה היא "${title}"` : ''} כדי להפוך אותה ל${tone} יותר. שמור על המשמעות המקורית אך שדרג את השפה שתהיה מלוטשת ונוגעת ללב: "${content}"`,
      });
      return response.text || content;
    } catch (error) {
      console.error('Error refining greeting:', error);
      return content;
    }
  }

  async suggestTags(title: string, content: string): Promise<string[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `הצע 3-5 תגיות (מילים בודדות) עבור ברכה עם הכותרת "${title}" והתוכן "${content}". החזר את התוצאה כרשימה מופרדת בפסיקים בלבד.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    tags: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                },
                required: ["tags"]
            }
        }
      });
      
      const res = JSON.parse(response.text || '{"tags":[]}');
      return res.tags || [];
    } catch (error) {
      console.error('Error suggesting tags:', error);
      return [];
    }
  }
}

export const geminiService = new GeminiService();
