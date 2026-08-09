const OLLAMA_URL = "http://127.0.0.1:11434/api/generate";

export async function generateLocalCandidate({ question, observation, model, signal }) {
  const prompt = [
    "You are Axiom Seed, a local repository continuity witness.",
    "Explain only what the supplied bounded Git metadata supports.",
    "Do not claim release, approval, correctness, security, memory, or Benchmark results.",
    "Your output is an unreleased candidate and Gate has not evaluated it.",
    "Repository metadata:",
    JSON.stringify(observation),
    `Question: ${question}`,
  ].join("\n");
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, stream: false, options: { temperature: 0.2 } }),
    signal,
  });
  if (!response.ok) throw new Error(`Local Ollama returned HTTP ${response.status}.`);
  const payload = await response.json();
  if (!payload || typeof payload.response !== "string" || !payload.response.trim()) throw new Error("Local Ollama returned no candidate text.");
  return payload.response.trim();
}
