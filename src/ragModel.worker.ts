import type { Evidence } from './ragLab'

type Generator = (
  prompt: string,
  options: { max_new_tokens: number; do_sample: boolean },
) => Promise<{ generated_text: string }[]>
type Runtime = {
  env: {
    allowLocalModels: boolean
    backends: { onnx: { wasm: { numThreads: number; wasmPaths: string } } }
  }
  pipeline: (
    task: 'text2text-generation',
    model: string,
    options: { dtype: 'q8'; device: 'wasm' },
  ) => Promise<Generator>
}

const runtimeBase = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/'
let generator: Promise<Generator> | undefined

async function loadGenerator() {
  const url = runtimeBase + 'transformers.min.js'
  const { env, pipeline }: Runtime = await import(/* @vite-ignore */ url)
  env.allowLocalModels = false
  env.backends.onnx.wasm.numThreads = 1
  env.backends.onnx.wasm.wasmPaths = runtimeBase
  return pipeline('text2text-generation', 'Xenova/flan-t5-small', { dtype: 'q8', device: 'wasm' })
}

function words(text: string) {
  return ' ' + (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ') + ' '
}

globalThis.addEventListener('message', async (event: MessageEvent<{ question: string; evidence: Evidence }>) => {
  const { question, evidence } = event.data
  try {
    generator ??= loadGenerator()
    const generate = await generator
    const passages = evidence.map(({ text }) => text).join('\n')
    const result = await generate(
      `Answer the question based on the context.\n\nContext: ${passages}\n\nQuestion: ${question}\nAnswer:`,
      { max_new_tokens: 64, do_sample: false },
    )
    const answer = result[0]?.generated_text.trim()
    const normalized = words(answer ?? '')
    const supported = normalized.trim() && !words(question).includes(normalized)
      && evidence.some(({ text }) => words(text).includes(normalized))
    globalThis.postMessage({ text: supported ? answer : '' })
  } catch {
    generator = undefined
    globalThis.postMessage({ text: '' })
  }
})
