import { useState } from "react";
import axios from "axios";

function ChatInput({ onSend }) {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (isSending) return;
    setIsSending(true);
    let fileUrl = null;

    try {
      // If there's a file, upload it first
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const { data } = await axios.post(
          "http://localhost:3000/api/upload",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        fileUrl = data?.fileUrl || null;
        console.log("✅ Upload success:", fileUrl);
      }

      const hasText = message && message.trim() !== "";
      const hasFile = !!fileUrl;

      if (hasText || hasFile) {
        onSend({ text: message || "", fileUrl });
        setMessage("");
        setFile(null);
      } else {
        console.warn("Nothing to send: no text and no file");
      }
    } catch (err) {
      console.error("❌ Send failed:", err);
      alert("Failed to send. See console for details.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Type a message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleSend} disabled={isSending}>
        {isSending ? "Sending..." : "Send"}
      </button>
    </div>
  );
}

export default ChatInput;
