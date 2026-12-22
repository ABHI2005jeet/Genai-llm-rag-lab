// load the pdf 
// chunk them 
//embeddings 
//store in vector db 

import {PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import {PineconeStore} from "@langchain/pinecone";
import {embeddings,pineconeIndex,namespace} from "./pinecone.js";

const loader=new PDFLoader("data/company-policy.pdf");
const docs =await loader.load();
console.log(docs);

const splitter=new RecursiveCharacterTextSplitter({
    chunkSize:500,
    chunkOvrelap: 100,
});

const chunks=await splitter.splitDocuments(docs);
console.log("chunks created",chunks);

await PineconeStore.fromDocuments(chunks,embeddings,{
    pineconeIndex,
    namespace,
});


console.log("all data stored in vector db ");
