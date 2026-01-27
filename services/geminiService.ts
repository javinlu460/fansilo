import { GoogleGenAI } from "@google/genai";
import { EmotionType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getHealingWisdom = async (stressText: string, emotion: EmotionType): Promise<string> => {
  if (!apiKey) {
    return "（请配置 API Key 以获取定制建议）碎片已沉底，愿你的心也随之安定。";
  }

  const emotionContext = {
    anxiety: "用户感到焦虑和不安，需要镇定和安全感。",
    anger: "用户感到愤怒和烦躁，需要释放和降温。",
    sadness: "用户感到难过和低落，需要温暖和拥抱。"
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `用户刚刚“粉碎”了以下烦恼：“${stressText}”。
      用户当前的情绪状态是：${emotionContext[emotion]}。
      
      请给出一句简短、治愈、或者富有哲理的回复，帮助用户从这个特定的情绪中走出来。
      风格要素：
      1. 像老朋友一样温暖，或者像智者一样通透。
      2. 针对${emotion}的情绪特点进行安抚。
      3. 必须简短，50字以内。
      `,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "text/plain",
      }
    });

    return response.text || "深呼吸，感受当下的平静。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "烦恼已随风散去，此刻只需关注呼吸。";
  }
};