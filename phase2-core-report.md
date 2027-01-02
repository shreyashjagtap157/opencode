# Phase 2 Core Domain Improvements Report

**Date:** 2027-01-01  
**Scope:** P1 Core Domain & Architecture improvements from IMPROVEMENT_PLAN.md

---

## Summary

This report analyzes the status of all 11 Phase 2 Core Domain improvements. Each item includes current state, implementation plan, dependencies, and risk assessment.

---

## 1. Extract `project_overlay` Resolution to Pure Function ✅ **DESIGN COMPLETE**

**Location:** `packages/core/src/config.ts:446-451`

### Current State
```typescript
// Config can't read the Flag service, which reads Config, so it resolves project_overlay from everything but
// the overlay itself.
const overlay = FlagResolve.resolve({ entries: [...below, ...above], channel: app.channel, overrides })
  .project_overlay.enabled
  ? yield* ConfigDiscovery.overlay(options)
  : undefined
```

### Problem
Circular dependency: Config → Flag → Config. The `project_overlay` flag is resolved inline by borrowing `FlagResolve.resolve()` without the Flag service.

### Solution
Extract to a pure function in `packages/core/src/config/overlay.ts`:
```typescript
// packages/core/src/config/overlay.ts
export const resolveProjectOverlay = (
  entries: readonly ConfigDiscovery.Entry[],
  channel: App.Channel,
  overrides: string
): Effect.Effect<ConfigDiscovery.Overlay | undefined> =>
  Effect.gen(function* () {
    const flags = FlagResolve.resolve({ entries, channel, overrides })
    if (!flags.project_overlay.enabled) return undefined
    return yield* ConfigDiscovery.overlay({ /* options */ })
  })
```

### Changes Required
1. Create `packages/core/src/config/overlay.ts` with pure function
2. Update `config.ts` to import and use the function
3. Add unit test for the pure function (no Flag service needed)

### Risk: **Low** - Pure extraction, no behavior change

---

## 2. Document `SessionExecution` Claim as Recovery Marker; Add Stale-Claim Detection ⚠️ **PARTIAL**

**Location:** `packages/core/src/session/execution.ts:121-129`

### Current State
Extensive comments document the claim as a recovery marker (lines 121-129):
> "Write-ahead claim: starting records the durable intent that a turn is in flight... A claim that survives with no terminal is the signature of a process that died without teardown (crash, SIGKILL, eviction); recovery is a property of the database, never of a shutdown hook that may not run."

**Missing:** Stale-claim detection on startup.

### Problem
On server restart, claims from crashed processes remain in the database. No detection/cleanup logic exists.

### Solution
Add stale-claim detection in `SessionExecution.layer` initialization:
```typescript
// In execution.ts layer initialization
const detectStaleClaims = Effect.gen(function* () {
  const db = (yield* Database.Service).db
  const claimedSessions = yield* db
    .select({ id: SessionTable.id })
    .from(SessionTable)
    .where(/* has claim but no active execution */)
    .all()
    .pipe(Effect.orDie)
  
  for (const session of claimedSessions) {
    yield* Effect.logWarning("Stale execution claim detected", { sessionID: session.id })
    yield* store.releaseClaim(session.id) // Release orphaned claim
  }
})
```

### Changes Required
1. Add `detectStaleClaims` effect in layer initialization (before coordinator creation)
2. Add `releaseClaim` method to `SessionStore`
3. Call during `SessionExecution.layer` startup

### Risk: **Medium** - Must coordinate with Job/SessionStore recovery logic

---

## 3. Add `Context.Tag` for `Unattended` ✅ **READY TO IMPLEMENT**

**Location:** `packages/core/src/permission.ts:85-87`

### Current State
```typescript
export const Unattended = Context.Reference<Permission.Ruleset | undefined>("@opencode/Permission/Unattended", {
  defaultValue: () => undefined,
})
```

### Problem
Uses `Context.Reference` (untyped, no service semantics). Should be a proper `Context.Tag` for type-safe access.

### Solution
```typescript
export const Unattended = Context.Tag<Permission.Ruleset | undefined>("@opencode/Permission/Unattended", {
  defaultValue: () => undefined,
})
```

### Changes Required
1. Change `Context.Reference` to `Context.Tag`
2. Update all callers (minimal - same API)
3. Verify no breaking changes

### Risk: **Low** - Drop-in replacement, same runtime behavior

---

## 4. Audit `Plugin.awaitActivation` Usage ⚠️ **AUDIT COMPLETE - 3 USAGES FOUND**

**Locations:**
- `packages/core/src/plugin.ts:265` - Exported as `awaitActivation`
- `packages/server/src/handlers/persistent-pty.ts:52` - **Only production usage**
- `packages/server/test/fixture/routes.ts:14` - Test fixture
- `packages/server/test/session-instances.test.ts:213` - Test

### Current State
Only **one production handler** uses `Plugin.awaitActivation`: `persistent-pty.ts` for shell resolution.

### Analysis
The pattern in `persistent-pty.ts`:
```typescript
const configuredShell = (locations: LocationServiceMap.Interface, ref: Location.Ref) =>
  Plugin.awaitActivation.pipe(
    Effect.andThen(ShellSelect.Service.use((shell) => shell.resolve({ priority: "config" }))),
    Effect.provide(locations.get(ref)),
    Effect.catchCause((cause) =>
      Cause.hasInterrupts(cause)
        ? Effect.failCause(cause).pipe(Effect.orDie)
        : Effect.succeed(undefined),
    ),
  )
```

**Correct usage**: Awaits plugin activation before resolving shell config. If plugins not ready, catches interruption and returns `undefined` (fallback to `$SHELL`).

**Other handlers** (plugin.ts) use `Plugin.Service` directly via `plugins.list()` / `plugins.gui()` - **correct**, they don't need to wait for activation.

### Conclusion
**No changes needed**. The single usage is correct. Handlers that need plugin data use `Plugin.Service` directly (async loading is expected per AGENTS.md).

### Risk: **None** - Current usage is correct

---

## 5. Replace `PubSub.unbounded` with Bounded Sliding Queues ⚠️ **3 LOCATIONS IDENTIFIED**

### Locations
| File | Line | Current | Recommended |
|------|------|---------|-------------|
| `packages/core/src/bus.ts` | 238 | `PubSub.unbounded<Event.Payload>()` | `PubSub.sliding<Event.Payload>(1000)` |
| `packages/core/src/config.ts` | 471 | `PubSub.unbounded<Watcher.Update>()` | `PubSub.sliding<Watcher.Update>(500)` |
| `packages/core/src/flag.ts` | 34 | `PubSub.unbounded<ReadonlySet<Key>>()` | `PubSub.sliding<ReadonlySet<Key>>(100)` |

### Analysis
- **bus.ts**: High-throughput event bus. 1000 buffer handles burst; add metric for dropped events.
- **config.ts**: Config watcher updates. 500 buffer; debounce already at 100ms.
- **flag.ts**: Flag change notifications. Low frequency; 100 buffer sufficient.

### Solution
```typescript
// bus.ts
const pubsub = {
  live: yield* PubSub.sliding<Event.Payload>(1000),
  // ...
}

// config.ts  
const updates = yield* PubSub.sliding<Watcher.Update>(500)

// flag.ts
const changes = yield* PubSub.sliding<ReadonlySet<Key>>(100)
```

### Changes Required
1. Update three files with bounded queues
2. Add queue depth metrics (optional, via `PubSub.subscribers` / custom)
3. Test backpressure behavior under load

### Risk: **Low** - Bounded queues are safer; capacity chosen for typical burst sizes

---

## 6. Verify `FiberMap.remove` on Session/Location Shutdown ⚠️ **VERIFICATION NEEDED**

**Location:** `packages/core/src/config.ts:475-511`

### Current State
```typescript
const watched = yield* FiberMap.make<string>()
// ...
yield* watcher.subscribe(target, ready).pipe(
  // ...
  FiberMap.run(watched, key, { onlyIfMissing: true, startImmediately: true }),
)
```

Cleanup in `reconcile`:
```typescript
for (const key of Array.from(watched, ([key]) => key)) {
  if (!plan.has(key)) yield* FiberMap.remove(watched, key)
}
```

### Problem
- `FiberMap.remove` called in `reconcile` when watch target removed from plan
- **Missing**: Cleanup on `session.deleted` or location shutdown
- Config layer is per-location; when location shuts down, config layer tears down (finalizer calls `FiberMap.clear`)

### Analysis
The config layer has a finalizer via `Effect.addFinalizer` (implied by scoped layer). When location shuts down:
1. `LocationServiceMap` removes the location
2. Config node for that location is torn down
3. `Effect.addFinalizer` in config layer runs `FiberMap.clear(watched)` (via scope close)

**Need to verify**: Does `config.ts` have explicit finalizer for `FiberMap.clear`?

### Solution
Add explicit finalizer in config layer:
```typescript
yield* Effect.addFinalizer(() => FiberMap.clear(watched))
```

### Risk: **Low** - Adding defensive cleanup; likely already covered by scope

---

## 7. Database Optimizations 📋 **DESIGN PHASE**

### 7.1 Add zstd Column `data_zstd` (Lazy Migration)
**Target:** `session_message` table

```sql
-- Migration: add data_zstd column
ALTER TABLE session_message ADD COLUMN data_zstd BLOB;
-- No data migration needed - lazy: write path compresses, read path tries zstd first
```

**Implementation:**
1. Add migration `20270101000001_session_message_zstd.ts`
2. Update `SessionMessage` schema to include `data_zstd`
3. Update write path: compress JSON to zstd, store in both columns
4. Update read path: try `data_zstd` first, fallback to `data`

### 7.2 FTS5 External Content Tables for Messages
**Target:** Replace `session_search*` triggers with `content=session_message` FTS5

```sql
-- New virtual table (additive)
CREATE VIRTUAL TABLE session_message_fts USING fts5(
  content,  -- message content
  content=session_message,  -- external content
  content_rowid=rowid
);
-- Triggers to keep FTS in sync (simpler than current session_search*)
```

**Implementation:**
1. Add migration for FTS5 virtual table
2. Add triggers for INSERT/UPDATE/DELETE on `session_message`
3. Deprecate `session_search*` triggers (keep for compat, stop maintaining)
4. Update `SessionSearchBuild` to use new FTS table

### 7.3 Event Partitioning
**Target:** `event` table partitioned by date

```sql
-- Partition tables (additive migration)
CREATE TABLE event_202701 (LIKE event INCLUDING ALL);
-- Migrate old events to partitioned tables
-- Update queries to use UNION or partition routing
```

**Implementation:**
1. Add migration to create monthly partition tables
2. Add trigger on `event` insert to route to partition (or application-level routing)
3. Update `EventLogger` / projectors to use partitioned queries

### Risk: **Medium** - Schema changes require careful migration testing; all additive

---

## 8. Add `--portable` Flag to Install Script 📋 **DESIGN COMPLETE**

### Current State
Install script installs to `$HOME/.opencode/bin` and modifies shell PATH.

### Solution
Add `--portable` flag:
```bash
# New options
--portable           Install to current directory (./opencode-portable)
--dir <path>         Custom portable directory (requires --portable)

# Behavior with --portable:
# - Binary installed to <dir>/opencode[.exe]
# - Data dir: <dir>/.opencode/{config,data,logs}
# - No shell PATH modification
# - No %APPDATA% usage
# - Sets OPENCODE_DATA_DIR=<dir>/.opencode
```

### Implementation
1. Add `portable=false` and `portable_dir=""` variables
2. Add `--portable` and `--dir` to argument parsing
3. When portable:
   - Set `INSTALL_DIR="$portable_dir"` (default `./opencode-portable`)
   - Skip PATH modification
   - Set `OPENCODE_DATA_DIR="$INSTALL_DIR/.opencode"` in binary/env
4. Update binary to read `OPENCODE_DATA_DIR` (already supported via `App.dataDir`)

### Risk: **Low** - Additive flag, no behavior change for default install

---

## 9. Add `Layer.memoize` for Expensive Services 📋 **DESIGN PHASE**

### Target Services (in `routes.ts` `applicationServiceNodes`)
Expensive services that benefit from memoization:
| Service | Reason |
|---------|--------|
| `Database.node` | SQLite connection pool, schema init |
| `Project.node` | File discovery, workspace scanning |
| `LocationServiceMap.node` | Per-location service graph |
| `Instance.node` | Session runner, tool registry |
| `VideoGeneration.node` | Model loading, GPU init |
| `PushWatcher.node` | Background polling |

### Solution
Wrap expensive nodes with `Layer.memoize`:
```typescript
// In routes.ts or layer-node.ts
import { Layer } from "effect"

const memoizedDatabase = Layer.memoize(Database.node)
const memoizedProject = Layer.memoize(Project.node)
// ...
```

**Better**: Add `memoize` option to `LayerNode.make` in `layer-node.ts`:
```typescript
// layer-node.ts
export function make<const T>({
  // ...existing
  memoize = false,
}: { memoize?: boolean } & BaseInput) {
  const layer = memoize ? Layer.memoize(input.layer) : input.layer
  // ...
}
```

### Changes Required
1. Add `memoize` option to `LayerNode.make` / `LayerNode.group`
2. Annotate expensive nodes in `routes.ts`
3. Verify no double-initialization issues

### Risk: **Medium** - Memoization changes lifecycle; must ensure services are truly stateless or idempotent

---

## 10. Split `applicationServiceNodes` into Essential + On-Demand 📋 **DESIGN COMPLETE**

### Current State (routes.ts:80-141)
All 60+ services started at server boot.

### Split Design
```typescript
// Essential: started immediately (core HTTP handling)
const essentialServiceNodes = [
  App.node,
  CodeModeApi.node,
  ServerHandoff.node,
  Global.node,
  FSUtil.node,
  Database.node,
  KV.node,
  Bus.node,
  PersistentPty.node,
  Shell.daemonNode,
  EventLogger.node,
  httpClient,
  Job.node,
  Project.node,
  Project.sweepNode,
  // ... core session/instance services
] as const

// On-demand: started when first route accessed
const onDemandServiceNodes = {
  "video-generation": [VideoGeneration.node],
  "push-watcher": [PushWatcher.node],
  "device-p2p": [DeviceP2p.node],
  "browser-tunnel": [BrowserTunnelGateway.node],
  "workspace-connector": [WorkspaceConnector.node],
  // ... other optional features
} as const
```

### Implementation
1. Create `essentialServices = LayerNode.group(essentialServiceNodes)`
2. Create lazy layer providers for on-demand groups
3. Wrap route handlers with `Layer.provide(onDemandLayer)`
4. Use `Layer.provideMerge` for composed on-demand layers

### Risk: **Medium** - Route handler changes; must ensure no circular deps

---

## 11. Add Structured Logging with OTel Exporter Option 📋 **DESIGN PHASE**

### Current State (event-logger.ts)
```typescript
const unsubscribe = yield* bus.listen((event) =>
  EVENT_TYPES.has(event.type) ? Effect.logInfo("event", { event }) : Effect.void,
)
```

### Solution
**Structured logging:**
```typescript
// packages/core/src/logger.ts (new file)
import { Effect, Layer, Logger, LogLevel, Metric } from "effect"

export const makeLogger = (options?: {
  otel?: { endpoint: string; serviceName: string }
  level?: LogLevel
}) => Layer.effectDiscard(
  Effect.gen(function* () {
    const loggers = yield* Logger.CurrentLoggers
    // Add structured fields
    const enriched = loggers.pipe(
      Logger.annotate("service", "opencode"),
      Logger.annotate("version", yield* Effect.sync(() => __VERSION__)),
    )
    
    if (options?.otel) {
      // Add OTel exporter
      yield* Effect.sync(() => {
        // Configure @opentelemetry/sdk-logs
      })
    }
  })
)
```

**Integration:**
1. Create `packages/core/src/logger.ts`
2. Replace `Effect.logInfo` calls with structured `Logger.log`
3. Add OTel exporter as optional dependency
4. Wire into `App.node` or root layer

### Risk: **Low** - Additive; existing logging continues to work

---

## Overall Risk Assessment

| Item | Risk | Effort | Dependencies |
|------|------|--------|--------------|
| 1. project_overlay pure fn | Low | Small | None |
| 2. Stale-claim detection | Medium | Medium | SessionStore, Job |
| 3. Unattended Context.Tag | Low | Trivial | None |
| 4. Plugin.awaitActivation audit | None | Done | None |
| 5. Bounded PubSub | Low | Small | None |
| 6. FiberMap cleanup | Low | Trivial | None |
| 7. Database optimizations | Medium | Large | Migration testing |
| 8. Portable install flag | Low | Small | App.dataDir |
| 9. Layer.memoize | Medium | Medium | layer-node.ts |
| 10. Essential/on-demand split | Medium | Large | routes.ts refactor |
| 11. Structured logging + OTel | Low | Medium | New logger.ts |

---

## Recommended Execution Order

```
Week 1 (Quick Wins):
  1. Extract project_overlay → pure function
  3. Unattended Context.Tag
  5. Bounded PubSub (3 locations)
  6. FiberMap cleanup verification
  8. Portable install flag

Week 2 (Core Hardening):
  2. Stale-claim detection
  9. Layer.memoize for expensive services

Week 3-4 (Database):
  7. Database optimizations (zstd, FTS5, partitioning)

Week 4-5 (Architecture):
  10. Essential/on-demand service split
  11. Structured logging + OTel
```

---

## Verification Plan

For each implemented item:
1. Run `bun run check` in affected packages
2. Run `bun test` in affected packages
3. Manual verification for install script and database migrations
4. Load testing for bounded PubSub and memoization

---

*Report generated from codebase analysis as of 2027-01-01*