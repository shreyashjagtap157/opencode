# Subagent Execution Plan for IMPROVEMENT_PLAN.md

**Models:** Nemotron 3.5 Super (complex tasks) / Nemotron 3.5 Lightning (focused fixes)  
**Strategy:** Sequential phases with specialized subagents per domain  
**Coordination:** Each subagent writes results to shared files; next subagent reads prior output

---

## Phase 1: Foundation (P0 — No Dependencies)

### Subagent 1: Test Infrastructure Engineer
**Model:** Nemotron 3.5 Super  
**Scope:** Items 1.1, 1.2, 6.3, 12.1-12.4, 13.1-13.3, 2.1, 3.1, 5.1  
**Files to modify:**
- `packages/core/test/` — add tear tests for session/bus/config/permission
- `packages/server/test/` — add handler contract tests
- `packages/core/src/database/sqlite.bun.ts` — add PRAGMAs (WAL, page_size, auto_vacuum, mmap)
- `packages/core/src/database/path.ts` — set page_size at creation
- `install` script — add uninstall step, log rotation
- `.github/workflows/` — enforce `typecheck:tsc` in CI
- `packages/schema/src/model.ts:74`, `provider.ts:102` — replace `Schema.Any` with `Schema.Unknown`
- `packages/server/src/auth.ts:56-58` — require password on non-loopback

**Deliverable:** `phase1-test-infra-report.md` with test coverage stats, PRAGMA verification, security changes

---

### Subagent 2: TypeScript/Build Specialist
**Model:** Nemotron 3.5 Lightning  
**Scope:** Items 2.2, 2.3, 3.3, 7.4, 7.5  
**Files to modify:**
- `packages/client/script/generate.ts` — add `check:generated` pre-merge gate
- `packages/schema/src/model.ts:28-36` — `Model.Ref.parse()` returns `Effect.Effect<Ref, ParseError>`
- Audit all `Schema.optional` vs `optional()` usage across codebase
- `packages/ai/src/providers/*.ts` — route HTTP through `RequestExecutor`
- Run `bun check --no-script --explain` to find/remove dead code

**Deliverable:** `phase1-ts-build-report.md` with drift check status, parse() changes, lint fixes

---

## Phase 2: Core Domain (P1 — Depends on Phase 1)

### Subagent 3: Core Domain Engineer
**Model:** Nemotron 3.5 Super  
**Scope:** Items 4.1-4.4, 5.2-5.3, 6.1-6.2, 10.1-10.3, 12.5-12.8, 13.4, 14.1-14.3  
**Files to modify:**
- `packages/core/src/config.ts:446-451` — extract `project_overlay` resolution to pure function
- `packages/core/src/session/execution.ts` — document claim as recovery marker; add stale-claim detection
- `packages/core/src/permission.ts:85-87` — add `Context.Tag` for `Unattended`
- `packages/core/src/plugin.ts`, `packages/server/src/handlers/*.ts` — audit `Plugin.awaitActivation` usage
- `packages/core/src/bus.ts:238`, `config.ts:471`, `flag.ts:34` — replace `PubSub.unbounded` with bounded sliding
- `packages/core/src/config.ts:475-511` — verify `FiberMap.remove` on session/location shutdown
- `packages/core/src/database/` — add zstd column `data_zstd`, lazy migration, FTS5 external content, event partitioning
- `install` script — add `--portable` flag
- `packages/core/src/util/effect/layer-node.ts` — add `Layer.memoize` for expensive services
- `packages/server/src/routes.ts` — split `applicationServiceNodes` into essential + on-demand
- `packages/core/src/logger.ts` — structured logging with otel exporter option

**Deliverable:** `phase2-core-report.md` with claim detection, PubSub bounds, DB optimization status

---

### Subagent 4: Security/Windows Specialist
**Model:** Nemotron 3.5 Lightning  
**Scope:** Items 5.3, 5.4, 10.1-10.3, 7.4-7.5, 8.1, 9.1-9.3  
**Files to modify:**
- `packages/cli/src/index.ts:50-65` — audit secret flags, add `--secret` pattern
- `packages/server/src/auth.ts:177-183` — add TTL config for legacy tokens, rotate on password change
- `packages/cli/src/services/shell-select.ts` — add winget Git fallback, test on clean Windows VM
- `packages/cli/src/server-process.ts:145-155` — document filewatcher default, test @parcel/watcher
- `bunfig.toml` — verify bun-pty patch on ARM64
- `packages/plugin/AGENTS.md:7` — automate `cargo run -p opencode-plugin-spec -- --write` in CI
- `CHANGELOG.md` — deduplicate v2.6.7 Desktop PR links
- Add `bun run lint:effect-patterns` check for AGENTS.md drift
- Create `ARCHITECTURE.md` with layer diagram

**Deliverable:** `phase2-sec-win-report.md` with secret redaction audit, Windows fixes, docs updates

---

## Phase 3: Code Quality & Polish (P2 — Parallelizable)

### Subagent 5: Code Quality Engineer
**Model:** Nemotron 3.5 Lightning  
**Scope:** Items 7.1-7.3, 4.5, 5.4, 6.4, 8.2-8.3, 14.4-14.10  
**Files to modify:**
- Inline single-use helpers across codebase (apply early-return, dot notation)
- `packages/core/src/session/inbox.ts` — integration test for cross-session ID reuse rejection
- `packages/server/src/auth.ts:177-183` — token TTL config, rotation on password change
- `packages/core/src/codemode/repl.ts` — add `maxCachedBindings` config, LRU eviction
- `packages/schema/config/flag.ts:49-50` — telemetry event for `remote_gui_plugins`
- `packages/core/src/plugin.ts:90-94` — emit `PluginEvent.LoadFailed`
- `packages/core/src/config/` — generate TS types from `Config.Info` schema, fail build on mismatch
- AST-grep rule for permission rule linting
- `packages/core/src/session/compaction.ts` — emit `compaction.duration`, `compaction.tokensSaved`
- `packages/core/src/mcp/` — periodic ping for stdio/HTTP MCP servers, auto-reconnect
- `packages/core/src/tool/plugin/shell.ts`, `grep.ts` — stream partial results
- `packages/core/src/model.ts` — cancel warmup on model switch
- `packages/cli/script/build.ts` — add `bun build --compile --strip`

**Deliverable:** `phase3-quality-report.md` with inlined helpers count, test coverage, metrics added

---

## Execution Commands

```bash
# Phase 1 (sequential)
opencode subagent test-infra "Work on Phase 1 Test Infrastructure per SUBAGENT_PLAN.md Subagent 1"
opencode subagent ts-build "Work on Phase 1 TypeScript/Build per SUBAGENT_PLAN.md Subagent 2"

# Phase 2 (parallel after Phase 1)
opencode subagent core-domain "Work on Phase 2 Core Domain per SUBAGENT_PLAN.md Subagent 3"
opencode subagent sec-win "Work on Phase 2 Security/Windows per SUBAGENT_PLAN.md Subagent 4"

# Phase 3 (after Phase 2)
opencode subagent code-quality "Work on Phase 3 Code Quality per SUBAGENT_PLAN.md Subagent 5"
```

---

## Coordination Protocol

1. **Each subagent writes** `<phase>-<role>-report.md` to repo root
2. **Next subagent reads** all prior reports before starting
3. **Shared state** via `IMPROVEMENT_PLAN.md` — update checkboxes as done
4. **PR per subagent** — small, focused, conventional titles
5. **Verification** — run `bun run check` and `bun test` in affected packages

---

## Model Selection Guide

| Subagent | Model | Reason |
|----------|-------|--------|
| Test Infrastructure | Nemotron 3.5 Super | Complex tear test design, multi-package coordination |
| TypeScript/Build | Nemotron 3.5 Lightning | Focused lint/type fixes, mechanical changes |
| Core Domain | Nemotron 3.5 Super | Deep domain logic, Effect patterns, concurrency |
| Security/Windows | Nemotron 3.5 Lightning | Targeted audits, platform-specific fixes |
| Code Quality | Nemotron 3.5 Lightning | Mechanical refactoring, pattern application |

---

## Success Criteria

- [ ] All P0 items complete with tests
- [ ] `bun run check` passes on all packages
- [ ] `bun test` passes (including new tear tests)
- [ ] No `Schema.Any` in public contracts
- [ ] Server requires password on non-loopback
- [ ] PubSub bounded, FiberMap cleanup verified
- [ ] Database PRAGMAs + zstd compression active
- [ ] Windows installer has `--portable`, cleans old versions
- [ ] Structured logging + otel option available
- [ ] ARCHITECTURE.md created, CHANGELOG deduplicated