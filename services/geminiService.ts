
import { GoogleGenAI } from "@google/genai";

// Assume API_KEY is set in the environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this example, we'll proceed, but API calls will fail without a key.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateFoodDescription = async (foodName: string): Promise<string> => {
  if (!API_KEY) {
    return `توضیحی جذاب برای ${foodName} که توسط هوش مصنوعی تولید شده است.`;
  }
  try {
    const prompt = `یک توضیح کوتاه و جذاب برای غذای ایرانی "${foodName}" بنویس. این توضیح برای نمایش در منوی ناهار شرکت استفاده می‌شود. حداکثر دو جمله باشد.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating food description:", error);
    return `توضیحی برای ${foodName} یافت نشد. لطفاً بعداً تلاش کنید.`;
  }
};
