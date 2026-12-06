export type Range = { low: number; central: number; high: number }

/** Token counts for one row (a model, main loop or subagents). */
export type Tokens = { in: number; out: number; cr: number; cw: number; steps: number }

/** What a task is predicted and measured in: tokens by type, plus request milliseconds. */
export type Amounts = { in: number; out: number; cr: number; cw: number; ms: number }
export type Band = { in: Range; out: Range; cr: Range; cw: Range; ms: Range }

/** One model request. Numbers and model ids only: never prompt or file text. */
export type StepRec = {
  /** `${turnId}|${agentId ?? 'main'}|${index}`: dedupes a step seen twice. Session state only, not persisted. */
  key: string
  /** Local day, YYYY-MM-DD. */
  day: string
  at: number
  model: string
  /** True when a subagent made the request. */
  sub: boolean
  in: number
  out: number
  cr: number
  cw: number
  /** Wall-clock milliseconds of the request, from send to the end of its stream. */
  ms?: number
}

/** Session view settings; `method` is also saved to the data folder. */
/** `chart`: the method the Charts tab draws, when the person picked one there; absent follows `method`. `help`: the explanation open, if any. `period`: the Everyday tab's, absent for today. */
export type View = { method: string; compare: boolean; tab: 'totals' | 'everyday' | 'charts' | 'guide' | 'about'; metric: Metric; chart?: string; help?: string; period?: Period }

/** The prediction made when a prompt was submitted. Features are numbers and labels only. */
export type Task = {
  at: number
  type: string
  plan: boolean
  length: number
  files: number
  context: number
  model: string
  /** Turns this task type had learned from when predicted. */
  n: number
  base: Amounts
  band: Band
  /** Footprint of the band under `method`; null when the method cannot estimate the model. */
  est: { wh: Range; g: Range | null; ml: Range | null } | null
  method: string
}

/** A finished main-loop turn: its prediction and what it used (subagents included). */
export type TurnRec = Omit<Task, 'band' | 'est' | 'method'> & {
  day: string
  central: Amounts
  actual: Amounts
  reason: string
  /** The predicted band of total tokens (input + output + cache read + cache write). Absent in turns recorded before 0.2.0. */
  band?: { low: number; high: number }
}

export type Metric = 'wh' | 'g' | 'ml'
export type Kind = 'in' | 'cr' | 'cw' | 'out'

/** Chart 1: one point per day, oldest first. A day with no requests is a zero range. Null: the metric's factor is unavailable. */
export type Daily = { days: string[]; series: Record<Metric, Range[] | null>; requests: number; excluded: number }

/** Chart 2: a turn's estimated and actual tokens (input + output + cache read + cache write). */
export type TurnBar = { at: number; type: string; est: { low: number | null; central: number; high: number | null }; actual: number }

/**
 * Chart 3: today's tokens by type, and the energy each type accounts for: its
 * tokens run through the method alone. `energy` is null when the parts do not
 * add up to the whole (`separable` false): then no split is shown.
 */
export type Mix = { tokens: Record<Kind, number>; energy: Record<Kind, Range> | null; total: Range; separable: boolean; excluded: number }

/** `seq` counts recomputations: drawings are cached by it. */
export type Period = 'today' | 'month'
/** A period's footprint under one method: each metric's range, null where its factor is unavailable. */
export type Totals = { wh: Range; g: Range | null; ml: Range | null; requests: number }
export type ChartData = {
  seq: number; method: string; basis: 'location' | 'market'; today: string; daily: Daily; turns: TurnBar[]; mix: Mix
  totals: Record<Period, Totals>
}

declare module 'claude-code' {
  interface PluginState {
    'fluo-footprint': {
      /** This session's steps. */
      steps: Shaped<StepRec[]>
      /** Today's steps from other sessions' day files (no keys). */
      others: Shaped<{ day: string; steps: Omit<StepRec, 'key'>[] }>
      view: Shaped<View>
      /** The running task's prediction, shown above the prompt; null between tasks. */
      task: Shaped<Task | null>
      /** This session's finished turns. */
      turns: Shaped<TurnRec[]>
      /** What the Charts tab draws, by method id; recomputed when new data arrives, null until first computed. */
      charts: Shaped<Record<string, ChartData> | null>
    }
  }
}
