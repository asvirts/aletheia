import { GoogleGenAI } from "@google/genai"

export async function POST(req) {
  try {
    // Extract messages from request
    const { messages } = await req.json()

    console.log(
      "Processing chat request with messages:",
      JSON.stringify(messages)
    )

    // Initialize Google AI with API key - using the exact pattern from docs
    const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_KEY })

    // Get the last user message
    const lastMessage = messages[messages.length - 1]
    const userInput = lastMessage.content

    console.log("Last user message:", userInput)

    try {
      // Use the generateContent method as shown in docs
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro-exp-03-25", // Using the requested model
        contents: [
          {
            role: "user",
            parts: [{ text: userInput }]
          }
        ],
        generationConfig: {
          maxOutputTokens: 1000
        }
      })

      // Debug the response structure
      console.log("API Response structure:", Object.keys(response))

      // Access the text properly
      let result = ""
      if (
        response &&
        response.response &&
        typeof response.response.text === "function"
      ) {
        // Handle if text is a function
        result = response.response.text()
      } else if (response && response.candidates && response.candidates[0]) {
        // Handle if using candidates array
        result = response.candidates[0].content.parts[0].text
      } else if (response && response.text) {
        // Direct text property
        result = response.text
      } else {
        // Fallback to stringify the whole response
        result =
          "AI responded, but the format was unexpected: " +
          JSON.stringify(response).substring(0, 100)
      }

      console.log("AI response generated:", result.substring(0, 100) + "...")

      // Return a JSON response with the generated text
      return new Response(
        JSON.stringify({
          content: result
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }
      )
    } catch (err) {
      console.error("Generation error:", err)
      throw err
    }
  } catch (error) {
    console.error("API error:", error)
    return new Response(
      JSON.stringify({
        error: "Failed to process request",
        details: error.message,
        stack: error.stack
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    )
  }
}
