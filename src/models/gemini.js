import { GoogleGenerativeAI } from "@google/generative-ai";

const googleai = new GoogleGenerativeAI(import.meta.env.VITE_GOOGLE_API_KEY);

export class Assistant {
	#chat;
	#chatPromise;

	constructor(model = "gemini-1.5-flash") {
		const gemini = googleai.getGenerativeModel({ model });
		this.#chatPromise = gemini.startChat({ history: [] });
	}

	async chat(content) {
		if (!this.#chat) {
			this.#chat = await this.#chatPromise;
		}
		const result = await this.#chat.sendMessage(content);
		return result.response.text();
	}

	async *chatStream(content) {
		if (!this.#chat) {
			this.#chat = await this.#chatPromise;
		}
		try {
			// Await the sendMessageStream to get the result object
			const result = await this.#chat.sendMessageStream(content);

			// Now, iterate over the .stream property of the result
			for await (const chunk of result.stream) {
				// Ensure text() is called to get the string content
				if (chunk.text) {
					yield chunk.text();
				}
			}
		} catch (error) {
			console.error("Error in chatStream:", error);
			throw error;
		}
	}
}