import { createContext, useState } from "react";
import PropTypes from "prop-types";
import sendMessageToGemini, { getGeminiErrorMessage } from "../config/gemini";

export const ChatContext = createContext();

// Turn Gemini markdown markers into simple HTML for display.
function formatAssistantResponse(rawText) {
    const boldSections = rawText.split("**");
    let html = "";

    for (let i = 0; i < boldSections.length; i++) {
        if (i === 0 || i % 2 !== 1) {
            html += boldSections[i];
        } else {
            html += `<b>${boldSections[i]}</b>`;
        }
    }

    return html.split("*").join("<br/>");
}

function scheduleWordReveal(wordIndex, word, setResponse) {
    setTimeout(() => {
        setResponse((previous) => previous + word);
    }, 75 * wordIndex);
}

const ChatProvider = ({ children }) => {
    const [promptInput, setPromptInput] = useState("");
    const [activePrompt, setActivePrompt] = useState("");
    const [recentPrompts, setRecentPrompts] = useState([]);
    const [isShowingResponse, setIsShowingResponse] = useState(false);
    const [isLoadingResponse, setIsLoadingResponse] = useState(false);
    const [formattedResponse, setFormattedResponse] = useState("");

    const startNewChat = () => {
        setIsLoadingResponse(false);
        setIsShowingResponse(false);
    };

    // Send a new prompt or re-run one from recent history.
    const submitPrompt = async (promptFromHistory) => {
        setFormattedResponse("");
        setIsLoadingResponse(true);
        setIsShowingResponse(true);

        const prompt = promptFromHistory ?? promptInput;

        if (!prompt?.trim()) {
            setIsLoadingResponse(false);
            setIsShowingResponse(false);
            return;
        }

        try {
            if (promptFromHistory === undefined) {
                setRecentPrompts((previous) => [...previous, promptInput]);
            }

            setActivePrompt(prompt);
            const rawResponse = await sendMessageToGemini(prompt);
            const htmlResponse = formatAssistantResponse(rawResponse);
            const words = htmlResponse.split(" ");

            // Reveal the reply word by word for a typing effect.
            words.forEach((word, index) => {
                scheduleWordReveal(index, `${word} `, setFormattedResponse);
            });
        } catch (error) {
            console.error("Gemini API request failed:", error);
            setFormattedResponse(getGeminiErrorMessage(error));
        } finally {
            setIsLoadingResponse(false);
            setPromptInput("");
        }
    };

    const contextValue = {
        recentPrompts,
        submitPrompt,
        activePrompt,
        isShowingResponse,
        isLoadingResponse,
        formattedResponse,
        promptInput,
        setPromptInput,
        startNewChat,
    };

    return (
        <ChatContext.Provider value={contextValue}>
            {children}
        </ChatContext.Provider>
    );
};

ChatProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export default ChatProvider;
