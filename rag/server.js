import llm from "./src/llm.js";

let prompt ="What is Gen ai ";

let res=await llm(prompt);
console.log(res);
