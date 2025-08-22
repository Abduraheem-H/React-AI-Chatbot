import { useEffect, useRef, useState } from "react";
import { Loader } from "./components/Loader/Loader";
import styles from "./App.module.css";
import { Chat } from "./components/Chat/Chat";
import { Controls } from "./components/Controls/Controls";
import { Assistant } from "./models/deepseek";
// import { Assistant } from "./models/deepseek";
// import { Assistant } from "./models/gemini";

function App() {
  const [messages, setMessages] = useState([]);
  const ai = useRef(null);
  const [loading, setLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    ai.current = new Assistant();
  }, []);

  const updateLastMessageContent = (chunk) => {
    setMessages((prevMessages) =>
      prevMessages.map((message, index) => {
        if (index === prevMessages.length - 1) {
          return { ...message, content: `${message.content}${chunk || ""}` };
        }
        return message;
      })
    );
  };

  const handleSend = async (content) => {
    if (!ai.current || isStreaming) return;

    const previousHistory = [...messages];

    setMessages((prev) => [...prev, { role: "user", content }]);
    setLoading(true);

    try {
      let stream;
      const streamFunction = ai.current.chatStream;

      if (streamFunction.length === 2) {
        stream = streamFunction.call(ai.current, content, previousHistory);
      } else {
        stream = streamFunction.call(ai.current, content);
      }

      let isFirstChunk = true;
      for await (const chunk of stream) {
        if (isFirstChunk) {
          setMessages((prev) => [...prev, { content: "", role: "model" }]);
          setLoading(false);
          setIsStreaming(true);
          isFirstChunk = false;
        }
        updateLastMessageContent(chunk);
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages((prev) => [
        ...prev,
        { role: "system", content: "Error sending message. Please try again." },
      ]);
    } finally {
      setLoading(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className={styles.App}>
      {loading && <Loader />}
      <header className={styles.Header}>
        <img className={styles.Logo} src="/chat-bot.png" alt="Chatbot logo" />
        <h2 className={styles.Title}>AI Chatbot</h2>
      </header>
      <div className={styles.ChatContainer}>
        <Chat messages={messages} />
      </div>
      <Controls isDisabled={loading || isStreaming} onSend={handleSend} />
    </div>
  );
}

export default App;
