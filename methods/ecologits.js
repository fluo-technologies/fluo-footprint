// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// Clean-room port of the EcoLogits 0.12.0 LLM inference model
// (genai-impact/ecologits, ecologits/impacts/llm.py, ecologits/data/models.json
// and the Anthropic provider defaults in ecologits/tracers/utils.py, at tag
// 0.12.0). Copyright the EcoLogits contributors. See NOTICE.
//
// Scope of this port: request energy only (usage phase). Embodied impacts,
// ADPe, PE and water are not ported. Carbon and water are computed elsewhere from Wh.
// It counts OUTPUT tokens only: EcoLogits 0.12.0 accepts input and cache
// tokens but states they "do not affect estimates yet".

const TAG = 'https://github.com/genai-impact/ecologits/blob/0.12.0/'
const SRC = 'EcoLogits 0.12.0, ecologits/impacts/llm.py'
const SRC_URL = `${TAG}ecologits/impacts/llm.py`
const METHOD_URL = `${TAG}docs/methodology/llm_inference.md`
const MODELS_URL = `${TAG}ecologits/data/models.json`
const PROVIDER_URL = `${TAG}ecologits/tracers/utils.py`
const RETRIEVED = '2026-12-10'

const c = (value, unit, note, url = SRC_URL, source = SRC) => ({ value, unit, source, url, retrieved: RETRIEVED, note })

/** Every EcoLogits constant this port uses, with provenance. */
export const COEFFICIENTS = {
  quantization_bits: c(16, 'bits', 'MODEL_QUANTIZATION_BITS. Methodology: "Models are quantized to 16 bits."'),
  gpu_energy_alpha: c(1.1665273170451914e-6, 'Wh / token / B active params', 'GPU_ENERGY_ALPHA of f_E = α·e^(β·B)·P_active + γ, fitted on ML.ENERGY Leaderboard data (vLLM on NVIDIA H100).', METHOD_URL),
  gpu_energy_beta: c(-0.011205921025579175, '1 / batch size', 'GPU_ENERGY_BETA: batch-size exponent of the same fit.', METHOD_URL),
  gpu_energy_gamma: c(4.052928146734005e-5, 'Wh / token', 'GPU_ENERGY_GAMMA: intercept of the same fit.', METHOD_URL),
  latency_alpha: c(6.785088094353663e-4, 's / token / B active params', 'LATENCY_ALPHA of f_L = α·P_active + β·B + γ. Fallback only, for a model with no OpenRouter throughput (methodology: "will be deprecated").', METHOD_URL),
  latency_beta: c(3.119310311688259e-4, 's / token / batch size', 'LATENCY_BETA of the same fallback fit.', METHOD_URL),
  latency_gamma: c(1.9473717579473387e-2, 's / token', 'LATENCY_GAMMA of the same fallback fit.', METHOD_URL),
  gpu_memory: c(80, 'GB', 'GPU_MEMORY: NVIDIA H100 80GB.'),
  memory_overhead: c(1.2, 'ratio', 'Inference memory overhead, per EleutherAI "Transformer Math 101" (hard-coded in model_required_memory).', METHOD_URL),
  server_gpus: c(8, 'GPUs / server', 'SERVER_GPUS: server similar to AWS p5.48xlarge.'),
  server_power: c(1.2, 'kW', 'SERVER_POWER: p5.48xlarge average power excluding GPUs (from BoaviztAPI).'),
  batch_size: c(64, 'requests / server', 'BATCH_SIZE: requests a server handles concurrently. Methodology: "we consider that the batch size is fixed to B = 64."'),
  datacenter_pue: c({ min: 1.09, max: 1.14 }, 'ratio', 'Anthropic provider default (AWS, Google), PROVIDER_CONFIG_MAP.', PROVIDER_URL, 'EcoLogits 0.12.0, ecologits/tracers/utils.py'),
}

const v = k => COEFFICIENTS[k].value

/** total, active: billions of params; tps, ttft: OpenRouter throughput (tokens/s) and time to first token (s). */
const p = (total, active, tps, ttft) => ({ total, active, tps, ttft, source: 'EcoLogits 0.12.0 models.json', url: MODELS_URL, retrieved: RETRIEVED, note: GUESS })
const GUESS = 'warning "model-arch-not-released": EcoLogits estimate, not Anthropic data.'
const moe = (total, min, max, tps, ttft) => p(total, { min, max }, tps, ttft)
const dense = (min, max, tps, ttft) => p({ min, max }, { min, max }, tps, ttft)

/** Every Anthropic entry in the EcoLogits 0.12.0 registry. */
export const MODELS = {
  'claude-fable-5': moe(1340, 134, 400, 53.0, 4.22),
  'claude-fable-5-1': moe(1340, 134, 400, 59.0, 1.85),
  'claude-fable-5-2': moe(1072, 107.2, 320, 139.8, 3.43),
  'claude-haiku-4-5-20251001': dense(10, 35, 90.0, 0.4),
  'claude-haiku-5-5': dense(10, 35, 155.0, 1.34),
  'claude-opus-4-5-20251101': moe(670, 67, 200, 38.0, 1.2),
  'claude-opus-4-6': moe(670, 67, 200, 32.0, 1.69),
  'claude-opus-4-7': moe(670, 67, 200, 44.0, 1.28),
  'claude-opus-4-8': moe(670, 67, 200, 70.2, 0.8),
  'claude-opus-5': moe(670, 67, 200, 107.0, 2.23),
  'claude-opus-5-5': moe(670, 70, 200, 131.0, 2.27),
  'claude-sonnet-4-5-20250929': moe(440, 44, 132, 46.0, 1.03),
  'claude-sonnet-4-6': moe(440, 44, 132, 41.0, 0.79),
  'claude-sonnet-5': moe(293, 29, 88, 72.0, 1.1),
  'claude-sonnet-5-5': moe(293, 29, 88, 104.0, 1.37),
}

const lo = x => (typeof x === 'number' ? x : x.min)
const hi = x => (typeof x === 'number' ? x : x.max)
const mid = x => (lo(x) + hi(x)) / 2

/**
 * EcoLogits request IT energy (kWh, before PUE) for one parameter point.
 * Generation latency is TTFT + tokens / TPS when the model has throughput
 * data, else the fallback regression; requestLatency, when given, caps it
 * (as the EcoLogits tracers do with the measured wall-clock time).
 */
function itEnergyKwh({ active, total, outputTokens, batch, tps, ttft, requestLatency }) {
  const gpuPerToken = (v('gpu_energy_alpha') * Math.exp(v('gpu_energy_beta') * batch) * active + v('gpu_energy_gamma')) / 1000
  const latPerToken = tps ? 1 / tps : v('latency_alpha') * active + v('latency_beta') * batch + v('latency_gamma')
  const latency = Math.min(outputTokens * latPerToken + (ttft ?? 0), requestLatency)
  const memory = (v('memory_overhead') * total * v('quantization_bits')) / 8
  const gpus = 2 ** Math.ceil(Math.log2(Math.ceil(memory / v('gpu_memory'))))
  const server = (latency / 3600) * v('server_power') * (gpus / v('server_gpus')) / batch
  return server + gpus * outputTokens * gpuPerToken
}

/**
 * Energy of `outputTokens` generated by a model with the given parameter
 * counts (numbers or {min,max}, in billions).
 *
 * low  = min parameters × min PUE  (EcoLogits' RangeValue.min)
 * high = max parameters × max PUE  (EcoLogits' RangeValue.max)
 * central = midpoint parameters × midpoint PUE. EcoLogits publishes no
 * central value; this midpoint is ours and is labelled as such.
 *
 * A request with no output tokens is given no energy (ours: EcoLogits would
 * still charge the time to first token), so energy stays attributable to
 * output tokens alone.
 *
 * @returns {{low:number, central:number, high:number}} Wh
 */
export function energyWh({ active, total, outputTokens, batch = v('batch_size'), pue = v('datacenter_pue'), tps, ttft, requestLatency = Infinity }) {
  if (outputTokens <= 0) return { low: 0, central: 0, high: 0 }
  const at = (pick, pueAt) =>
    pueAt(pue) * 1000 * itEnergyKwh({ active: pick(active), total: pick(total), outputTokens, batch, tps, ttft, requestLatency })
  return { low: at(lo, lo), central: at(mid, mid), high: at(hi, hi) }
}

export const METHOD = { name: 'EcoLogits', version: '0.12.0', url: METHOD_URL }
