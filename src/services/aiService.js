const axios = require("axios");

const generateResponse = async (messages) => {
  // messages: [{ role: 'user'|'assistant', content: '...' }, ...]
  // only last 8 messages should be passed in

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY not set");
  }

  // OpenRouter uses OpenAI-style payload
  const payload = {
    model: "nvidia/nemotron-3-super-120b-a12b:free", // free tier model
    messages: messages.map((m) => ({
      role: m.role, // "user" or "assistant"
      content: m.content,
    })),
    max_tokens: 500,
    temperature: 0.7,
  };

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
      },
    );

    // OpenRouter returns: data.choices[0].message.content
    return response.data.choices[0].message.content;
  } catch (err) {
    console.error("OpenRouter API error:", err.response?.data || err.message);
    throw new Error("AI service failed");
  }
};

module.exports = { generateResponse };

// const axios = require("axios");

// // Gemini API endpoint and format may vary; adjust as needed.
// // Here we assume a simple text generation endpoint that accepts a context array.

// const generateResponse = async (messages) => {
//   try {
//     const apiKey = process.env.GEMINI_API_KEY;
//     if (!apiKey) {
//       throw new Error("GEMINI_API_KEY not set");
//     }

//     const payload = {
//       contents: messages.map((m) => ({
//         role: m.role === "assistant" ? "model" : m.role,
//         parts: [{ text: m.content }],
//       })),
//       generationConfig: {
//         temperature: 0.7,
//       },
//     };

//     const response = await axios.post(
//       `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
//       payload,
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//       },
//     );

//     // adapt according to Gemini response structure
//     if (
//       response.data &&
//       response.data.candidates &&
//       response.data.candidates.length > 0
//     ) {
//       return response.data.candidates[0].content.parts[0].text;
//     }

//     throw new Error("Unexpected response from Gemini API");
//   } catch (error) {
//     throw new Error(`AI Service Error: ${error.message}`);
//   }
// };

// module.exports = {
//   generateResponse,
// };
