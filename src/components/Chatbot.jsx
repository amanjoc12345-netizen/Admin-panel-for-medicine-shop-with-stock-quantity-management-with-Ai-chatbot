import React, { useState, useEffect, useRef } from "react";
import { useShop } from "../context/ShopContext";
import { askOpenRouter } from "../services/openrouter";

export default function Chatbot() {
  const { medicines } = useShop();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "bot",
      text: "Hi! I'm MedBot. Ask me about medicine availability, prices, or shelf locations.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isTyping]);

  const suggestions = [
    "Do you have Amoxicillin?",
    "Show low stock medicines",
    "How much is Paracetamol?",
    "Where is Metformin?"
  ];

  const handleSend = async (textToSend) => {
    if (!textToSend.trim()) return;

    const userMessage = {
      id: "user-" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsTyping(true);

    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey || apiKey.trim().length === 0) {
      // Key is missing or empty
      setTimeout(() => {
        const errorBotMessage = {
          id: "bot-err-" + Date.now(),
          sender: "bot",
          text: "⚠️ MedBot is currently offline. Please configure your VITE_OPENROUTER_API_KEY inside the .env file to enable live responses.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, errorBotMessage]);
        setIsTyping(false);
      }, 500);
      return;
    }

    try {
      // Send request to OpenRouter service
      const aiResponseText = await askOpenRouter(updatedMessages, medicines, apiKey);

      const botMessage = {
        id: "bot-" + Date.now(),
        sender: "bot",
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error("OpenRouter API error:", err);

      const errorBotMessage = {
        id: "bot-err-" + Date.now(),
        sender: "bot",
        text: "❌ Error: Unable to connect to MedBot. Please check your internet connection or verify that your OpenRouter API key has sufficient balance.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, errorBotMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button className="chat-btn" onClick={() => setIsOpen(!isOpen)} title="Chat Assistant">
        {isOpen ? "✕" : "💬"}
      </button>

      {/* Chat Box */}
      {isOpen && (
        <div className="chat-box">
          {/* Header */}
          <div className="chat-header">
            <span>Pharmacy Assistant</span>
            <button className="chat-close" onClick={() => setIsOpen(false)}>✕</button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`message ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="message bot" style={{ fontStyle: "italic", color: "var(--text-muted)" }}>
                typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div className="chat-suggestions">
            {suggestions.map((sug, idx) => (
              <div
                key={idx}
                className="suggestion"
                onClick={() => handleSend(sug)}
              >
                {sug}
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div className="chat-input-area">
            <input
              type="text"
              className="chat-text-input"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend(input);
              }}
              disabled={isTyping}
            />
            <button className="chat-send-btn" onClick={() => handleSend(input)} disabled={isTyping}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
