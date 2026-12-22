import getLlmResponse from "./llm.js"; // or { getLlmResponse } if it's a named export
import { getVectorStore } from "./pinecone.js";

const question = "how many leaves max can i get";

const vectorStore = await getVectorStore();
const result = await vectorStore.similaritySearch(question, 3);
const context = result.map((doc) => doc.pageContent).join("\n");

const prompt = `Answer the question from only this context. If the answer is not in the context, just say "idk".
context:
${context}
question: ${question}`;

const response = await getLlmResponse(prompt);
console.log(response);