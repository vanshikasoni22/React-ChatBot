import { useState } from "react";
import "./App.css";

function App() {
  const [prompt, setPrompt] = useState("What is the capital of France?");
  const [responseText, setResponseText] = useState("");
  const [loading, setLoading] = useState(false);

  const hfToken = import.meta.env.VITE_HF_TOKEN;

  const HF = async (event) => {
    event.preventDefault();

    setLoading(true);
    setResponseText(hfToken ? "Connecting..." : "Demo mode: no HF token loaded.");

    if (!hfToken) {
      // Fallback (demo mode) so app remains usable without a token
      setTimeout(() => {
        setResponseText(
          `Demo response for prompt: "${prompt}"\n\n` +
            "In production configure VITE_HF_TOKEN in .env for real Hugging Face completions."
        );
        setLoading(false);
      }, 600);
      return;
    }

    try {
      const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B:nscale",
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API Error ${response.status}: ${errorBody}`);
      }

      const data = await response.json();
      const answer = data?.choices?.[0]?.message?.content;

      setResponseText(answer || "No answer received from Hugging Face API.");
    } catch (error) {
      console.error("HF request failed", error);
      setResponseText(`Request failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container">
      <h1>React chat assistant</h1>
      <form onSubmit={HF} className="chat-form">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          className="chat-input"
          aria-label="Prompt"
        />
        <button type="submit" disabled={loading} className="chat-submit">
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      <section className="chat-response">
        <h2>Response</h2>
        <pre>{responseText}</pre>
      </section>

      <footer className="chat-footer">
        {hfToken
          ? "Hugging Face token loaded"
          : "No token loaded (demo mode active). Set VITE_HF_TOKEN to enable real API calls."}
      </footer>
    </main>
  );
}

export default App;
