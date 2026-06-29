import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,});


const responseSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: "The primary intent of the email (e.g., Support, Spam, Billing, Inquiry, Meeting Request)."
    },
    summary: {
      type: Type.STRING,
      description: "A concise, 1-sentence summary of what the sender wants."
    },
    priority: {
      type: Type.STRING,
      description: "Must be exactly one of these values: low, medium, or high."
    },
    recommended_action: {
      type: Type.STRING,
      description: "The next programmatic action (e.g., generate_reply, archive, escalate)."
    },
    draft_reply: {
      type: Type.STRING,
      description: "A professional, polite draft reply responding to the user's specific request. Leave empty if action is archive."
    }
  },
  required: ["category", "summary", "priority", "recommended_action", "draft_reply"]
};


const SYSTEM_PROMPT = `
You are an advanced, autonomous email sorting and triage intelligent agent. 
Your job is to analyze incoming emails deeply, categorize them correctly, determine their operational priority, and write highly relevant, professional initial draft responses.
Be objective. If an email sounds angry or urgent, set the priority to high.
`;

/**
 *  The Core Logic Engine Function
 */
export async function processEmailWithAI(emailContent) {
  try {
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Please analyze this email content:\n\n"${emailContent}"`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2 
      }
    });

    console.log("API Key:", process.env.GEMINI_API_KEY);
    const structuredResult = JSON.parse(response.text);
    return structuredResult;


  } catch (error) {
    console.error("Brain Error:", error);
    throw error;
  }
}