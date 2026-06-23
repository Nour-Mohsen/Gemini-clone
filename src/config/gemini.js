import { GoogleGenerativeAI } from "@google/generative-ai";

// Gemini API client — requires VITE_GEMINI_API_KEY in .env
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
    console.error(
        "VITE_GEMINI_API_KEY is missing. Add it to .env and restart the dev server."
    );
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const generationConfig = {
    temperature: 1,
    topP: 0.95,
    topK: 64,
    maxOutputTokens: 8192,
    responseMimeType: "text/plain",
};

export function getGeminiErrorMessage(error) {
    const message = error?.message ?? "";

    if (!apiKey) {
        return "API key is missing. Add VITE_GEMINI_API_KEY to your .env file, then restart the dev server.";
    }

    if (message.includes("API key not valid")) {
        return "Invalid API key. Check VITE_GEMINI_API_KEY in your .env file, then restart the dev server.";
    }

    if (message.includes("503") || message.toLowerCase().includes("high demand")) {
        return "Gemini is busy right now. Please try again in a moment.";
    }

    if (message.includes("429") || message.toLowerCase().includes("quota")) {
        return "API quota exceeded. Check your usage limits in Google AI Studio.";
    }

    return "Something went wrong. Please try again.";
}

async function sendMessageToGemini(prompt) {
    if (!prompt?.trim()) {
        throw new Error("Prompt cannot be empty.");
    }

    const chatSession = model.startChat({
        generationConfig,
        history: [],
    });

    const result = await chatSession.sendMessage(prompt);
    const text = result.response.text();

    if (!text) {
        throw new Error("Gemini returned an empty response.");
    }

    return text;
}

export default sendMessageToGemini;
