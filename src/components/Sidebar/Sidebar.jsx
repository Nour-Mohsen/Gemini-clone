import { useContext, useState } from "react";
import "./Sidebar.css";
import { icons } from "../../assets/icons";
import { ChatContext } from "../../context/ChatContext";

const SIDEBAR_LINKS = [
    { label: "Help", icon: icons.help },
    { label: "Activity", icon: icons.history },
    { label: "Settings", icon: icons.settings },
];

const Sidebar = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const { submitPrompt, recentPrompts, startNewChat } = useContext(ChatContext);

    const toggleSidebar = () => {
        setIsExpanded((previous) => !previous);
    };

    const truncatePrompt = (prompt) => {
        return prompt.length > 18 ? `${prompt.slice(0, 18)}...` : prompt;
    };

    return (
        <div className="sidebar">
            <div className="top">
                <img
                    className="menu"
                    src={icons.menu}
                    alt="Toggle sidebar"
                    onClick={toggleSidebar}
                />

                <div className="new-chat" onClick={startNewChat}>
                    <img src={icons.newChat} alt="New chat" />
                    {isExpanded && <p>New Chat</p>}
                </div>

                {isExpanded && (
                    <div className="recent">
                        <p className="recent-title">Recent</p>
                        {recentPrompts.map((prompt) => (
                            <div
                                key={prompt}
                                className="recent-entry"
                                onClick={() => submitPrompt(prompt)}
                            >
                                <img src={icons.message} alt="" />
                                <p>{truncatePrompt(prompt)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="bottom">
                {SIDEBAR_LINKS.map((link) => (
                    <div key={link.label} className="bottom-item recent-entry">
                        <img src={link.icon} alt="" />
                        {isExpanded && <p>{link.label}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Sidebar;
