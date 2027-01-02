(function(){let e=`https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/`,t;async function n(){let{env:t,pipeline:n}=await import(
/* @vite-ignore */
e+`transformers.min.js`);return t.allowLocalModels=!1,t.backends.onnx.wasm.numThreads=1,t.backends.onnx.wasm.wasmPaths=e,n(`text2text-generation`,`Xenova/flan-t5-small`,{dtype:`q8`,device:`wasm`})}function r(e){return` `+(e.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).join(` `)+` `}globalThis.addEventListener(`message`,async e=>{let{question:i,evidence:a}=e.data;try{t??=n();let e=(await(await t)(`Answer the question based on the context.

Context: ${a.map(({text:e})=>e).join(`
`)}

Question: ${i}
Answer:`,{max_new_tokens:64,do_sample:!1}))[0]?.generated_text.trim(),o=r(e??``),s=o.trim()&&!r(i).includes(o)&&a.some(({text:e})=>r(e).includes(o));globalThis.postMessage({text:s?e:``})}catch{t=void 0,globalThis.postMessage({text:``})}})})();