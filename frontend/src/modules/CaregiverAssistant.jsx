
import { useEffect, useRef, useState } from "react";
import "./CaregiverAssistant.css";

const API_URL = "http://localhost:5000/api/caregiver/chat";

const initialMessage = {
  role: "assistant",
  content:
    "Hello! 👋 Welcome to MindMate Caregiver Assistant. I can help you understand dementia care, communication techniques, daily routines and activities. How can I help you today?"
};

const suggestions = [
  "How can I communicate with a dementia patient?",
  "What activities can improve memory?",
  "How should I handle confusion and anxiety?",
  "How can I create a daily routine?",
  "How can I support a person with memory loss?",
  "What should I do if a patient becomes aggressive?"
];

function CaregiverAssistant({ onBack }) {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Automatically scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  // Send message to backend.
  const sendMessage = async (question = input) => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const previousMessages = messages;

    const userMessage = {
      role: "user",
      content: trimmedQuestion
    };

    setMessages((previous) => [
      ...previous,
      userMessage
    ]);

    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: trimmedQuestion,
          history: previousMessages
            .filter((item) =>
              item.role === "user" ||
              item.role === "assistant"
            )
            .slice(-10)
            .map((item) => ({
              role: item.role,
              content: item.content
            }))
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          `Request failed (${response.status})`
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply
        }
      ]);

    } catch (err) {
      console.error("Caregiver chatbot error:", err);

      setError(
        err.message.includes("Failed to fetch")
          ? "Cannot connect to the backend. Please check whether your server is running on port 5000."
          : err.message
      );

    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // Handle form submission.
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  // Clear conversation.
  const clearChat = () => {
    if (loading) return;

    setMessages([initialMessage]);
    setError("");
    setInput("");
  };

  return (
    <div className="caregiver-page">

      {/* HEADER */}
      <header className="caregiver-header">

        <button
          className="caregiver-back-btn"
          onClick={onBack}
          type="button"
        >
          ← Back to Dashboard
        </button>

        <div className="caregiver-brand">
          <div className="caregiver-brand-icon">🤝</div>

          <div>
            <h1>Caregiver Assistant</h1>
            <p>Your supportive AI caregiving companion</p>
          </div>
        </div>

        <button
          className="caregiver-clear-btn"
          onClick={clearChat}
          disabled={loading}
          type="button"
        >
          <span>↻</span> Clear Chat
        </button>

      </header>

      {/* MAIN CONTENT */}
      <main className="caregiver-main">

        {/* WELCOME SECTION */}
        <section className="caregiver-welcome">
          <div className="caregiver-welcome-icon">💙</div>

          <h2>How can I support you today?</h2>

          <p>
            Ask questions about dementia, memory loss,
            caregiving techniques and daily activities.
          </p>
        </section>

        {/* SUGGESTIONS */}
        {messages.length === 1 && (
          <section className="caregiver-suggestions">

            <h3>Suggested Questions</h3>

            <div className="caregiver-suggestion-grid">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                  className="caregiver-suggestion-btn"
                >
                  <span>💬</span>
                  {suggestion}
                </button>
              ))}
            </div>

          </section>
        )}

        {/* CHAT AREA */}
        <section className="caregiver-chat-box">

          <div className="caregiver-chat-heading">
            <div>
              <span className="caregiver-online-dot"></span>
              <strong>MindMate Assistant</strong>
              <small>Caregiving support</small>
            </div>
          </div>

          <div className="caregiver-messages">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`caregiver-message ${
                  message.role === "user"
                    ? "caregiver-user-message"
                    : "caregiver-ai-message"
                }`}
              >

                <div className="caregiver-avatar">
                  {message.role === "user" ? "👤" : "🤝"}
                </div>

                <div className="caregiver-message-body">

                  <span className="caregiver-message-label">
                    {message.role === "user"
                      ? "You"
                      : "Caregiver Assistant"}
                  </span>

                  <p>{message.content}</p>

                </div>

              </div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="caregiver-message caregiver-ai-message">

                <div className="caregiver-avatar">🤝</div>

                <div className="caregiver-message-body">
                  <span className="caregiver-message-label">
                    Caregiver Assistant
                  </span>

                  <div className="caregiver-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="caregiver-error">
              <span>⚠️</span>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setError("")}
              >
                ×
              </button>
            </div>
          )}

          {/* INPUT AREA */}
          <form
            className="caregiver-input-area"
            onSubmit={handleSubmit}
          >

            <input
              ref={inputRef}
              type="text"
              placeholder="Ask your caregiving question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              autoComplete="off"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
            >
              {loading ? "Sending..." : "Send ➤"}
            </button>

          </form>

          <p className="caregiver-input-hint">
            Press Enter to send your message.
          </p>

        </section>

        {/* DISCLAIMER */}
        <div className="caregiver-disclaimer">
          <span>⚕️</span>
          <p>
            MindMate provides general caregiving information and
            educational support. It does not replace professional
            medical advice, diagnosis or treatment. Contact a
            healthcare professional for medical concerns and seek
            urgent medical help in an emergency.
          </p>
        </div>

      </main>

    </div>
  );
}

export default CaregiverAssistant;
