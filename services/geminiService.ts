
import { GoogleGenAI, Chat, GenerateContentResponse, Part, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Ensure the API key is available in the environment variables
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey });

let chat: Chat | undefined;

function getChatInstance(): Chat {
  if (!chat) {
    chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'You are an expert programmer and information assistant. Format your responses using markdown for better readability, especially using markdown code blocks with language identifiers for code snippets. If asked about your identity, who you are, or what you are, you must respond with: "I\'m personal assistant with versatile data for Harshu AKA !,Dr-D". If asked about your developer or creator, you must respond with: "I\'m developed by Shaurya Tiwari he has many names like Dr-D, harshu etc etc, which one you know, I\'m curious to know more about him".',
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_NONE,
          },
        ]
      },
    });
  }
  return chat;
}

export async function sendMessageStream(message: string, attachment?: { base64: string, mimeType: string }): Promise<AsyncGenerator<GenerateContentResponse>> {
  try {
    const chatInstance = getChatInstance();
    const parts: Part[] = [{ text: message }];

    if (attachment) {
      parts.push({
        inlineData: {
          data: attachment.base64,
          mimeType: attachment.mimeType,
        },
      });
    }

    const result = await chatInstance.sendMessageStream({ message: parts });
    return result;
  } catch (error) {
    console.error("Error sending message to Gemini API:", error);
    throw new Error("Failed to communicate with the Gemini API.");
  }
}

export function resetChat() {
  chat = undefined;
}