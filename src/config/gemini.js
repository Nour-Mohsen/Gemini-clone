import { GoogleGenerativeAI } from "@google/generative-ai";

// Gemini API client — requires VITE_GEMINI_API_KEY in .env
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
    console.error(
        "VITE_GEMINI_API_KEY is missing. Add it to .env and restart the dev server."
    );
}

const genAI = new GoogleGenerativeAI(apiKey);

const primaryModel = import.meta.env.VITE_GEMINI_MODEL || "gemini-2.5-flash";
const fallbackModel = "gemini-2.5-flash-lite";

const generationConfig = {
    temperature: 1,
    topP: 0.95,
    topK: 64,
    maxOutputTokens: 8192,
    responseMimeType: "text/plain",
};

function isQuotaError(error) {
    const message = error?.message ?? "";
    return message.includes("429") || message.toLowerCase().includes("quota");
}

export function getGeminiErrorMessage(error) {
    const message = error?.message ?? "";

    if (!apiKey) {
        return "API key is missing. Add VITE_GEMINI_API_KEY to your .env file, then restart the dev server.";
    }

    if (message.includes("API key not valid")) {
        return "Invalid API key. Check VITE_GEMINI_API_KEY in your .env file, then restart the dev server.";
    }

    if (isQuotaError(error)) {
        return "Daily API quota reached for this model. Wait until midnight Pacific Time, or create a new key in Google AI Studio. You can also set VITE_GEMINI_MODEL=gemini-2.5-flash-lite in .env.";
    }

    if (message.includes("503") || message.toLowerCase().includes("high demand")) {
        return "Gemini is busy right now. Please try again in a moment.";
    }

    return "Something went wrong. Please try again.";
}

async function sendWithModel(modelName, prompt) {
    const model = genAI.getGenerativeModel({ model: modelName });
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

async function sendMessageToGemini(prompt) {
    if (!prompt?.trim()) {
        throw new Error("Prompt cannot be empty.");
    }

    try {
        return await sendWithModel(primaryModel, prompt);
    } catch (error) {
        // Fall back to a lighter model when the primary model hits quota limits.
        if (isQuotaError(error) && primaryModel !== fallbackModel) {
            return await sendWithModel(fallbackModel, prompt);
        }

        throw error;
    }
}

export default sendMessageToGemini;
