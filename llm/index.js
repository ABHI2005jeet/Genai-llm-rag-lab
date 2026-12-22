import { ChatGroq } from "@langchain/groq"
import dotenv from "dotenv";
import rl from "readline/promises";

dotenv.config()

const readline=rl.createInterface({
    input:stdin,
     output:stdout,});

const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey:process.env.GROQ_API_KEY

})

const aiMsg = await llm.invoke("Hey how are you");
//console.log(aiMsg);

const messages = [
  {
    role: "system",
    content: "You are a helpful assistant. Always respond with valid JSON.",
  },
  {
    role: "user",
    content:
      'Give me a short food reel caption and 3 hashtags as JSON with keys "caption" and "hashtags".',
  },
];

const aiInvokeMsg = await llm.invoke(messages, { response_format: { type: "json_object" } });
//console.log(aiInvokeMsg.content);

while(true){
    let userInput=await readline.question("ENTER YOUR MSG : ");
    const response= await llm.stream([
        {
            role:"user",
            content:userInput,
        },
    ]);

for await (const chunk of response){
    process.stdout.write(chunk.content);
}
process.stdout.write("\n");

}