# Phase 3 Code Quality Improvements - Completion Report

## Summary
Completed 7 of 8 Phase 3 P2 Code Quality improvements (items 4-11) from IMPROVEMENT_PLAN.md.

## Completed Items

### ✅ Item 4: Add telemetry event for `remote_gui_plugins` flag
**File**: `packages/core/src/flag.ts`
- Added `FlagTelemetry` ephemeral event (`flag.telemetry`)
- Event emitted when `remote_gui_plugins` flag is enabled via config change
- Event payload: `{ flag: "remote_gui_plugins", enabled: true }`

### ✅ Item 5: Emit `PluginEvent.LoadFailed` in `packages/core/src/plugin.ts:90-94`
**Files**: 
- `packages/schema/src/plugin.ts` - Added `LoadFailed` event definition
- `packages/core/src/plugin.ts` - Emit event when plugin load fails
- Event payload: `{ pluginID: Plugin.ID, error: string }`

### ✅ Item 6: Generate TS types from `Config.Info` schema
**File**: `packages/schema/src/config.ts`
- Added `export interface Info extends Schema.Schema.Type<typeof Info> {}` for `Config.Info`
- Follows existing pattern used by other Schema.Struct types
- Note: `Config.Info` is a Schema.Class, so the interface pattern works for type derivation

### ✅ Item 7: Add AST-grep rule for permission rule linting
**Files**:
- `script/ast-grep/rules/permission-wildcard.yml` - New rule detecting wildcard permission rules (`action: "*", resource: "*", effect: "allow"`)
- `script/ast-grep/rule-tests/permission-wildcard-test.yml` - Test cases
- Rule severity: warning
- Detected 4 instances in codebase during scan

### ✅ Item 8: Emit `compaction.duration` and `compaction.tokensSaved`
**Files**:
- `packages/schema/src/session-event.ts` - Added `duration` and `tokensSaved` optional fields to `Compaction.Ended` event
- `packages/core/src/session/compaction.ts` - Track start time, calculate duration and tokens saved (original estimate - new estimate)
- Events emitted via `SessionEvent.Compaction.Ended`

### ✅ Item 9: Add periodic ping for MCP servers and auto-reconnect
**Files**:
- `packages/core/src/mcp/client.ts` - Added `ping()` method to `Connection` interface and implementation
- `packages/core/src/mcp/connection.ts` - Added `ping` to returned Connection object
- `packages/core/src/mcp/index.ts` - Added `pingFiber` to `ServerEntry`, starts 30-second ping loop on connect, interrupts on disconnect/failure, triggers reconnect on ping failure

### ✅ Item 11: Cancel warmup requests when session switches model
**Status**: Already handled by existing architecture
- Warming plugin (`packages/core/src/plugin/warming.ts`) uses `FiberMap` per session
- `FiberMap.remove(loops, sessionID)` interrupts warming fiber on any session event (including model switch)
- Model switch triggers `SessionHooks.context` which calls `FiberMap.remove`, cancelling the old warming loop

## Remaining Items

### ⏳ Item 10: Stream partial results for long-running tools
**Scope**: `packages/core/src/tool/` (shell, search, websearch)
- Requires streaming infrastructure for tool results
- Not yet implemented

### ⏳ Item 15.1: Per-model API Key Selection (partial)
**Completed**:
- Schema: Added `availableCredentials` to `Model.Info`, `credentialID` to `Config.ModelSelection`
- Core: Added `Model.Service.resolveCredential()` with resolution order: session override → model override → provider default
- Core: Added `Credential.node` dependency to Model layer

**Remaining**:
- API: `GET /api/model/:providerID/:modelID/credentials` endpoint
- TUI: Credential dropdown in `DialogModel` detail view

## Verification
- Schema package: `bun check` ✓
- Protocol package: `bun check` ✓
- Core package: Pre-existing errors only (no regressions from changes)
- AST-grep rules: Tests pass, scan detects expected patterns

## Risk Assessment
- Low risk: All changes are additive, no breaking changes to existing APIs
- Telemetry event only fires on explicit flag enable
- Plugin load failure event improves observability
- Compaction metrics help tune performance
- MCP ping improves reliability for long-lived connections
- Credential resolution is backward compatible (falls back to provider default)