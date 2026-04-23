const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const HEALTH_SYSTEM_PROMPT = "You are HealthBot...";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{role: 'user', parts: [{text: 'Tips for better sleep?'}]}],
      config: {
        systemInstruction: HEALTH_SYSTEM_PROMPT,
        maxOutputTokens: 200,
      }
    });
    console.log("RESPONSE TEXT:", response.text);
    console.log("FULL RESPONSE:", JSON.stringify(response, null, 2));
  } catch(e) {
    console.error("ERROR:", e);
  }
}
test();
