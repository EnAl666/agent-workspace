# MVP 0.2 — side-screen integration

Use Node 20+; cd into poe2-shadow-lab; run node cli.mjs download, node test-service.mjs, node server.mjs. Defaults to loopback 127.0.0.1:8765. Existing dashboard backend should proxy requests; no browser CORS permission by design. No credentials, no outbound data transmission except explicit official download. Do not expose to LAN/public internet. CPU-bound synchronous search, not production multi-user service.

GET /health — status and evaluation type. GET /tree — graph nodes with topology IDs, effective skill IDs, coordinates, links, stats and root. POST /recommend — application/json; example:

```json
{
  "snapshot": {
    "class": "Shadow",
    "allocatedNodeIds": []
  },
  "availablePoints": 10,
  "profile": "balanced",
  "features": {
    "necrotic": false,
    "poison": false
  }
}
```

snapshot.allocatedNodeIds must contain ordinary passive IDs only, without class start, ascendancy or weapon sets. idFormat defaults to topology; effective supported via unambiguous reverse mapping. Never silently drop unsupported IDs. availablePoints 1..20, total <=150. profile balanced/boss/survival/clear. Optional feature booleans trap, freeze, impale, poison, necrotic, stealth, spell, crit. Defaults suited to freezing impale trap, not inferred from PoB. Response candidates contain ordered added IDs, full allocations, effective IDs, profile-dependent heuristic gain, per-node contributions and skipped lines. Distinct profiles are alternatives, not true Pareto front. Do not compare their raw scores. Render added nodes highlighted on tree; use returned order. Real PoB snapshot schema not yet inspected: write a small mapping in existing dashboard backend. Do not send raw credentials or unrelated snapshot data. No automatic in-game actions.

Validation: core executed against official 1.0.0 data in JS runtime, empty 10-point and incremental 5-point search passed; unsupported Necrosectomy scored zero with necrotic false, disconnected allocation rejected. HTTP listener and actual Node runner not tested here. Regex model is incomplete, conditional and numeric approximations are not DPS; 52BD adapter and PoB evaluator remain pending. Next: use full-set evaluator, batch PoB measurements, background worker, snapshot schema adapter, verified sharing links.

## MVP 0.3: Leveling strategy
GET /leveling/stages returns seven provisional stage definitions.
POST /leveling accepts a normalized snapshot directly:
```json
{"level":31,"class":"Shadow","skills":["Freezing Trap","Shroud","Concussive Trap"],"allocatedNodeIds":[],"resistances":{"fire":40,"cold":75,"lightning":55},"problem":"cooldown"}
```
All fields except level are optional. skills is a list of English skill names, not support gems. allocatedNodeIds uses ordinary topology IDs, excluding start/ascendancy/weapon-set nodes; normalize effective IDs with existing resolveSnapshot before calling if needed. Unknown skills inventory produces null missingSkills, not a false missing alert. Unknown allocation produces null targetRoutes. Routes are independent shortest paths from the current allocation, not a joint or optimal leveling plan. Resistances must be actual current effective values. problem supports freeze/cooldown.
Chapter labels are approximate and do not replace Client.txt area detection. Guide claims are provisional from earlier pre-release research, not live-tested skill mechanics.
Run node test-leveling.mjs after downloading data. Core stage coverage and target reachability tested for every level 1–100 in JS runtime; Node HTTP end-to-end still pending. See sample-leveling.json.

## MVP 0.4: scenario rotation and partial build evaluation
POST /simulate accepts flat numeric parameter overrides; omitted values are **synthetic defaults**, not gem data. See sample-rotation.json for complete parameters and event trace. cooldownRecovery and rearmChance are fractions (0.3 = 30%). POST /simulate/compare accepts {"base":{},"variants":[{"name":"CDR","overrides":{"cooldownRecovery":0.3}}],"seeds":[42,43,44,45,46]}. Outputs model damage/second, freeze/consume counts, unused consumes, impale throughput, rearms, mana blocks and idle actions. Common seeds provide reproducibility, not statistical confidence. Simulation assumes single stationary target, automatic trap triggering on arming, sequential cooldown recharge and simplified freeze/impale; no Detonate, Darkness, hit mitigation, player movement or actual gem-level data.
POST /evaluate accepts {"initialNodeIds":[],"candidates":[{"name":"candidate","allocatedNodeIds":["..."]}],"base":{},"rearmStacking":"ignore"}. Supply full valid topology allocations, e.g. from /recommend; base must already include current allocations. Maps exact ordinary-node freeze consume, trap limit and unconditional CDR lines to simulation deltas. Rearm is unmapped by default; opt in to independent-probability assumption via "independent". Reports all mapped and unmapped lines; trap skill level, damage and defenses remain unmapped. This is a partial scenario comparison, not a replacement for PoB or integrated optimizer scoring. The recommendation endpoint remains heuristic.
Run node test-rotation.mjs and node test-evaluator.mjs (latter requires data.json). Core invariants and Specialty Sapper mapping/baseline no-double-count checked in JS runtime. Node HTTP and local CLI not run here. No live game verification. Next: verified versioned skill data, validated interaction rules, actual PoB snapshots and full-set scoring.
