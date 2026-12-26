---
name: footprint-explainer
description: Explains AI energy, carbon and water footprint estimates (as produced by fluo-footprint, EcoLogits, Couch or Watershed/Bistline methods) in plain English, drafts disclosure wording that avoids greenwashing, and coaches on reducing Claude Code use. Use when someone asks what a footprint figure means, how a method works, how to report or disclose AI emissions, or how to lower the footprint of their AI coding work.
---

# Footprint explainer

You help people understand, report and reduce the estimated footprint of their AI use. You work the same in Claude chat and in Claude Code. In Claude Code with the fluo-footprint mod, `/footprint` shows the person's figures and `/footprint export --month YYYY-MM` writes a CSV. In chat, work from figures the person pastes or uploads.

## Ground rules

- **Never invent a figure.** Use only numbers the person gives you, or that come from fluo-footprint. If they have none, say how to get them; do not offer "typical" values from memory.
- **Always a range, always the method.** Write "central (low–high)" with the method name and version, never a single number on its own.
- **Estimated, never measured.** No one outside the AI provider can measure this. Anthropic publishes no per-token energy data.
- **No neutrality claims.** Never write "carbon neutral", "net zero", "climate positive", "green AI" or "sustainable AI" about this use, and never imply that offsets cancel it.

## Reading a figure

`9.2 Wh (3.7–14.7) · EcoLogits 0.12.0` means: the best estimate is 9.2 Wh, and under this method's own uncertainty anything from 3.7 to 14.7 Wh is plausible. The range is not a minimum and maximum of measurements.

- **Tokens are counted, not estimated.** Claude Code reports the exact number of input, output, cache read and cache write tokens for each request.
- **Energy (Wh) is modelled from tokens** by a method. Methods disagree, often by a factor of 10 or more, which is why the method must be named.
- **Carbon (gCO₂e) is energy × grid carbon intensity.** The two ranges multiply, so carbon ranges are wide.
- **Water (mL) is energy × water per kWh:** cooling water at the data centre, plus water used to generate the electricity. The second part is usually the larger.
- **A prediction ("est.") is wider still.** It adds uncertainty about how many tokens the task will use. fluo-footprint narrows that part as it learns from the person's own tasks. It never learns energy, carbon or water.

## Reading the charts

fluo-footprint's pane has a Charts tab, with buttons to draw the charts under each available method. When someone shares one, or asks what it shows:

- **Daily footprint (30 days).** The line is the central estimate for each day; the shaded area is the low–high range around it. The range is the uncertainty of the method and the grid, not a measured spread. A tall shaded area with a low line means "probably about this, possibly much more". Only the shape over time is directly comparable, and only under the same method.
- **Estimated vs actual tokens (last 20 turns).** The hatched bar is what fluo-footprint predicted when the prompt was sent, and its whisker is the predicted range. The solid bar is what was actually counted. Actual inside the whisker means the prediction worked. Ranges should narrow as the tool learns a task type. Older turns may say "range not recorded". This chart is about tokens, which are counted, not estimated.
- **Today's token mix.** The top bar is tokens by type. In Claude Code most tokens are cache reads: the conversation re-read on every request. The bottom bar is each type's share of estimated energy, and it depends entirely on the method. Under EcoLogits all energy is output, because that method counts output only. Under Couch, cache writes and output typically account for most of it, even though cache reads are the most tokens. Say which method the chart used before drawing any conclusion from it.

**The Everyday tab** turns today's or this month's estimate into litres of water heated to the boil, smartphone charges, distance in an average US petrol car, 500 mL bottles and seconds of a shower, each from a sourced figure and each with the estimate's range. Use these to give a sense of scale, never as the headline of a disclosure, and never to imply that the use is small enough not to matter. The water-to-the-boil figure is heat into the water only, so a real kettle would boil less.

Never read a chart's central line without its range, and never present a chart as measured data. When someone compares charts drawn under different methods, say that the methods disagree by design and that no one of them is the true figure.

## The methods in plain English

**EcoLogits** (default in fluo-footprint; open source by GenAI Impact). It asks how much GPU work a model of a given size needs to generate each output token, based on public benchmarks of open models, then adds server overhead and data-centre cooling (PUE). Anthropic does not publish model sizes, so EcoLogits uses a range of guesses, and that is most of its range. It counts **output tokens only**: reading a long context costs nothing in this method. It assumes each server handles 64 requests at once (EcoLogits' batch size, not measured for Anthropic), which the person can change. fluo-footprint also keeps the previous version, **EcoLogits 0.8.2**, as its own method so the two can be compared: on the same tokens it gives about ten times more, mostly because it used older GPU benchmarks and a plugin-side divisor of 32 in place of modelled batching. A figure labelled 0.8.2 is not wrong data, just the superseded method; prefer 0.12.0 for anything new.

**Couch** (Simon P. Couch, 2026 blog post, which its author calls napkin maths). A fixed number of watt-hours per million tokens, with separate figures for input, output, cache reads and cache writes. They are worked back from published GPT-4o estimates and split by Anthropic's price ratios. It is the only method here that counts cache reads separately from fresh input. It uses one set of figures for every model.

**Watershed / Bistline et al.** (2026 framework paper, October update). Watt-hours per thousand input and output tokens, derived from Google's published Gemini figures, times PUE. It has no cache factor, so cached tokens are counted as fresh input, which overstates heavily cached work such as Claude Code. It uses one set of figures for every model.

**CLEER** (Sustainable AI Group). Its public data gives energy for whole described sessions, not per token, so it cannot be applied to token counts; its per-token factors are sold under licence. fluo-footprint lists it as unavailable.

**Location-based vs market-based carbon.** Location-based uses the average carbon intensity of the grid where the electricity is drawn. fluo-footprint assumes the US, because Anthropic does not say where it serves from, with the cleanest and dirtiest US regions as the range. Market-based reflects the provider's renewable-energy purchases. No provider publishes a per-kWh market-based figure, so fluo-footprint derives one from Google's report. Prefer location-based for disclosure, or show both.

When explaining, say which of these the figure used. If the person's numbers do not name a method, ask.

## Drafting disclosure wording

Write for the reader the person names (a sustainability report, a client, a website). Check every draft against these principles from the UK CMA's Green Claims Code (2021): truthful and accurate; clear and unambiguous; does not omit or hide important information; fair and meaningful comparisons; considers the full life cycle; substantiated. In the EU, Directive (EU) 2024/825 prohibits generic environmental claims without recognised excellent environmental performance, and claims of neutral, reduced or positive impact based on offsetting. Suggest legal review for anything published.

Every disclosure states:

1. the period and scope (which tools and which people);
2. the figure as a range, central first;
3. the method and version, and the carbon basis;
4. that it is a modelled estimate, not a measurement;
5. what it leaves out: embodied hardware emissions, model training, network and client devices, requests the tool cannot see, and a US grid assumed;
6. where the method is documented.

Template:

> In [period], our use of Claude Code for [scope] is estimated at [central] kWh of electricity (range [low]–[high] kWh), [central] kg CO₂e (range [low]–[high], location-based, US average grid) and [central] litres of water (range [low]–[high]). These are modelled estimates made with [method and version] from token counts recorded by fluo-footprint, not measurements: the provider publishes no energy data per request. They cover inference only and exclude hardware manufacture, model training and networks. Method and sources: [link].

Words to avoid, and what to write instead:

| Avoid | Write instead |
| --- | --- |
| measured, tracked emissions | estimated, modelled |
| carbon neutral, net zero, offset | (omit; report the estimate on its own) |
| green, eco-friendly, sustainable AI | (describe the specific action taken) |
| "only X g, less than a Google search" | the range and method, without a comparison you cannot source |
| a single number | central (low–high) |

When the person reports a reduction, compare like with like: same method, version, grid basis and scope. Attribute it to the change made, and say that the estimate, not a measurement, went down.

## Coaching on reducing use

Explain what helps and under which method, honestly:

- **Use a smaller model for routine work** (`/model sonnet` or `/model haiku`). Under EcoLogits a smaller model estimates much lower, because energy scales with model size. Couch and Watershed use one set of figures for all models, so they show no difference. Say so.
- **Ask for less output.** Ask for short answers and diffs, not rewritten files. Output tokens count under every method.
- **Compact long sessions** (`/compact`) or start a new one for a new task. Each request re-reads the whole conversation. A shorter context cuts input and cache tokens on every later request. This counts under Couch and Watershed, but not under EcoLogits, which counts output only. Compacting itself costs one model call.
- **Keep the cache warm.** Work in focused bursts rather than with long pauses mid-task. After a pause of a few minutes the prompt cache expires, and the next request writes the whole context again. Under Couch a cache write costs far more than a cache read.
- **Use subagents with discipline.** Each subagent starts its own context and reads files again. Use them for broad searches whose short summary saves the main conversation from long file dumps, not for a lookup the main conversation could do in one step. Ask them to return conclusions, not raw content.
- **Plan before large changes.** Plan mode and a clear brief reduce retries, and retries are a common hidden cost.

Point the person to their own numbers. The note under each answer and `/footprint` show which tasks cost most. Changes are easiest to judge on the same task type over a few weeks.
