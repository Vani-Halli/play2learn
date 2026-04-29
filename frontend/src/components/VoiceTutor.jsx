import { useState } from "react";

export default function VoiceTutor() {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support voice input. Try Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();
    setListening(true);
    setAnswer("");
    setQuestion("");

    recognition.onresult = async (event) => {
      const spoken = event.results[0][0].transcript;
      setQuestion(spoken);
      setListening(false);
      await askTutor(spoken);
    };

    recognition.onerror = () => setListening(false);
  };

  const askTutor = async (text) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setAnswer(data.answer);
      speak(data.answer);
    } catch {
      setAnswer("Tutor is offline. Make sure Ollama is running!");
    } finally {
      setLoading(false);
    }
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: "24px",
          left: "24px",
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          border: "none",
          cursor: "pointer",
          fontSize: "24px",
          color: "white",
          boxShadow: "0 4px 20px rgba(102,126,234,0.5)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.2s",
        }}
        title="AI Voice Tutor"
      >
        🎙️
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: "fixed",
          bottom: "90px",
          left: "24px",
          width: "320px",
          background: "#13141a",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "16px",
          padding: "20px",
          zIndex: 1000,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          fontFamily: '"Instrument Sans", system-ui, Arial, sans-serif',
        }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <h3 style={{ color: "#fff", margin: 0, fontSize: "16px", fontWeight: 700 }}>🤖 AI Tutor</h3>
              <p style={{ color: "#7a7a85", margin: 0, fontSize: "12px" }}>Powered by Ollama · Runs locally</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", color: "#7a7a85", cursor: "pointer", fontSize: "18px" }}
            >✕</button>
          </div>

          {/* Mic Button */}
          <button
            onClick={startListening}
            disabled={listening || loading || speaking}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              background: listening
                ? "linear-gradient(135deg, #f5576c, #f093fb)"
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              border: "none",
              color: "white",
              fontSize: "15px",
              fontWeight: 600,
              cursor: listening || loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "all 0.2s",
            }}
          >
            {listening ? "🎙️ Listening..." : loading ? "⏳ Thinking..." : "🎤 Ask a Question"}
          </button>

          {/* Question */}
          {question && (
            <div style={{
              marginTop: "12px",
              padding: "10px",
              background: "rgba(102,126,234,0.1)",
              borderRadius: "8px",
              border: "1px solid rgba(102,126,234,0.2)",
            }}>
              <p style={{ color: "#a0a0b0", fontSize: "11px", margin: "0 0 4px 0" }}>YOU ASKED</p>
              <p style={{ color: "#fff", fontSize: "13px", margin: 0 }}>{question}</p>
            </div>
          )}

          {/* Answer */}
          {answer && (
            <div style={{
              marginTop: "10px",
              padding: "10px",
              background: "rgba(67,233,123,0.08)",
              borderRadius: "8px",
              border: "1px solid rgba(67,233,123,0.2)",
              maxHeight: "160px",
              overflowY: "auto",
            }}>
              <p style={{ color: "#a0a0b0", fontSize: "11px", margin: "0 0 4px 0" }}>TUTOR SAYS</p>
              <p style={{ color: "#cfcfd6", fontSize: "13px", margin: 0, lineHeight: "1.5" }}>{answer}</p>
              {speaking && (
                <button
                  onClick={stopSpeaking}
                  style={{
                    marginTop: "8px",
                    background: "none",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "#cfcfd6",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >⏹ Stop Speaking</button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}