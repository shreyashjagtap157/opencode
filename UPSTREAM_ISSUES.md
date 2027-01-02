# Upstream Issues to Work On (Manual)

These are issues in external dependencies that affect OpenCode and need to be filed/upstreamed manually. Each includes description, affected packages, and suggested action.

---

## 1. Bun Runtime Issues

### 1.1 `bun check` vs `tsc` Type Discrepancies
- **Description**: `bun check` (Bun's TypeScript checker) reports different errors than official `tsc` (@typescript/native). Known gaps: declaration emit errors (TS5088, TS2883), generic inference differences, conditional type resolution.
- **Affected**: All packages — CI runs `typecheck:tsc` but local dev uses `bun check`
- **Upstream**: https://github.com/oven-sh/bun/issues/46536 (tracking)
- **Action**: File minimal, dependency-free repros for each discrepancy encountered. Tag with `typescript`, `typechecker`.

### 1.2 `bun:sqlite` macOS System Library Version
- **Description**: On macOS, `bun:sqlite` loads system `libsqlite3.dylib` (3.39.4 on macOS 13.0, 3.39.5 on 13.1-14.1, 3.43.2 on 14.2+). Linux/Windows use Bun's bundled SQLite (current). This causes macOS-specific SQL failures (e.g., `concat()`, `string_agg()`, `jsonb` functions, `->`/`->>` operators, `unixepoch()`).
- **Affected**: `packages/core/src/database/`, all migrations
- **Upstream**: https://github.com/oven-sh/bun/issues (search for "sqlite version macOS")
- **Action**: Request Bun to bundle SQLite on macOS or document minimum macOS version per SQLite feature. Workaround: avoid SQL newer than 3.39.4.

### 1.3 `bun test --no-isolate` Shared State Leaks
- **Description**: Tests run with `--no-isolate` (for speed) share `globalThis`, `PubSub`, `Ref`, `FiberMap` state across test files. Causes flaky failures on Windows CI.
- **Affected**: All packages with tests
- **Upstream**: https://github.com/oven-sh/bun/issues (search for "test isolation")
- **Action**: Request proper test isolation mode that resets Effect runtime state between files. Workaround: enable `--isolate` and fix leaks.

### 1.4 `bun build --compile` Binary Size / Stripping
- **Description**: Compiled CLI binary includes debug symbols and unused code. No `--strip` equivalent for Windows/macOS.
- **Affected**: `packages/cli` (binary distribution)
- **Upstream**: https://github.com/oven-sh/bun/issues (search for "compile strip binary size")
- **Action**: Request `--strip` flag for `bun build --compile`.

### 1.5 `@parcel/watcher` Native Module on Windows ARM64
- **Description**: File watcher native binding fails to load on Windows ARM64 in some environments.
- **Affected**: `packages/core/src/filesystem/watcher.ts`, `packages/cli/src/server-process.ts`
- **Upstream**: https://github.com/parcel/watcher
- **Action**: Test on clean Windows ARM64 VM; file issue with reproduction.

---

## 2. Effect-TS Issues

### 2.1 `HttpApi` Generic Complexity / Type Inference
- **Description**: `HttpApi` group composition with multiple middleware keys (`LocationId`, `SessionLocationId`, `FormLocationId`) creates extremely complex types. Error messages are unreadable; inference fails in handlers.
- **Affected**: `packages/protocol/src/api.ts`, `packages/server/src/handlers/*.ts`
- **Upstream**: https://github.com/Effect-TS/effect (search for "HttpApi generics")
- **Action**: Request better type inference for middleware composition; simpler group API.

### 2.2 `Schema.Any` in Public Contracts Warning
- **Description**: Effect Schema allows `Schema.Any` but recommends against it in public contracts. OpenCode uses it in `Model.Settings`/`Provider.Settings` for provider extensions. No migration path to `Schema.Unknown` with validation.
- **Affected**: `packages/schema/src/model.ts:74`, `provider.ts:102`
- **Upstream**: https://github.com/Effect-TS/effect (search for "Schema.Any public contract")
- **Action**: Request `Schema.Extensible` or similar pattern for "known fields + unknown passthrough".

### 2.3 `PubSub.unbounded` No Backpressure
- **Description**: `PubSub.unbounded` can grow indefinitely under load. No built-in sliding/bounded variant with backpressure signaling.
- **Affected**: `packages/core/src/bus.ts:238`, `config.ts:471`, `flag.ts:34`
- **Upstream**: https://github.com/Effect-TS/effect (search for "PubSub backpressure")
- **Action**: Request `PubSub.bounded(capacity)` with `offer` returning `Effect<Boolean>` or `PubSub.sliding` with overflow metric.

### 2.4 `LayerNode` / `makeGlobalNode` Windows Process Spawn Cost
- **Description**: `LayerNode` compiles service graph; on Windows, process spawn for child services is slow (~100-500ms per spawn). Affects test startup and CLI cold start.
- **Affected**: `packages/core/src/util/effect/layer-node.ts`, `packages/server/src/routes.ts`
- **Upstream**: https://github.com/Effect-TS/effect (search for "LayerNode Windows spawn")
- **Action**: Request service graph caching or lazy compilation on Windows.

### 2.5 Effect Runtime Finalizer Ordering
- **Description**: `Effect.addFinalizer` runs in LIFO order, but `Scope.close` with `Exit.Failure` may skip finalizers. Causes resource leaks (DB connections, watchers) on test failures.
- **Affected**: All packages using `Effect.addFinalizer` / `Scope`
- **Upstream**: https://github.com/Effect-TS/effect (search for "finalizer ordering scope close")
- **Action**: Request guaranteed finalizer execution on all exit types.

---

## 3. SQLite / Drizzle Issues

### 3.1 Drizzle `legacy_alter_table = OFF` on Linux/Windows
- **Description**: When a migration rebuilds a table with triggers/views (e.g., `session_search*`), Drizzle's `legacy_alter_table = OFF` (default) causes failure. macOS uses `ON` and silently orphans triggers.
- **Affected**: `packages/core/src/database/migration/`, `SessionSearchIndex`
- **Upstream**: https://github.com/drizzle-team/drizzle-orm (search for "legacy_alter_table triggers")
- **Action**: Request trigger/view preservation during table rebuild, or explicit `DROP TRIGGER` generation.

### 3.2 Drizzle SQLite `jsonb` Functions Not Available
- **Description**: SQLite 3.45+ added `jsonb` functions (`jsonb_extract`, `jsonb_set`, etc.). Drizzle doesn't expose them; raw SQL required.
- **Affected**: `packages/core/src/database/schema.sql.ts`, any JSON querying
- **Upstream**: https://github.com/drizzle-team/drizzle-orm (search for "jsonb sqlite")
- **Action**: Request `sql` helper for `jsonb_*` functions.

### 3.3 SQLite `auto_vacuum = INCREMENTAL` Not Exposed
- **Description**: Effect SQL / Bun SQLite don't expose `PRAGMA auto_vacuum = INCREMENTAL` or `incremental_vacuum(N)` in API.
- **Affected**: Database optimization (§12.3)
- **Upstream**: https://github.com/Effect-TS/effect (search for "sqlite pragma auto_vacuum")
- **Action**: Request `SqlClient.pragma()` or connection options for vacuum control.

---

## 4. SolidJS / OpenTUI Issues

### 4.1 OpenTUI Renderer Memory Leak on Resize
- **Description**: Repeated terminal resize causes memory growth in `@opentui/core` renderer. Suspected: `useTerminalDimensions` creates new listeners without cleanup.
- **Affected**: `packages/tui/src/util/terminal-dimensions.ts`, all TUI components
- **Upstream**: https://github.com/opentui/opentui (search for "resize memory leak")
- **Action**: Profile with `--inspect`; file minimal reproduction.

### 4.2 `@opentui/solid` `useTerminalDimensions` Duplicate Listeners
- **Description**: Each call to `useTerminalDimensions` adds a resize listener. AGENTS.md documents workaround: use `src/util/terminal-dimensions` shared listener.
- **Affected**: `packages/tui/.oxlintrc.json` override rule
- **Upstream**: https://github.com/opentui/opentui (search for "useTerminalDimensions listener")
- **Action**: Request shared listener internal to hook; deprecate per-component calls.

### 4.3 SolidJS SSR Hydration Mismatch (Desktop Web)
- **Description**: Rune Web app (WASM) uses SolidJS; hydration mismatches occur when server-rendered HTML differs from client.
- **Affected**: `packages/desktop` Web build
- **Upstream**: https://github.com/solidjs/solid (search for "hydration mismatch wasm")
- **Action**: Ensure deterministic rendering; file with SolidJS if framework bug.

---

## 5. Node.js / Native Module Issues

### 5.1 `node-pty` Build Fails on Windows ARM64
- **Description**: `@lydell/node-pty` (fork of `node-pty`) fails to compile on Windows ARM64 in some CI environments.
- **Affected**: `packages/cli` (pty for shell), `packages/core/src/pty/pty.node.ts`
- **Upstream**: https://github.com/lydell/node-pty (or original https://github.com/microsoft/node-pty)
- **Action**: Test on Windows ARM64 runner; file with reproduction; consider `bun-pty` alternative.

### 5.2 `bun-pty` Compatibility with Bun 1.4+
- **Description**: `bun-pty@0.4.11` patched in `bunfig.toml`; may break on Bun upgrades.
- **Affected**: `packages/core/src/pty/pty.bun.ts`
- **Upstream**: https://github.com/oven-sh/bun (search for "pty API")
- **Action**: Request native `bun:pty` API; migrate off `bun-pty`.

### 5.3 `pacote` / `@npmcli/arborist` ESM/CJS Interop
- **Description**: `pacote@21.5.1` patched for ESM compatibility; `@npmcli/arborist@9.4.0` used for dependency resolution. Both may break on Node/Bun upgrades.
- **Affected**: `packages/util/src/`, `packages/core/src/plugin/source.bun.ts`
- **Upstream**: https://github.com/npm/pacote, https://github.com/npm/arborist
- **Action**: Monitor for breaking changes; test on Node 22+, Bun 1.4+.

---

## 6. AI / Provider Ecosystem Issues

### 6.1 `@ai-sdk/openai-compatible` Patch for Streaming
- **Description**: `packages/patches/@ai-sdk%2Fopenai-compatible@2.0.41.patch` modifies streaming behavior for OpenCode's tool loop. Upstream may not accept.
- **Affected**: `packages/ai/src/providers/openai-compatible.ts`
- **Upstream**: https://github.com/vercel/ai-sdk (search for "streaming tool calls")
- **Action**: File PR to AI SDK with OpenCode's use case; maintain patch until merged.

### 6.2 `@anthropic-ai/claude-agent-sdk` Version Pinning
- **Description**: `@anthropic-ai/claude-agent-sdk@0.3.301` is peer dependency; breaking changes require OpenCode update.
- **Affected**: `packages/core/src/plugin/provider/claude-agent/`
- **Upstream**: https://github.com/anthropics/claude-agent-sdk
- **Action**: Monitor releases; maintain compatibility shim in `claude-agent` provider.

### 6.3 `models.dev` Catalog Sync
- **Description**: OpenCode bundles `models.dev` catalogs; sync script in `packages/ai/script/catalog.ts`. Upstream changes to catalog format break sync.
- **Affected**: `packages/ai/src/providers/catalog/*.json`, `packages/core/src/models-dev/`
- **Upstream**: https://github.com/anomalyco/models.dev
- **Action**: Add CI check for catalog format version; automated PR on change.

---

## 7. Windows-Specific Upstream

### 7.1 Windows Terminal / ConPTY ANSI Support
- **Description**: ConPTY (Windows Pseudo Console) has incomplete ANSI escape support (OSC 7577, OSC 7501, true color). Affects TUI rendering.
- **Affected**: `packages/tui/`, `packages/desktop/apps/desktop/`
- **Upstream**: https://github.com/microsoft/terminal (search for "ConPTY ANSI OSC")
- **Action**: Test on latest Windows Terminal; file gaps.

### 7.2 `winget` Git Install Path Detection
- **Description**: Git installed via `winget` lands in `%LOCALAPPDATA%\Microsoft\WinGet\Links\git.exe` — not in PATH by default. `shell-select.ts` doesn't detect it.
- **Affected**: `packages/cli/src/services/shell-select.ts`
- **Upstream**: https://github.com/microsoft/winget-cli (search for "git PATH")
- **Action**: Add detection for WinGet shim path; file winget issue for proper PATH registration.

### 7.3 Windows Defender False Positives on Bun Binary
- **Description**: Compiled `opencode.exe` sometimes flagged by Windows Defender (heuristic: unsigned, network access, process spawn).
- **Affected**: `packages/cli` distribution
- **Upstream**: https://github.com/oven-sh/bun (search for "Windows Defender false positive")
- **Action**: Request code signing guidance; submit to Microsoft for allowlisting.

---

## 8. Packaging / Distribution

### 8.1 `npm` / `bun` Registry Tarball Size
- **Description**: `@opencode/cli-<target>` tarballs include all `node_modules` (via `bun pack`). Size ~50-80MB per platform.
- **Affected**: Installer script, CI publish
- **Upstream**: https://github.com/oven-sh/bun (search for "pack exclude devDependencies")
- **Action**: Request `--production` flag for `bun pack` to exclude devDeps.

### 8.2 GitHub Actions `bun` Setup Caching
- **Description**: `.github/actions/setup-bun/` caches Bun binary but not `bun install` cache. Each CI run re-downloads packages.
- **Affected**: All CI workflows
- **Upstream**: https://github.com/oven-sh/bun (search for "install cache GitHub Actions")
- **Action**: Request `bun install --cache-dir` support; update setup action.

---

## Tracking Template

For each issue filed upstream, track in this format:

```markdown
## [UPSTREAM-XXX] Short Title
- **Repo**: owner/repo
- **Issue**: #NNN (link)
- **Filed**: YYYY-MM-DD
- **Status**: Open / Fixed / WontFix
- **Affects**: OpenCode package(s)
- **Workaround**: Current mitigation in codebase
- **Target Fix Version**: Upstream version if known
```

---

## Priority Order for Upstream Filing

1. **Bun SQLite macOS version** (blocks macOS 12/13 compatibility)
2. **Bun test isolation** (causes CI flakes)
3. **Effect `PubSub` backpressure** (OOM risk)
4. **Drizzle trigger preservation** (migration failures)
5. **OpenTUI resize memory leak** (TUI stability)
6. **node-pty Windows ARM64** (blocks ARM64 Windows)
7. **AI SDK streaming patch** (maintenance burden)
8. **Bun compile stripping** (binary size)
9. **ConPTY ANSI gaps** (TUI rendering)
10. **models.dev catalog sync** (automation)