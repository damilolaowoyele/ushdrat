import React from "react";
import { Input, Button } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp } from "@fortawesome/free-solid-svg-icons";

const { TextArea } = Input;

interface ChatTextareaProps {
  onSend: (message: string) => void;
  width?: string;
  rows?: number;
}

const ChatTextarea: React.FC<ChatTextareaProps> = ({ onSend, width, rows }) => {
  const [message, setMessage] = React.useState("");
  return (
    <div style={{ position: "relative", width: width || "400px" }}>
      <TextArea
        rows={rows || 4}
        placeholder="What do you want to ask?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <Button
        type="primary"
        shape="circle"
        disabled={!message}
        onClick={() => {
          onSend(message);
          setMessage("");
        }}
        style={{
          position: "absolute",
          right: "10px",
          bottom: "10px",
        }}
      >
        <FontAwesomeIcon icon={faArrowTrendUp} />
      </Button>
    </div>
  );
};

export default ChatTextarea;