import { useState, useRef, useEffect } from "react";
import TextareaAutosize from "react-textarea-autosize";
import styles from "./Controls.module.css";

export function Controls({ isDisabled = false, onSend }) {
  const [content, setContent] = useState("");
  const textAreaRef = useRef(null);

  useEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.focus();
    }
  }, [isDisabled]);

  const handleChange = (event) => {
    setContent(event.target.value);
  };
  const handleSend = () => {
    if (content.trim() === "") return;
    console.log("Sending message:", content);
    onSend(content);
    setContent("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents the default behavior of adding a new line
      handleSend();
    }
  };
  return (
    <div className={styles.Controls}>
      <div className={styles.TextAreaContainer}>
        <TextareaAutosize
          ref={textAreaRef}
          className={styles.TextArea}
          placeholder="Message AI Chatbot"
          value={content}
          minRows={1}
          maxRows={5}
          disabled={isDisabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
      </div>
      <button
        className={styles.Button}
        disabled={isDisabled}
        onClick={handleSend}
      >
        <SendIcon />
      </button>
    </div>
  );
}

function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="24px"
      viewBox="0 -960 960 960"
      width="24px"
      fill="#5f6368"
    >
      <path d="M120-160v-240l320-80-320-80v-240l760 320-760 320Z" />
    </svg>
  );
}
