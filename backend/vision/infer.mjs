import { readFile } from 'node:fs/promises'
import * as ort from 'onnxruntime-web'

ort.env.wasm.numThreads = 1
const bytes = await readFile(process.argv[2])
const session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] })
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const input = Buffer.concat(chunks)
if (input.length !== 3 * 224 * 224 * 4) throw new Error('Bad input size')
const values = new Float32Array(input.length / 4)
for (let i = 0; i < values.length; i++) values[i] = input.readFloatLE(i * 4)
const outputs = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', values, [1, 3, 224, 224]) })
const logits = Array.from(outputs[session.outputNames[0]].data)
if (logits.length !== 38 || !logits.every(Number.isFinite)) throw new Error('Bad model output')
const max = Math.max(...logits)
const weights = logits.map((value) => Math.exp(value - max))
const total = weights.reduce((sum, weight) => sum + weight, 0)
const ranked = weights.map((weight, index) => [index, weight / total]).sort((a, b) => b[1] - a[1])
console.log(JSON.stringify(ranked.slice(0, 2)))