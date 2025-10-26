import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { OpenAI } from "openai";

dotenv.config();
const app = express();
const port = process.env.PORT || 3005;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1", // required for OpenRouter
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("✅ Server is alive"));

app.post("/chatbot", async (req, res) => {
  console.log("📩 Received request:", req.body);
  const { question } = req.body;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: question },
      ],
      max_tokens: 300,
    });

    res.send(response.choices[0].message.content);
  } catch (err) {
    console.error("🔥 OpenAI error:", err.message);
    res.status(500).send("Server error while contacting the AI. Please try again.");
  }
});

app.listen(port, () => console.log(`✅ Server running on port ${port}`));
