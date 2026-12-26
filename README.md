# fluo-footprint

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/fluo-logo-white.svg">
  <img src="docs/logo/fluo-logo-black.svg" width="240" alt="Fluo Technologies">
</picture>

A Claude Code mod that estimates the energy, carbon and water footprint of your Claude Code sessions. Every figure is shown as a range (low, central, high) with the method that produced it, because nobody outside Anthropic can measure this, and Anthropic publishes no per-token energy data.

Built by [Fluo Technologies](https://fluo.tech), a London B Corp. Free to use under the [Fluo Footprint Licence](LICENSE); see [NOTICE](NOTICE) for the parts under other licences.

> **Status: 0.9.0.** Measures real token usage per model request, estimates energy, carbon and water with switchable methods, predicts each task's footprint when you submit it (learning from your own turns), reports and exports by month, and charts the history in the pane. Read [Methodology](#methodology) before quoting any figure.

## What it does

- Records each model request's token counts as Claude Code reports them: input, output, cache read, cache write, model, and whether a subagent made it. Retries are not double-counted.
- Shows a pane beside the conversation with session and today totals in Wh, gCO₂e and mL of water, by model, with the method and its range. A button (or `/footprint compare`) shows every method side by side.

  <img src="docs/screenshots/totals-dark.png" width="600" alt="The Totals tab in the Claude Code desktop app, dark mode, under EcoLogits 0.8.2. This session, just started: 0 Wh, 0 gCO₂e, 0 mL. Today, all sessions: energy 4575 Wh (1835–7314), carbon 1600 gCO₂e (202–4142), water 21897 mL (5945–40071). By model: no model requests yet. Below: the method's notes, the carbon and water assumptions, and a Compare methods button.">

  <img src="docs/screenshots/CLI-light.png" width="600" alt="The same Totals tab in the terminal, light theme: tabs as bracketed text buttons, the same headings and figures in a monospaced font, and a [ Compare methods ] button.">

  *The Totals tab in the desktop app (dark) and in the terminal (light).*

- `/footprint method <name>` switches method: `ecologits` (default), `couch`, `watershed`. `cleer` is listed as unavailable, with the reason.
- When you submit a prompt, shows a dim estimate above the prompt (`est. X–Y Wh · A–B gCO₂e · C–D mL (method)`), and under the answer a dim note of estimated vs actual tokens and footprint. See [Prediction](#prediction).
- An **Everyday** tab: today's or this month's estimate as litres of water heated to the boil, smartphone charges, distance in an average petrol car, 500 mL bottles and seconds of a shower. See [Everyday terms](#everyday-terms).
- A **Charts** tab in the pane: daily footprint for 30 days, estimated vs actual tokens for the last 20 turns, and today's token mix. See [Charts](#charts).
- Explains itself: press **ⓘ** beside a method, figure or chart in the pane to open a short explanation (press again to close), or open the **Guide** tab for how the plugin works, each method, each chart and what is left out. Both work on every surface, with a mouse or a keyboard.
- An **About** tab: the Fluo logo with links to [fluo.tech](https://fluo.tech/), [LinkedIn](https://www.linkedin.com/company/fluotech) and [Instagram](https://www.instagram.com/fluo.tech/) under it, who makes the plugin, the Certified B Corporation badge and the 1% for the Planet logo (in the terminal, links to [bcorp.com](https://bcorp.com/) and [onepercentfortheplanet.org](https://www.onepercentfortheplanet.org/) in their place), then the licences. The links open only when you press them; the plugin itself still makes no network calls.

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/about-dark.png">
    <img src="docs/screenshots/about-light.png" width="600" alt="The About tab in the Claude Code desktop app: the Fluo Technologies logo, Website, LinkedIn and Instagram links under it, a paragraph about Fluo, the Certified B Corporation badge and the 1% for the Planet logo side by side, and the licence notice in dim text.">
  </picture>

- `/footprint` gives a summary for the session, today and this month. `/footprint export --month YYYY-MM` writes a CSV. See [Reports](#reports).
- Includes the `footprint-explainer` skill: it explains the methods in plain English, drafts disclosure wording that avoids greenwashing, and coaches on reducing use.
- Observe only: it never changes, blocks or delays what Claude does. If it fails, it logs a dim line and gets out of the way.
- Private: no network calls. It never stores prompts or file contents, only numbers, model ids and timestamps, in the plugin's local data folder (`~/.claude/plugins/data/fluo-footprint*/days/`).

## Install

Tested on Claude Code 2.1.337. Mods need 2.1.287 or later.

Install it from Fluo's plugin marketplace:

```sh
claude plugin marketplace add fluo-technologies/fluo-claude-plugins
claude plugin install fluo-footprint@fluo-claude-plugins
```

Or try it from a clone:

```sh
git clone https://github.com/fluo-technologies/fluo-footprint.git
claude --plugin-dir fluo-footprint
```

In the desktop app or VS Code, set `CLAUDE_CODE_PLUGIN_DIRS=/absolute/path/to/fluo-footprint` instead.

The pane opens by itself in terminals at least 144 columns wide; otherwise type `/footprint` to open it. A `--plugin-dir` copy and an installed copy keep separate data folders.

For the desktop app, VS Code and JetBrains IDEs, Claude chat (the explainer skill only), and to uninstall, see [Install on every platform](docs/platforms.md).

Options (in `/config`, or `pluginConfigs` in settings): `carbon_basis` (`location` or `market`), `serving_concurrency` (EcoLogits batch size, default 64), `suggest_above_wh` (off when empty; see below) and `distance_unit` (`auto`, `km` or `miles`; see [Everyday terms](#everyday-terms)).

## Reports

**`/footprint`** prints a summary and opens the pane:

```
Footprint · EcoLogits 0.12.0 · location-based carbon
- Session: 9.2 Wh (3.7–14.7) · 3.2 gCO₂e (0.41–8.3) · 44.2 mL (12.1–80.7) · 175k tokens, 12 requests
- Today: …
- 2026-12: …
```

Today and the month include your other sessions, read from the data folder.

**`/footprint export --month YYYY-MM`** (default: this month) writes `exports/footprint-YYYY-MM.csv` in the data folder, one row per day and model:

| Column | Meaning |
| --- | --- |
| `date`, `model` | local day of the request, model id as Claude Code reported it |
| `requests`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens` | counted, main loop and subagents together |
| `wh_*`, `gco2e_*`, `ml_*` | `low`, `central`, `high` under the active method; empty when the method cannot estimate the model (never guessed) |
| `method`, `method_version`, `carbon_basis` | what produced the figures |
| `estimated_as` | the model the method used for it, when it mapped a newer model to an older one |
| `factors_sha256`, `ecologits_sha256` | SHA-256 of `data/factors.json` and `methods/ecologits.js` as they were at export; check with `shasum -a 256 data/factors.json` |

The CSV is recomputed from stored token counts with the method, grid and data in force when you export, so switching method and exporting again gives that method's figures for the same tokens.

**The `footprint-explainer` skill** ([`skills/footprint-explainer/SKILL.md`](skills/footprint-explainer/SKILL.md)) loads in Claude Code with the mod. To use it in Claude chat, upload that folder as a skill. It explains each method, drafts disclosure wording (always ranges and the method; never "measured" or "carbon neutral"), and coaches on reducing use.

## Everyday terms

The pane's **Everyday** tab, between Totals and Charts, shows today's or this month's estimate under the active method as quantities people know. Each count is the estimate divided by one sourced figure from [`data/factors.json`](data/factors.json) (`equivalents`), so it carries the estimate's range: solid icons up to the central count, outlined ones up to the high end, and the numbers written beside them. Past 20 icons, each icon stands for 10, 100 and so on, and says so. Press **ⓘ** beside a comparison for what it means and its source.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/everyday-dark.png">
  <img src="docs/screenshots/everyday-light.png" width="600" alt="The Everyday tab in the Claude Code desktop app, Today selected, under EcoLogits 0.8.2: 4557 Wh (1828–7287), 1594 gCO₂e (201–4126) and 21814 mL (5922–39919) over 182 requests. Energy: 52.2 litres of water heated to the boil (20.9–83.5), each icon 10, and 240 smartphone charges (96.2–384), each icon 100. Carbon: 6.5 km in an average petrol car (0.82–16.9). Water: 43.6 500 mL bottles (11.8–79.8), each icon 10, and 2.3 minutes of a shower (0.63–5.3). Solid icons show the central estimate, outlined ones the high end; ⓘ buttons for each comparison below.">
</picture>

*The Everyday tab, today, in the desktop app.*

| Comparison | Per unit | Source |
| --- | --- | --- |
| Litres of water heated to the boil (energy) | 87.27 Wh to heat 1 kg of water from 25 °C to 100 °C | [NIST Chemistry WebBook, water](https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=2), liquid heat capacity (Shomate equation, Chase 1998) |
| Smartphone charges (energy) | 19 Wh a charge | [US EPA Greenhouse Gas Equivalencies Calculator, calculations and references](https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator-calculations-and-references) |
| Distance in an average petrol car (carbon) | 393 gCO₂e a mile (÷ 1.609344 for km) | the same EPA page, average US gasoline car or light truck |
| 500 mL bottles (water) | 500 mL | a definition |
| Seconds of a shower (water) | 157.7 mL a second (standard 2.5 gpm head); 126.2 for a WaterSense 2.0 gpm head, the high end | [US EPA WaterSense, Showerheads](https://www.epa.gov/watersense/showerheads) |

Limits:

- **Water to the boil** is heat into the water only. A kettle also loses heat and tap water is often colder than 25 °C, so a real kettle would boil fewer litres. No measured kettle figure could be read from a public source; the physics is exact and says what it is.
- **The car** is an average US car, to match the US grid assumed for carbon. A smaller or electric car would go further for the same carbon.
- **The shower** has no average flow on EPA's page; the range runs from a WaterSense head to a standard one. Past two minutes it is counted in minutes.
- **Distance** is in miles where the system's region drives in miles (US, UK, Liberia, Myanmar, read from `LC_ALL`, `LC_MEASUREMENT` or `LANG` and never stored) and km elsewhere, unless `distance_unit` says otherwise.
- **Today** counts what is saved after each turn, across sessions, so it can lag the Totals tab by the turn in progress.
- These comparisons give a sense of scale. They do not offset anything, and a disclosure should still lead with the estimate itself.

## Charts

The pane's **Charts** tab draws three charts from the stored token counts. The method buttons above them choose which method the charts use, starting with the active one (marked "(active)"); choosing one there changes only the charts, not the notes, totals or export. `/footprint method <name>` sets the active method and brings the charts back to it. Unavailable methods have no button. They are drawn locally by the mod's own code: no model call, no chart library, no built-in charts tool. They are drawn at the pane's width, from 280 to 680 pixels, so their text keeps its size in a narrow pane: titles and labels wrap, and the Everyday tab's icon rows wrap too.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/charts-dark.png">
  <img src="docs/screenshots/charts-light.png" width="600" alt="The Charts tab in the Claude Code desktop app, EcoLogits (active) and Wh selected. Chart 1: daily energy for the last 30 days, 11-07 to 12-06, a line over a shaded low–high range, flat at zero until 4557 Wh (1828–7287) on 2026-12-06. Chart 2: estimated vs actual tokens for the last 20 turns, grouped by task type (single-file edit, other); actual within the estimated range in 18 turns, above in 1, below in 1.">
</picture>

*The Charts tab in the desktop app. It follows your light or dark setting.*

1. **Daily footprint, last 30 days.** The central estimate as a line over its shaded low–high range, one point per day. The **Wh / gCO₂e / mL** buttons choose the metric. The central line is never drawn without its range.
2. **Estimated vs actual tokens, last 20 turns.** For each turn, the estimate made at submit (hatched bar to the central value, whisker across its range) beside the tokens actually counted (solid bar), grouped by task type. This shows how the learning loop is doing: whether actual use falls inside the range, and whether the ranges narrow.
3. **Today's token mix.** Input, cache read, cache write and output tokens as a stacked bar, and below it each type's share of the estimated energy under the chosen method.

Every chart shows the method and the word "estimate".

How they are drawn:

| Surface | Chart 1 | Charts 2 and 3 |
| --- | --- | --- |
| Desktop app, VS Code | SVG | SVG |
| Terminal | `Raster` sparkline: `░` range, `━` central | block characters: `▒` estimate, `█` actual; `▓ ░ ▒ █` for the four token types |
| Any other surface | the numbers as text | the numbers as text |

- **Light and dark mode:** a mod cannot tell which mode a surface is in. The colours are mid-tones with at least 3:1 contrast on white and on near-black (a test checks this). The SVGs carry a `prefers-color-scheme` rule that a surface may or may not apply. Series are always labelled and patterned, so no chart depends on colour alone.
- **When they update:** the chart data is computed for every available method at session start and after each turn ends; drawing, and switching method or metric, only reads it. New use in your other sessions appears after your next turn here, or the next session start.

Limits:

- **Chart 1:** a day with no recorded requests shows zero. Days are local calendar days. Only this install's data folder is read: other machines, and a `--plugin-dir` copy versus an installed copy, keep separate histories. Figures are recomputed with today's method and data, as the export is. The range is the same deliberately wide envelope as everywhere else (low uses every low, high every high).
- **Chart 2:** turns recorded before 0.2.0 kept only the central estimate, so they are drawn without a range and labelled "range not recorded". Tokens are all four types together. Task types come from the keyword classifier, so a mislabelled turn sits in the wrong group. Turns that were aborted or failed are shown, though they are not learned from.
- **Chart 3:** each type's share is found by running that type's tokens through the method alone. That is exact for Couch and Watershed, which add up per token type. Under EcoLogits it shows all energy as output, because EcoLogits counts output tokens only; under Watershed, cache tokens are charged at the input rate. If a method's parts ever do not add up to its whole, the chart says it cannot split the energy instead of guessing. The energy bar shows shares of the central estimate; the legend gives the range of each share across the low and high bounds. Requests of models the method cannot map are left out and counted.

## Methodology

A figure is made in four steps:

1. **Tokens are counted.** Claude Code reports each request's input, output, cache read and cache write tokens and its model. The mod records them as they are; nothing is estimated here.
2. **Energy is modelled** from tokens by a method (below). Each gives Wh as low, central and high.
3. **Carbon** = Wh × grid intensity; **water** = Wh × water per kWh. Ranges are combined bound by bound: the low uses every low and the high every high. This is a deliberately wide envelope, not a statistical interval.
4. **Predictions** (before a task runs) estimate tokens, then apply steps 2 and 3.

### Energy methods

Every method returns `{ wh: { low, central, high }, method, version, notes }` for one request's token counts. Models a method does not cover are matched to a family where it has one, and the pane shows the mapping (`estimated as …`). Models with no match get no estimate and are listed as excluded, never guessed. On one typical Claude Code request (Opus, 2k input, 500 output, 50k cache read, 1k cache write, 15 s), the methods give roughly 1.5–3.0 (EcoLogits, Opus 5.5), 2–4 (Couch) and 17–60 Wh (Watershed): they disagree by an order of magnitude, which is why the pane can show them side by side.

**EcoLogits 0.12.0** (`ecologits`, default), ported clean-room in [`methods/ecologits.js`](methods/ecologits.js) (MPL-2.0). Every coefficient there carries its source URL.
- Energy per request = PUE × (server energy + GPUs × GPU energy). GPU energy per output token is a fit on active parameters and batch size (α·e^(β·B)·P + γ) from the ML.ENERGY Leaderboard (vLLM on NVIDIA H100). GPUs = the 16-bit model's memory ÷ 80 GB, rounded up to a power of two. Server energy (1.2 kW per 8-GPU server) is shared across a batch of B = 64 requests. Generation time is EcoLogits' per-model OpenRouter time to first token + output tokens ÷ throughput, capped at the measured request time, as EcoLogits' own tracers do.
- **Counts output tokens only.** Input and cache tokens do not enter the model (EcoLogits 0.12.0 accepts them but says they "do not affect estimates yet"), so long-context work is under-represented. A request with no output is given no energy (ours: EcoLogits would still charge its time to first token).
- **Range:** low uses the model's minimum parameter estimate and EcoLogits' lowest PUE for Anthropic (1.09, AWS and Google); high uses the maximum and 1.14. Since 0.10 EcoLogits adds no fit-error band. The central value (midpoint parameters and PUE) is ours: EcoLogits publishes only the interval.
- **Model sizes are guesses.** Anthropic does not disclose parameter counts; EcoLogits flags its estimates `model-arch-not-released`. EcoLogits 0.12.0 has its own entries for Opus 4.5–5.5, Sonnet 4.5–5.5, Haiku 4.5 and 5.5, and Fable 5–5.2. Any other Claude model is mapped to the newest entry of its family (Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2).
- **Batch size 64 is EcoLogits' assumption.** It is a fixed value, not measured for Anthropic, and its uncertainty is not in the range. Change it with `serving_concurrency`.

**EcoLogits 0.8.2** (`ecologits-0.8.2`), the previous default, kept unchanged in [`methods/ecologits-0.8.2.js`](methods/ecologits-0.8.2.js) (MPL-2.0) so you can see how far the figures moved. Select it with `/footprint method ecologits-0.8.2` or compare it on the Totals tab. It is the 0.8.2 model as this plugin ran it up to 0.8.1: linear fits on A100 benchmarks with a ±1.96σ band, 4-bit models, PUE 1.2, energy divided by an unsourced serving concurrency of 32 (set under `methods.ecologits-0.8.2.concurrency` in [`data/factors.json`](data/factors.json), not by `serving_concurrency`), and current models mapped to Opus 4.1, Sonnet 4 and Claude 3.5 Haiku, with no estimate for Fable. On the same tokens it gives about ten times the 0.12.0 figure. Because only token counts are stored, it applies to all your history too.

**Couch (2026)** (`couch`). [Simon P. Couch, "Electricity use of AI coding agents"](https://simonpcouch.com/blog/2026-01-20-cc-impact/), 2026-01-20, CC BY-SA 4.0. Wh per million tokens: input 390, output 1950, cache write 490, cache read 39, one set for all models. Back-solved from Epoch AI's GPT-4o estimates and split by Anthropic's price ratios; its author calls it napkin math. Central and high are his published (deliberately pessimistic) factors; low is his own medium-context row (200 / 990), with cache values from his stated price ratios.

**Bistline et al. (Watershed), October 2026 update** (`watershed`). ["Estimating GHG Emissions from AI Use"](https://cdn.sanity.io/files/3ogo9b9g/production/2623a182a6099bf3ddb05cd17f4d23b653111a31.pdf), Table 2, Activity Tier defaults (arXiv v1: [2608.06733](https://arxiv.org/abs/2608.06733), whose factors differ). Electricity = (input × 0.29 + output × 0.87) Wh per 1,000 tokens × PUE 1.10 for hyperscalers (central); 0.70 / 2.1 × 1.56 for an unknown provider (high). Gemini-derived, not Claude-specific, and published as proposed defaults. It has no cached-token factor, so cache reads and writes count as input, which overstates Claude Code's heavily cached requests.

**CLEER** (`cleer`, unavailable). [Sustainable AI Group, CLEER-Text-0926](https://github.com/sustainableaigroup/CLEER), still its latest public release, publishes per-session energy for described workloads, not per-token factors, so it cannot be applied to token counts. Per-token "CLEER Factors" are sold under licence; the public sample of them is synthetic. Its public data is CC BY-NC 4.0.

### Carbon

gCO₂e = Wh × grid intensity, bound by bound (low × low, high × high). Operational only: no embodied or training emissions, no T&D losses.
- **Location-based (default):** EPA eGRID2023 (rev. 2), CO₂e total output rates: US average 349.7 g/kWh, range 110.1 (NYUP, cleanest contiguous-US subregion) to 566.3 (SRMW, dirtiest). US assumed because Anthropic does not disclose serving regions.
- **Market-based:** no provider publishes one per kWh. Central 64.6 g/kWh is derived from Google's 2026 Environmental Report (market-based Scope 2 ÷ electricity use, global, Google's own); high falls back to the US location-based average. Amazon publishes no figure that allows this calculation.

### Water

mL = IT energy × (on-site WUE + PUE × off-site WUE), where IT energy = the method's Wh ÷ the PUE it already includes. Water consumption, not withdrawal. The off-site term dominates.
- **On-site WUE** 0.32 L/kWh of IT energy (LBNL 2024 hyperscale median, 2023), range 0.12 (AWS 2025 global, a withdrawal figure) to 1.15 (Google 2024, consumption).
- **Off-site** 4.52 L/kWh of electricity (LBNL 2024, data-centre-weighted US average), low 3.14 (WRI 2020). Both include hydro reservoir evaporation; regional values exceed 5 L/kWh, so the high bound is likely low.
- **PUE** for methods that state none (Couch): 1.14 (AWS 2025).

All factors and their sources are in [`data/factors.json`](data/factors.json).

### Prediction

When you submit a prompt (slash commands excepted), the mod predicts the task's token use, then converts the band to Wh, gCO₂e and mL with the active method. No model is called.

1. **Classify.** Cheap text heuristics put the prompt in one of: question, single-file edit, multi-file change, refactor, research/web, other. Order: a URL or a word like "search" is research/web; a question (unless phrased as a request, "can you…") is a question; words like "refactor" or "rename" are a refactor; an edit verb is a multi-file change if two or more paths are named or a word like "across" appears, else a single-file edit. The features kept are numbers and labels: prompt length, paths mentioned, context size, model, plan mode. The prompt text is never stored.
2. **Base.** Each task type has an assumed number of model requests, *s*. Each request re-reads the context so far from cache and adds to it, so: cache read = *s* × context + growth × *s*(*s*−1)/2; cache write = *s* × growth; output = *s* × output per request; input = *s* × input per request.
3. **Band.** Per token type, base × exp(*m* ± *z*√*v*), *z* = 1.645 (a 90% band if errors were log-normal). Untrained, *m* = 0 and the band runs from base ÷ 3 to base × 3.
4. **Learn.** After each answered turn, per task type and token type, with *d* = ln((actual+1)/(base+1)) − *m*: *m* += α*d*, *v* = (1−α)(*v* + α*d*²), α = 0.3. Plan mode is learned in its own bucket. Aborted or failed turns are not learned from. Actual use includes subagents.

**Only token use is learned.** Energy, carbon and water are always computed from tokens by the active method, so switching method or grid changes the estimate at once and learning never hides a factor.

The starting numbers (requests per task type, tokens per request, the ×3 band, α, *z*) are our assumptions, not sourced figures, and are marked so in [`data/factors.json`](data/factors.json) under `prediction`. Learning replaces them with your own history: the note under the answer says "still learning" until a task type has learned from three turns. What was learned is in `learn.json` in the data folder; delete it to start over.

**Suggesting a smaller model (off by default).** Set `suggest_above_wh` to a number of Wh. When a prediction's high end is above it and a smaller model (Opus → Sonnet → Haiku) would use less under the same method, the mod asks once, in a dialog, whether to keep suggesting, and tells you to type `/model <name>` to switch. It never switches the model, never blocks the prompt, and "Stop for this session" silences it.

### Assumptions

These are ours, not from a source. Each is marked as an assumption in [`data/factors.json`](data/factors.json) or the code:

- **US grid.** Anthropic does not disclose where it serves requests.
- **EcoLogits central value:** midpoint parameters and PUE. EcoLogits publishes only the interval.
- **EcoLogits with no output:** a request that generates nothing is given no energy, though EcoLogits would charge its time to first token.
- **Model mapping:** current Claude models are estimated as the newest model of the same family that a method covers (shown as `estimated as …`). Models with no family match get no estimate.
- **Couch low bound:** his medium-context row, with cache factors from his stated price ratios.
- **Watershed:** cache tokens counted as input (it has no cache factor); its "unknown provider" defaults used as the high bound.
- **Market-based carbon:** a per-kWh intensity derived from Google's global figures, standing in for a provider that publishes none.
- **Water:** low, central and high picked across three sources (LBNL, AWS, Google), not one source's range; PUE 1.14 (AWS) used for water when a method states no PUE.
- **Latency cap:** EcoLogits generation time is capped at the measured request time, which includes network and queueing, so the cap is loose.
- **Prediction:** requests per task type, tokens per request, the ×3 untrained band, α = 0.3, z = 1.645, and the keyword classifier.
- **Days** are local calendar days at the time a request ended.

### Sources

Every value, its unit, the exact table or page and the date retrieved are in [`data/factors.json`](data/factors.json) and, for EcoLogits, [`methods/ecologits.js`](methods/ecologits.js).

| Used for | Source |
| --- | --- |
| EcoLogits method and coefficients | [EcoLogits 0.12.0 methodology](https://github.com/genai-impact/ecologits/blob/0.12.0/docs/methodology/llm_inference.md), [`llm.py`](https://github.com/genai-impact/ecologits/blob/0.12.0/ecologits/impacts/llm.py), [`models.json`](https://github.com/genai-impact/ecologits/blob/0.12.0/ecologits/data/models.json), Anthropic PUE in [`tracers/utils.py`](https://github.com/genai-impact/ecologits/blob/0.12.0/ecologits/tracers/utils.py) (MPL-2.0) |
| EcoLogits 0.8.2 (previous version) | [EcoLogits 0.8.2 methodology](https://github.com/genai-impact/ecologits/blob/0.8.2/docs/methodology/llm_inference.md), [`llm.py`](https://github.com/genai-impact/ecologits/blob/0.8.2/ecologits/impacts/llm.py), [`models.json`](https://github.com/genai-impact/ecologits/blob/0.8.2/ecologits/data/models.json) (MPL-2.0) |
| Couch method | [Simon P. Couch, "Electricity use of AI coding agents", 2026-01-20](https://simonpcouch.com/blog/2026-01-20-cc-impact/) (CC BY-SA 4.0) |
| Watershed method | [Bistline et al., "Estimating GHG Emissions from AI Use", October 2026 update, Table 2](https://cdn.sanity.io/files/3ogo9b9g/production/2623a182a6099bf3ddb05cd17f4d23b653111a31.pdf) |
| CLEER (why unavailable) | [Sustainable AI Group, CLEER-Text-0926](https://github.com/sustainableaigroup/CLEER) |
| Location-based carbon | [US EPA eGRID2023 Summary Tables, rev. 2, Table 1](https://www.epa.gov/system/files/documents/2025-06/summary_tables_rev2.xlsx) |
| Market-based carbon | [Google 2026 Environmental Report](https://sustainability.google/files/google-2026-environmental-report.pdf), pp. 90 and 93 |
| On-site water (central), off-site water (central, high) | [LBNL, Shehabi et al., 2024 United States Data Center Energy Usage Report](https://escholarship.org/content/qt32d6m0d1/qt32d6m0d1.pdf), Figure 4.5 and p. 57 |
| On-site water (low), PUE | [AWS 2025 Summary](https://sustainability.aboutamazon.com/2025-aws-summary.pdf), pp. 6 and 8 |
| On-site water (high) | Google, "Measuring the Environmental Impact of Delivering AI at Google Scale" ([arXiv 2508.15734](https://arxiv.org/abs/2508.15734)), sec. 3.3 |
| Off-site water (low) | WRI, Reig et al. 2020, *Guidance for Calculating Water Use Embedded in Purchased Electricity*, Appendix 2 |
| Everyday comparisons | NIST Chemistry WebBook (water), US EPA Greenhouse Gas Equivalencies Calculator, US EPA WaterSense: see [Everyday terms](#everyday-terms) |

### Known limitations

- Requests the mod cannot see are not counted: conversation compaction, summaries, auto-mode classifier calls, and other mods' model calls.
- Hardware is each method's assumption (EcoLogits: NVIDIA H100 80GB, 8-GPU AWS p5.48xlarge-like servers). The hardware Anthropic actually serves on is not modelled.
- No method is Claude-specific data: EcoLogits guesses model sizes, Couch and Watershed derive from GPT-4o and Gemini.
- These are modelled estimates, not measurements.
- The estimate appears once a prompt is submitted, not while typing: Claude Code raises no event for the text being typed.
- Task classification is keyword heuristics on English prompts; a mislabelled task still learns, but into the wrong bucket.
- `learn.json` is shared by your sessions; two sessions finishing at the same moment can lose one turn's lesson (it is re-read just before each write).
- Inference only: no embodied hardware emissions, model training, networks, client devices or transmission losses.
- EcoLogits ignores input and cache tokens; Watershed overstates cached tokens. The methods bracket the answer from different sides, which is why the pane can compare them.
- The CSV is recomputed at export time; it does not freeze the figures shown in an earlier session. The two hashes say which data produced it.

### Swapping in better data

- **A factor:** edit its `value` in [`data/factors.json`](data/factors.json) and update `source`, `url`, `retrieved` and `note` with what you actually read. Set `value` to `null` when no source supports it: the mod then shows `n/a`, never a guess.
- **Another grid:** replace `carbon.location` with your region's low, central and high g/kWh (for example a provider's disclosed serving region), and say so in `note`.
- **A per-token method:** add an entry under `methods` shaped like `couch`: `name`, `version`, `status`, `notes`, `pue`, `unit: "Wh/MTok"`, `models` (input, output, cacheRead and cacheWrite ranges per model) and `rules` (`{ "match": "opus", "to": "<model key>" }`). It appears in `/footprint method` and in the comparison without code changes.
- **EcoLogits data:** model sizes and coefficients are in [`methods/ecologits.js`](methods/ecologits.js) (0.12.0) and [`methods/ecologits-0.8.2.js`](methods/ecologits-0.8.2.js) (0.8.2), under MPL-2.0: changes to those files stay MPL-2.0. A CSV export hashes the file of the method it used.
