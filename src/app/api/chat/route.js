import { streamText } from "ai"
import { GoogleGenAI } from "@google/genai"

export async function POST(req) {
  try {
    // Extract messages from request
    const { messages } = await req.json()

    // Initialize Google AI with API key
    const ai = new GoogleGenAI({
      apiKey: process.env.NEXT_PUBLIC_GEMINI_KEY
    })

    // Get the generative model
    const model = ai.getGenerativeModel({
      model: "gemini-2.5-pro-exp-03-25"
    })

    // Convert messages to Gemini format
    const formattedMessages = messages.map((message) => ({
      role: message.role === "user" ? "user" : "model",
      parts: [{ text: message.content }]
    }))

    // Start a chat session with history
    const chat = model.startChat({
      history: formattedMessages.slice(0, -1),
      generationConfig: {
        maxOutputTokens: 1000
      }
    })

    // Get the last user message
    const lastMessage = formattedMessages[formattedMessages.length - 1]

    // Use streamText to handle streaming response
    return streamText({
      async systemMessage() {
        const result = await chat.sendMessageStream(lastMessage.parts[0].text)
        return result
      }
    })
  } catch (error) {
    console.error("API error:", error)
    return new Response(
      JSON.stringify({ error: "Failed to process request" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    )
  }
}
