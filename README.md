# dsh-plugin-benchmark

**Read-only benchmark view: compares observed runs by token cost, error count and step count to spot regressions.**

This is one of 14 read-only observability plugins for the DSH agent lifecycle (theme: **Task Benchmark**). It reads only metadata from session events — never prompts, tool bodies, or file contents — and makes no network calls.

## Install

```powershell
dsh plugin --profile web add dsh-plugin-benchmark
```

Requires Node `^22.19.0 || >=24` and DSH `>=0.2.0-rc.2 <0.3.0`.

## 30-second demo

1. Use DSH normally for a few turns.
2. In any session, type `/bench`.
3. You get a compact, read-only report; use `/bench --json` for machine-readable output.

```text
[bench] 2 version(s) · cheapest=0.1.0
  0.1.0  ~900 tokens  0 error(s)  1 step(s)
  default  ~1540 tokens  1 error(s)  9 step(s)
```

## What it reads

Session event metadata only: event types, tool names, token counts, and route names. Credential-looking values are redacted before display. No file contents or prompts are read, stored, or transmitted.

## License

MIT — SSHOOTING.
