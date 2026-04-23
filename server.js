require('dotenv').config();
console.log("Starting server...");
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
const path = require('path');

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const HEALTH_SYSTEM_PROMPT = `You are HealthBot, a compassionate AI health consultant. You:
- Provide general health information and wellness guidance
- Help users understand symptoms
- Offer mental health and stress management tips
- Give nutrition and lifestyle advice
- ALWAYS recommend consulting a real doctor for serious issues
- For emergencies (chest pain, difficulty breathing), direct to call 112 immediately`;

app.post('/api/chat', async (req, res) => {
  console.log("API called",req.body);
  try {
    // Convert frontend messages (role: user/assistant, content: string) to Gemini format
    const geminiMessages = req.body.messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: geminiMessages,
      config: {
        systemInstruction: HEALTH_SYSTEM_PROMPT,
        maxOutputTokens: 1000,
      }
    });

    res.json({ reply: response.text });

  } catch (error) {
    console.error("Gemini API Error:", error.message);
    
    // Provide a mock fallback response tailored to the user's query
    const lastMessage = req.body.messages[req.body.messages.length - 1]?.content?.toLowerCase() || "";
    
    let tip = "Drink plenty of water, get 8 hours of sleep, and take time to reduce stress!";
    if (lastMessage.includes("headache")) {
      tip = "For a headache, try drinking a large glass of water, resting in a quiet dark room, and applying a cold or warm compress to your head or neck. If it persists, consider over-the-counter pain relievers like Ibuprofen or consult a doctor.";
    } else if (lastMessage.includes("sleep")) {
      tip = "For better sleep, try to maintain a consistent sleep schedule. Avoid screens and caffeine at least an hour before bed, and make sure your room is cool and dark. Reading a book or meditating can also help you wind down.";
    } else if (lastMessage.includes("stress")) {
      tip = "To reduce stress naturally, try practicing deep breathing exercises (like the 4-7-8 method), going for a 20-minute walk outside, or listening to calming music. Regular exercise and adequate sleep are also proven to lower cortisol levels.";
    } else if (lastMessage.includes("immunit") || lastMessage.includes("food") || lastMessage.includes("diet")) {
      tip = "To boost your immunity, focus on a diet rich in fruits, vegetables, and whole grains. Foods high in Vitamin C (like citrus fruits and bell peppers), zinc (like nuts and seeds), and probiotics (like yogurt) are excellent choices.";
    }

    const mockReply = `*(Simulated Mode)*\n\nHere are some tips based on your question:\n${tip}\n\n⚠️ *Always remember to consult a real doctor for any serious or persistent symptoms.*`;
    res.json({ reply: mockReply });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});