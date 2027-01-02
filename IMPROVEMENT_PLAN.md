# OpenCode Improvement Plan

**Generated from architectural audit of 125+ files across all packages**

---

## 1. Testing Gaps (Critical)

| # | Area | Issue | Fix | Priority |
|---|------|-------|-----|----------|
| 1.1 | `packages/core` | Opt-in unit tests; session/bus/config/permission paths largely untested | Add `@anomaly/tear` model-based tests for stateful domains (session lifecycle, bus replay, config reload) | P0 |
| 1.2 | `packages/server` | Same opt-in policy; handlers untested | Add handler contract tests (request→Core call→response) | P0 |
| 1.3 | `packages/ai` | Cassette tests only; no property-based tests for provider wire behavior | Add `fast-check` generators for request/response roundtrips | P1 |
| 1.4 | Windows CI | `bun test --no-isolate` hides test interference; flakiness documented in unit-tests skill | Enable isolation, fix shared-state leaks (globalThis, PubSub, Ref) | P1 |

---

## 2. TypeScript / Build System

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 2.1 | `bun check` ≠ `tsc` errors | Root AGENTS.md §Checks | Run `typecheck:tsc` in CI for every package; file minimal Bun repros for discrepancies | P0 |
| 2.2 | Generated file drift | `packages/client/script/generate.ts` | Make `check:generated` a required pre-merge gate | P1 |
| 2.3 | `noUnusedLocals: true` but dead code exists | Many packages | Run `bun check --no-script` with `--explain` to find and remove | P2 |

---

## 3. Schema / Contract Safety

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 3.1 | `Schema.Any` in `Model.Settings` / `Provider.Settings` | `packages/schema/src/model.ts:74`, `provider.ts:102` | Replace with `Schema.Unknown` + provider-side validation; keep escape hatch but typed | P0 |
| 3.2 | V1/V2 coexistence debt | `packages/schema/src/v1/`, 100+ migrations | **Keep V1 as-is until fully migrated**. Delete `v1/` subtree when legacy runtime retired; add migration to drop `session_search*` triggers before any table rebuild | P2 (deferred) |
| 3.3 | `Model.Ref.parse()` throws `Error` not `Effect` | `model.ts:28-36` | Return `Effect.Effect<Ref, ParseError>` for consistency | P1 |

---

## 4. Core Domain Hardening

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 4.1 | Config→Flag circular workaround | `config.ts:446-451` | Extract `project_overlay` resolution to a pure function testable without Flag service | P1 |
| 4.2 | `SessionExecution` claim not fenced | `session/execution.ts` | Document that claim is recovery marker only; add `stale-claim` detection on startup | P1 |
| 4.3 | `Permission.Unattended` Context.Ref untyped | `permission.ts:85-87` | Add `Context.Tag` with default `undefined` for type-safe access | P1 |
| 4.4 | `Plugin.awaitActivation` exists but handlers don't use it | `plugin.ts`, `handlers/*.ts` | Audit all handlers: either await activation or document why not-found is acceptable | P1 |
| 4.5 | `session_inbox` idempotency on synthetic IDs | `session/inbox.ts` | Add integration test for cross-session ID reuse rejection | P2 |

---

## 5. Security / Auth

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 5.1 | Server mode unauthenticated by default | `packages/server/src/auth.ts:56-58` | Require `OPENCODE_SERVER_PASSWORD` when binding to non-loopback; warn on loopback too | P0 |
| 5.2 | `opencode://` allowlist uses route path not URL | `routes.ts:330-335` | Good, but add test for bypass attempts (case-fold, `;`, `%2F`, HEAD→GET) | P1 |
| 5.3 | Secret redaction in CLI logs misses some flags | `cli/src/index.ts:50-65` | Audit all `--header`, `--env`, `--data`, `--answer` variants; add `--secret` flag pattern | P1 |
| 5.4 | Legacy session tokens never expire | `auth.ts:177-183` | Add TTL config; rotate on password change | P2 |

---

## 6. Performance / Resource Leaks

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 6.1 | `PubSub.unbounded` in Bus, Config, Flag | `bus.ts:238`, `config.ts:471`, `flag.ts:34` | Use bounded `PubSub.sliding` with backpressure; add metrics for queue depth | P1 |
| 6.2 | `FiberMap` watches never cleaned on Location delete | `config.ts:475-511` | Verify `FiberMap.remove` runs on `session.deleted` / `location` shutdown | P1 |
| 6.3 | `SessionSearchIndex` triggers orphaned on migration | `packages/core/AGENTS.md:9` | Add migration helper `dropSearchTriggers()`; call before any `session_v2`/`session_message` rebuild | P1 |
| 6.4 | `CodeModeRepl` cold bindings lazy-unload but no size bound | `codemode/repl.ts` | Add `maxCachedBindings` config; evict LRU on limit | P2 |

---

## 7. Code Quality / Consistency

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 7.1 | Single-use helpers extracted prematurely | Many files (AGENTS.md §Complex Logic) | Inline helpers used once; keep only `requireConfig`/`readMetadata` style | P2 |
| 7.2 | `else` blocks instead of early returns | Scattered | Apply early-return style (AGENTS.md §Control Flow) | P2 |
| 7.3 | Unnecessary destructuring | Scattered | Use dot notation (AGENTS.md §Destructuring) | P2 |
| 7.4 | `Schema.optional` vs package `optional()` inconsistency | `schema.ts:18` vs raw usage | Audit all optional fields; use package helper for encoded `undefined` omission | P1 |
| 7.5 | `effect/http` imports in `packages/ai` (lint-forbidden) | `ai/src/providers/*.ts` | Route all HTTP through `RequestExecutor`; fix remaining violations | P1 |

---

## 8. Plugin / Extension System

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 8.1 | GUI-experimental types synced from desktop manually | `plugin/AGENTS.md:7` | Automate `cargo run -p opencode-plugin-spec -- --write` in CI; fail build on drift | P1 |
| 8.2 | Remote GUI plugins opt-in but no audit log | `schema/config/flag.ts:49-50` | Add telemetry event when `remote_gui_plugins` enabled | P2 |
| 8.3 | Plugin `load()` swallows errors, logs warning only | `plugin.ts:90-94` | Emit `PluginEvent.LoadFailed` for observability | P2 |

---

## 9. Documentation / Developer Experience

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 9.1 | `CHANGELOG.md` has duplicate PR links | v2.6.7 Desktop section | Deduplicate (many PRs listed 2-3 times) | P2 |
| 9.2 | `AGENTS.md` files drift from reality | Multiple packages | Add `bun run lint:effect-patterns` check for common violations | P2 |
| 9.3 | No architecture diagram | Root | Add `ARCHITECTURE.md` with layer diagram (like `packages/desktop/ARCHITECTURE.md`) | P2 |

---

## 10. Windows-Specific

| # | Issue | Location | Fix | Priority |
|---|-------|----------|-----|----------|
| 10.1 | `gitbash` path detection | `cli/src/services/shell-select.ts` | Add fallback for `winget`-installed Git; test on clean Windows VM | P1 |
| 10.2 | `filewatcher` disabled by default on Windows | `cli/src/server-process.ts:145-155` | Document why; test with `@parcel/watcher` native module | P1 |
| 10.3 | `node-pty` build fails on ARM64 Windows | `bunfig.toml` patches | Verify `bun-pty@0.4.11.patch` works on all targets | P1 |

---

## 11. Runtime Migration: Bun → Rust/Rune (Memory Savings)

### Current Architecture
- **CLI/TUI**: Runs on Bun (`bun run --cwd packages/cli src/index.ts`)
- **Server**: Runs on Bun (`@opencode/server` package, compiled to Node via `bun build`)
- **Desktop (Rune)**: Native Rust + WebGPU browser app (separate Cargo workspace at `packages/desktop`)
- **Database**: SQLite via `bun:sqlite` (Bun's embedded SQLite) or `better-sqlite3` (Node)

### Feasibility Assessment

| Component | Can Move to Rust? | Effort | Memory Impact |
|-----------|-------------------|--------|---------------|
| **TUI** | Partially (already has Rune desktop app) | High | High — native UI uses less RAM than Bun + OpenTUI |
| **Server (HTTP API)** | Yes — rewrite `@opencode/server` in Rust using `axum`/`hyper` | Very High | High — Rust async runtime uses ~10-20MB vs Bun's ~50-100MB |
| **Core Domain Logic** | No — heavily Effect-TS dependent | Extreme | N/A — would require rewriting all of `packages/core` |
| **AI/Providers** | No — `@opencode/ai` is TypeScript, synced with `ai-rs` (Rust port exists separately) | N/A | `ai-rs` already exists as separate crate |
| **Database** | Already uses SQLite (C library) | N/A | No change — SQLite is same C library |

### Recommended Path (Incremental)

1. **Use Desktop (Rune) app** — Already native Rust + WebGPU, lower memory than Bun TUI
2. **Headless CLI with `--skip-web-ui`** — Avoids embedding Web bundle, reduces binary size
3. **Server in Rust** — Long-term: rewrite only the HTTP server layer (`packages/server`) in Rust, keeping Core on Bun via FFI or gRPC. But this is a **massive undertaking** (rewriting 40+ services, all handlers, Effect runtime).
4. **Embed `bun:sqlite` in Rust** — Use `sqlx` or `rusqlite` directly from Rust server; same SQLite, no memory win.

### Verdict
**Full Bun→Rust migration is not practical** for memory savings alone. The Desktop (Rune) app already provides a native alternative. The server runs on Bun and uses ~50-100MB — acceptable for a local dev tool. Focus on:
- Bounded PubSub (6.1)
- CodeModeRepl cache limits (6.4)
- Database vacuum/pragma tuning (see §12)

---

## 12. Database Optimization (Size & Performance)

### Current State
- SQLite via `bun:sqlite` (macOS) or Bun's bundled SQLite (Linux/Windows)
- Schema: `packages/core/src/database/schema.sql.ts` + 100+ migrations
- Tables: `session_v2`, `session_message`, `session_part`, `session_inbox`, `session_asset`, `blob`, `event`, `event_sequence`, etc.
- No compression; full-text search via `session_search*` triggers/views

### Optimizations (Safe, Additive)

| # | Optimization | Implementation | Impact |
|---|--------------|----------------|--------|
| 12.1 | `PRAGMA journal_mode = WAL` | Already default in Effect SQL; verify in `database/sqlite.bun.ts` | Better concurrency, smaller rollback journal |
| 12.2 | `PRAGMA page_size = 4096` | Set at DB creation in `database/path.ts` | Smaller pages = better compression for small rows |
| 12.3 | `PRAGMA auto_vacuum = INCREMENTAL` | Set at DB creation; run `incremental_vacuum` on idle | Reclaims free pages without full rewrite |
| 12.4 | `PRAGMA mmap_size = 268435456` (256MB) | Set in `database/sqlite.bun.ts` | Memory-mapped I/O for large reads |
| 12.5 | Compress `session_message.data` (JSON) | Add `zstd` column `data_zstd`; migrate lazily; read path tries zstd first | 60-80% size reduction for message blobs |
| 12.6 | `blob` table deduplication | Already has `media_blob` flag; ensure `blob_hash` index used | Avoids duplicate media storage |
| 12.7 | Partition `event` table by date | Add `event_YYYYMM` tables; migration only | Faster log reads, easier archival |
| 12.8 | `session_search` FTS5 with `content=` external | Use `content=session_message` to avoid duplicating text | Saves FTS index size |

### Migration Safety
- All PRAGMAs are **additive** (set at connection time, no schema change)
- Compression (12.5) requires new column + lazy migration — **additive only**, old JSON column kept
- FTS5 external content (12.8) — additive, creates new virtual table
- **No V1 migration changes** — keep V1 as-is per requirement

---

## 13. Windows Installation Cleanup

### Current Behavior (`install` script)
- Installs to `$HOME/.opencode/bin/opencode.exe`
- Modifies shell config (`.bashrc`, `.zshrc`, `config.fish`) to add to PATH
- Creates `%APPDATA%\opencode\` (config, database, logs)
- No files in `%LOCALAPPDATA%` or `%PROGRAMFILES%` by default

### Issues
| # | Issue | Fix |
|---|-------|-----|
| 13.1 | Installer doesn't clean up old versions | Add `uninstall` step before install; keep only latest |
| 13.2 | Database grows unbounded in `%APPDATA%\opencode\` | Add `PRAGMA auto_vacuum = INCREMENTAL` + periodic vacuum (12.3) |
| 13.3 | Logs accumulate in `%APPDATA%\opencode\logs\` | Add log rotation (max 10 files, 10MB each) in `core/logger.ts` |
| 13.4 | No portable/standalone option | Add `--portable` flag: installs to current dir, uses `./.opencode/` for data |

### Portable Mode Design
```bash
# New install option
./install --portable --dir ./opencode-portable
# Creates:
# ./opencode-portable/opencode.exe
# ./opencode-portable/.opencode/{config, data, logs}
# No shell PATH modification, no %APPDATA% usage
```

---

## 14. Additional Improvements (Post-Audit)

| # | Area | Improvement |
|---|------|-------------|
| 14.1 | **Effect Layer Memoization** | `Layer.memoize` for expensive service layers (Database, Project, LocationServiceMap) — avoids re-instantiation on hot reload |
| 14.2 | **Lazy Service Loading** | Split `applicationServiceNodes` in `routes.ts` into `essential` + `on-demand` (e.g., VideoGeneration, PushWatcher only when used) |
| 14.3 | **Structured Logging** | Replace `Effect.logInfo` with structured fields; add `otel` exporter option for observability |
| 14.4 | **Config Schema Validation at Build** | Generate TypeScript types from `Config.Info` schema; fail build if config JSON doesn't match |
| 14.5 | **Permission Rule Linter** | AST-grep rule to detect overlapping/contradictory permission rules in config |
| 14.6 | **Session Compaction Metrics** | Emit `compaction.duration`, `compaction.tokensSaved` for tuning |
| 14.7 | **MCP Server Health Checks** | Periodic ping for stdio/HTTP MCP servers; auto-reconnect on failure |
| 14.8 | **Tool Result Streaming** | For long-running tools (shell, search), stream partial results instead of buffering |
| 14.9 | **Model Warmup Cancellation** | Cancel warmup requests when session switches model (currently leaks) |
| 14.10 | **CLI Binary Stripping** | Add `bun build --compile --strip` for smaller distribution |

---

## Execution Order (Dependencies Resolved)

```
Phase 1 (P0 - Critical, No Dependencies):
  1.1, 1.2, 2.1, 3.1, 5.1, 6.3, 12.1-12.4, 13.1-13.3

Phase 2 (P1 - High, Depends on Phase 1):
  1.3, 1.4, 2.2, 3.3, 4.1-4.4, 5.2-5.3, 6.1-6.2, 7.4-7.5, 8.1, 10.1-10.3, 12.5-12.8, 13.4, 14.1-14.3

Phase 3 (P2 - Medium, Can Parallelize):
  1.5, 2.3, 3.2, 4.5, 5.4, 6.4, 7.1-7.3, 8.2-8.3, 9.1-9.3, 14.4-14.10
```

---

## What Remains Unchanged (By Design)

- V1 contracts (`packages/schema/src/v1/`) — keep until fully migrated
- Async plugin loading — "expected, not a bug" per AGENTS.md
- No sandbox — SECURITY.md: permission is UX, not isolation
- Effect-TS generic complexity in Protocol — necessary for type-safe HttpApi
- Bun as runtime for Core/CLI/TUI — Desktop (Rune) is the native alternative