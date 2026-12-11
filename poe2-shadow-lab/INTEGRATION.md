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
