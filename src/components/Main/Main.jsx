import { useContext } from "react";
import "./Main.css";
import { icons } from "../../assets/icons";
import { ChatContext } from "../../context/ChatContext";

const SUGGESTION_CARDS = [
    {
        text: "Suggest beautiful places to see on an upcoming road trip",
        icon: icons.compass,
    },
    {
        text: "Briefly summarize this concept: urban planning",
        icon: icons.bulb,
    },
    {
        text: "Brainstorm team bonding activities for our work retreat",
        icon: icons.message,
    },
    {
        text: "Tell me about React.js and React Native",
        icon: icons.code,
    },
];

const Main = () => {
    const {
        submitPrompt,
        activePrompt,
        isShowingResponse,
        isLoadingResponse,
        formattedResponse,
        setPromptInput,
        promptInput,
    } = useContext(ChatContext);

    return (
        <div className="main">
            <div className="nav">
                <p>Gemini</p>
                <img src={icons.user} alt="User profile" />
            </div>

            <div className="main-container">
                {!isShowingResponse ? (
                    <>
                        <div className="greet">
                            <p><span>Hello, Nour.</span></p>
                            <p>How can I help you today?</p>
                        </div>

                        <div className="cards">
                            {SUGGESTION_CARDS.map((card) => (
                                <div key={card.text} className="card">
                                    <p>{card.text}</p>
                                    <img src={card.icon} alt="" />
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="result">
                        <div className="result-title">
                            <img src={icons.user} alt="User" />
                            <p>{activePrompt}</p>
                        </div>

                        <div className="result-data">
                            <img src={icons.gemini} alt="Gemini" />
                            {isLoadingResponse ? (
                                <div className="loader">
                                    <hr />
                                    <hr />
                                    <hr />
                                </div>
                            ) : (
                                // Response HTML is produced by formatAssistantResponse in ChatContext.
                                <p dangerouslySetInnerHTML={{ __html: formattedResponse }} />
                            )}
                        </div>
                    </div>
                )}

                <div className="main-bottom">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Enter a prompt here"
                            value={promptInput}
                            onChange={(event) => setPromptInput(event.target.value)}
                        />
                        <div>
                            <img src={icons.gallery} alt="Attach image" />
                            <img src={icons.mic} alt="Voice input" />
                            {promptInput && (
                                <img
                                    src={icons.send}
                                    alt="Send prompt"
                                    onClick={() => submitPrompt()}
                                />
                            )}
                        </div>
                    </div>
                    <p className="bottom-info">
                        Gemini may display inaccurate info, including about people, so double-check its responses.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Main;
