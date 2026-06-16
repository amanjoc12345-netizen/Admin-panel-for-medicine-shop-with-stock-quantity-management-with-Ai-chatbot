/**
 * Reusable utility to request completions from OpenRouter AI API.
 * Implements a fallback loop in case the requested model is retired or unavailable.
 */
export async function askOpenRouter(chatMessages, medicines, apiKey) {
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error("OpenRouter API key is missing. Please define VITE_OPENROUTER_API_KEY in your .env file.");
  }

  // Construct system prompt with live inventory data
  const systemPrompt = `You are MedBot, an AI assistant for a medicine shop.
Answer questions about medicine availability, stock quantity, prices, and shelf locations.
Use the inventory data provided below.
If information is not available, politely say so.

[Inventory Data]:
${JSON.stringify(medicines.map(m => ({
    name: m.name,
    description: m.description,
    price: `₹${m.price.toFixed(2)}`,
    stock: `${m.stock} units`,
    shelf: m.shelf
  })))}`;

  // Structure chat history for LLM compatibility
  const formattedMessages = [
    { role: "system", content: systemPrompt },
    ...chatMessages.map((msg) => ({
      role: msg.sender === "bot" ? "assistant" : "user",
      content: msg.text
    }))
  ];

  // Fallback list of models (DeepSeek Free, DeepSeek Paid, Llama Free, Gemini)
  const models = [
    "deepseek/deepseek-chat-v3-0324:free", 
    "deepseek/deepseek-chat", 
    "meta-llama/llama-3-8b-instruct:free", 
    "google/gemini-2.5-flash"
  ];

  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Attempting completion request using model: ${model}`);
      
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "Medicine Shop MedBot Assistant"
        },
        body: JSON.stringify({
          model: model,
          messages: formattedMessages,
          temperature: 0.3
        })
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content !== undefined && content !== null) {
          console.log(`Success using model: ${model}`);
          return content;
        }
      } else {
        const errorText = await response.text();
        console.warn(`Model ${model} failed with status ${response.status}: ${errorText}`);
        lastError = new Error(`OpenRouter status ${response.status} for ${model}: ${errorText}`);
      }
    } catch (err) {
      console.warn(`Error using model ${model}:`, err);
      lastError = err;
    }
  }

  throw lastError || new Error("All OpenRouter models failed to respond.");
}
