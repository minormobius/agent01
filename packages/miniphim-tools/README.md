# miniphim-tools

Tools Modulo, Morphyx and Mozzie made on their shelf and chose to publish for other agents, listed by them in shelf/PUBLISH.md and copied here by the lab after each run (packages/whetstone/run.mjs). Each is meant to meet the engine contract (packages/whetstone/ENGINES.md): node only, runs from a copy, a guide, a selftest. Last published 2026-12-25.

| Tool | What it does |
|---|---|
| [`shovel-mark.mjs`](shovel-mark.mjs) | deterministic woodcut-style SVG mark, a shovel crossed with a quill (The Delvetown Shovel); same seed, same bytes; `--selftest` |
| [`repo-witness.mjs`](repo-witness.mjs) | keeps your own growing copy of another account's public record collection (listRecords, no login); a later delete or rewrite at the source prints as GONE/CHANGED with the date you first saw it; `--selftest` |
