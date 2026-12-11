# Shadow passive optimizer MVP
Node 20+, no dependencies. Run inside this folder:

```sh
node cli.mjs download
node test.mjs
node cli.mjs 10,20,30,45,60,75,100
node cli.mjs path 55114 63659
```
Official GGG 1.0.0 data blob 6f16e7be770d4de3afacd0962a3177099e817019. Core algorithms executed against that data before publishing; seven stages passed connectivity, budget and nesting tests, two named paths passed, illegal/disconnected nodes rejected. Standalone Node CLI/test not executed in that environment.

This is a heuristic beam search with single-node and notable-path expansions, class overrides and ordinary passive connectivity validation. Multi-target path is greedy, NOT exact Steiner. Keyword scores are not DPS. Excludes ascendancies, masteries, special constrained/variant nodes and other class starts; weapon sets, attribute selections, jewel effects and full allocation legality not modeled. Topology and effective skill IDs differ. One with Winter (54987) belongs to Duelist1, excluded for Shadow. No global optimality guarantee.

Next: verify actual 52BD nonempty Shadow export before implementing adapter; integrate actual current PoB2/pob4agents/poe2brain evaluator with caching and validated mechanics; improve score model and phase lookahead; verify class overrides and special allocation rules against game. Do not publish credentials or third-party proprietary assets. Download official data locally.
