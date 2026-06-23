import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import ChatProvider from "./context/ChatContext.jsx";

createRoot(document.getElementById("root")).render(
    <ChatProvider>
        <App />
    </ChatProvider>
);
