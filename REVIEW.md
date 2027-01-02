# OpenCode Monorepo — File-by-File Review

**Scope:** Every tracked file in `C:\Users\siddh\Downloads\ABC\opencode` (18,525 files + Rust workspace).  
**Method:** Read each file entirely; record review notes per file; update this file incrementally before each context compression.  
**Status:** IN PROGRESS — files are being read and reviewed in batches.

---

## Review Ledger

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| 1 | /.dockerignore | 12 | Yes | Docker ignore rules; excludes git, node_modules, dist, output, turbo, vite, coverage. Standard. |
| 2 | /.editorconfig | 9 | Yes | UTF-8, LF, 2-space indent, max line 80, final newline. Standard. |
| 3 | /.gitattributes | 30 | Yes | Forces LF eol, marks generated/snapshot files as linguist-generated, binary PDFs. No issues. |
| 4 | /.gitignore | 40 | Yes | Standard ignores: DS_Store, node_modules, dist, .turbo, target, etc. Includes `legal-drafts-private/` note. |
| 5 | /.gitleaksignore | 5 | Yes | Ignores fake secret strings in http-recorder test fixtures. Appropriate. |
| 6 | /.oxlintrc.json | 128 | Yes | Custom `anti-slop` and `anti-slop-effect` plugins. Most default categories off. Restricts `Reflect` and `fetch` in `packages/ai`. Specific rules for `packages/ui` and `packages/tui`. Ignores generated/desktop/cli-rs. |
| 7 | /.prettierignore | 7 | Yes | Ignores generated files, desktop bindings, client generated dirs, provider-packages.generated, skill dirs. |
| 8 | /AGENTS.md | 237 | Yes | Repository-level contributor instructions: codegen rules, dependency direction (Schema→Protocol→Server→Core→Client→SDK), no Changesets, dev branch, TUI stories, theme tokens, branch names, conventional commits, PR standards, style guide, experimental APIs, feature flags, testing (opt-in for core/server), checks, plugin loading (async, never block), session core (durable events minimal, admission separate from execution, process-global SessionExecution). Very detailed and well-structured. |
| 9 | /bunfig.toml | 8 | Yes | Bun install config: exact=true, 3-day minimum release age with exclusions list. Test root guard: `do-not-run-tests-from-root`. |
| 10 | /CONTRIBUTING.md | 123 | Yes | Contributing guide: accepted change types, providers go to models.dev first, dev setup, package descriptions, PR rules (focused, brief, conventional titles, issue linking), issue templates required. |
| 11 | /SECURITY.md | 47 | Yes | Security policy: no AI-generated reports (auto-ban), no sandbox (permission is UX not isolation), server mode opt-in with optional Basic Auth, out-of-scope categories, responsible disclosure via GitHub Security Advisory. Clear and honest. |
| 12 | /install | 573 | Yes | Bash installer script: downloads @opencode/cli tarball for target OS/arch, handles Rosetta/musl/AVX2/SSE4.2 checks, installs to ~/.opencode/bin, modifies shell PATH, legacy shim, GitHub Actions integration. Well-written, thorough. |
| 13 | /flake.nix | 78 | Yes | Nix flake: devShell with bun/nodejs/pkg-config/openssl/git, overlays for opencode and opencode-desktop, packages for 3 systems. Standard. |
| 14 | /flake.lock | 27 | Yes | Nix lockfile: nixpkgs-unstable. Standard. |
| 15 | /package.json | 175 | Yes | Root workspace: name=opencode, v2.7.0, bun@1.4.4, type=module. 107 catalog entries, devDeps (oxlint, ast-grep, prettier, turbo, husky), deps (@opencode/plugin, @opencode/script, typescript). 13 patchedDependencies including vite, solid-js, kobalte, mcp client, ai-sdk providers. Workspaces: packages/*, packages/plugins/*, services/*, packages/data/*. |
| 16 | /tsconfig.json | 7 | Yes | Minimal: extends @tsconfig/bun, types=["bun"]. Standard. |
| 17 | /turbo.json | 65 | Yes | Turborepo config: global deps (patches, bunfig, npmrc, setup-bun, check-test workflow, package.json), tasks typecheck/typecheck:tsc/build/transit/test/test:tear with transit dependency folding. Package-specific typecheck:tsc deps on core. |
| 18 | /CHANGELOG.md | 200+ | Yes | Release notes v2.7.0 (2026-12-29) newest first. Covers Code Mode fetch, webfetch→Code Mode, subagents, Markdown tables, new opencode_api permission, flag graduations, Git project ID normalization, CLI/header changes. Core/TUI/Desktop/SDK/Extensions sections with improvements and bug fixes. Links to PRs. |

---

## packages/schema — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| S1 | packages/schema/package.json | 39 | Yes | @opencode/schema v2.7.0, deps: effect + @standard-schema/spec only. Exports src/index.ts and src/*.ts. No runtime deps beyond Effect. |
| S2 | packages/schema/AGENTS.md | 95 | Yes | Schema package guide: boundary (Schema←Protocol←Server), serializable contracts only, no V2 permanent names, V1 under src/v1/, event classification (current/shared transitional/V1-only), one canonical value per contract, no bridge aliases, PascalCase names, camelCase combinators, statics() combinator, optional() helper, same-name interfaces for Struct records, no Schema.Any in public contracts (Schema.Json/Unknown instead), ID constructors expose create(), tests for contract changes. |
| S3 | packages/schema/tsconfig.json | 14 | Yes | Strict: noUnusedLocals, ESNext+DOM libs, NodeNext modules, no importing .ts extensions. |
| S4 | packages/schema/src/index.ts | 53 | Yes | Root barrel: exports all domain namespaces (Agent, Artifact, Command, Config, Connection, Credential, Environment, Event, FileSystem, Form, Integration, LLM, Location, Mcp, Model, Money, Permission, PermissionSaved, Project, Worktree, Provider, Reference, Rpc, WebSearch, Session, Vcs, SessionInbox, SessionError, SessionMessage, SessionContextUsage, SessionStats, SessionTransfer, Snapshot, Shell, Skill, TokenUsage, Pty, PersistentPty, PtyTicket, Question, Workspace, Prompt types, PromptInput) + re-export of schema.ts. Follows self-export pattern. |
| S5 | packages/schema/src/schema.ts | 41 | Yes | Foundational primitives: PositiveInt, NonNegativeInt, RelativePath (branded string), AbsolutePath (branded string), optional() custom helper (omits undefined keys), withStatics(), statics() combinator, DateTimeUtcFromMillis. Clean, well-commented. |
| S6 | packages/schema/src/model.ts | 220 | Yes | Model.ID (branded string), Model.Ref (provider/id#variant with strict parse), Model.Type (open-ended union), Model.Settings (StructWithRest + Schema.Any for provider extensions — documented exception to no-Any rule), Model.Capabilities (with default factory), Model.Cost, Model.Realtime/Auth, Model.Variant, Model.Speed, Model.Promotion, Model.Info (full struct with defaults static). Well-structured, thorough documentation. |
| S7 | packages/schema/src/permission.ts | 67 | Yes | Permission.ID (branded "per_" prefix, create() with ascending()), Source (tool source union), Request, Reply (once/always/reject), Event (Asked/Replied ephemeral), Effect (allow/deny/ask), Rule, Ruleset. Clean. |
| S8 | packages/schema/src/session.ts | 147 | Yes | Session.ID alias, Session.Info (id, parentID, fork, projectID, agent, model, cost, tokens, outcome, time{created/updated/busy/idle/viewed/archived}, title, location, subpath, metadata, permissions, revert), ListAnchor, ListFilter (order/search/parentID/archived/directory/project/subpath), ListCursor (Base64Url-encoded JSON, branded SessionsCursor, statics make/parse). |
| S9 | packages/schema/src/event.ts | 205 | Yes | Event framework: ID (evt_ prefix), Seq, Version, DurableEnvelope, DurableDefinition/EphemeralDefinition types, durable()/ephemeral() factory functions, inventory(), latest(), versionedType(), durableMap(), readonlyMap(). Sophisticated event versioning/durability system. |
| S10 | packages/schema/src/agent.ts | 68 | Yes | Agent.ID (branded), Agent.Name, Agent.Color, Agent.Info (id, name, model, request{settings/headers/body}, system, instructions{selected/unselected}, description, mode{subagent/primary/all}, hidden, color, steps, permissions{Ruleset}), default static (allow * + ask on *.env files), Event (agent.updated ephemeral). |
| S11 | packages/schema/src/location.ts | 36 | Yes | Location.Ref (directory + optional workspaceID), PublicRef (omits workspaceID), Location.Info (Class with project), PublicInfo, response() helper. |
| S12 | packages/schema/src/provider.ts | 142 | Yes | Provider.ID (branded, statics with opencode/anthropic/openai/google/etc. factories), Package, Activation (auto/enabled/disabled), Compaction (summary/native tagged union), Transport (http/websocket), CacheTTL (template literal + pattern), CacheWarming, Cache, Encoding (zstd/gzip/none), Tls, Settings (StructWithRest + Schema.Any for provider options), Request, Info. |
| S13 | packages/schema/src/tool.ts | 244 | Yes | Tool framework: Freeform (text/regex/lark), CallID (branded), RegistrationError, Context (sessionID, agent, messageID, id, progress, cancel, codemode, automation, tool.Calls), Calls, Namespace, Options (codemode with pinned/description/input/output/idempotent), ValueSchema (Schema/StandardSchema/JsonSchema), Error (TaggedError), TextContent/FileContent/Content (tagged union), Result, Info, Execute type, Idempotent/Durable branded phases, idempotent()/durable() factory functions, isIdempotent/durablePhases guards. Rich, well-designed tool system. |
| S14 | packages/schema/src/config/flag.ts | 70 | Yes | Flag registry: wildcard="all", registry with descriptions for todo/media_blob/session_asset/artifacts/console_watches/model_promotions/model_speeds/full_codemode/codemode_repl/codemode_agents/devices/home_memory/project_overlay/sqlite_fts/portkey/bifrost/rich_media/mcp_apps/sidebar_multi_select/side_threads/remote_gui_plugins. ui[] list for client reporting. defaultOn={full_codemode}, optInOnly={todo,model_speeds,remote_gui_plugins}, localOnly={}. |
| S15 | packages/schema/src/config.ts | 163 | Yes | Config.Info (shell, model, default_agent, update, share, enterprise, username, timezone, automations, permissions, policies, agents, snapshots, watcher, formatter, lsp, media, tool_output, mcp, compaction, skills, commands, instructions, references, websearch, plugins, worktree, warming, providers, identities, experimental), Config.Patch (shell, agents, experimental.mcp_apps/remote_gui_plugins), Config.Document/Directory/Entry, config.updated ephemeral event. |
| S16 | packages/schema/src/session-message.ts | 100+ | Yes | Session.Message.ID (msg_ prefix, create/fromEvent), Base, Native, AgentSelected/ModelSelected/LocationSwitched/User/MediaUser/Synthetic message types, each with identifier annotations. |
| S17 | packages/schema/src/session-inbox.ts | 102 | Yes | Session.Inbox.Delivery (steer/queue), UserPayload/SyntheticPayload/CompactionPayload/MovePayload, Item (tagged union), Enqueued, User/Synthetic/Compaction/Move, Info, MediaInfo. |
| S18 | packages/schema/src/config/agent.ts | 27 | Yes | ConfigAgent.Info (model, request{ConfigProvider.Request}, system, description, mode{subagent/primary/all}, hidden, color with catchDecoding fallback, steps, disabled, permissions). Color validated as hex #rrggbb. |
| S19 | packages/schema/src/config/mcp.ts | 27 | Yes | ConfigMCP re-exports Mcp types (Timeout, Local, OAuth, Remote, Server, Entry as Union[Server, Disabled], Protocol), Info (timeout, servers Record). Note: Server first in Union so disabled:true doesn't drop fields. |
| S20 | packages/schema/src/config/provider.ts | 145 | Yes | ConfigProvider.Settings/ModelSettings (StructWithRest + UndefinedOr(Json)), Request (headers/body), Cache/Cost/Limit classes, Reasoning (supported false / supported true with toggle/effort/budget), DiscoveryFormat (openai/openrouter/litellm), Discovery (format + path pattern), ModelConfig (modelID/type/family/name/releaseDate/compatibility/package/realtime/overlays/capabilities with reasoning/variants/cost/disabled/limit), Info (canonical/name/env/package/compatibility/overlays/identity/discovery/models). Very thorough. |
| S21 | packages/schema/src/config/experimental.ts | 89 | Yes | ConfigExperimental.Info: deprecated flags (portable_shell_scanner, codemode_vm, session_tools), all_flags, dynamic flags from ConfigFlag.registry (minus full_codemode), full_codemode (Boolean or Record<String,Boolean>), video_generate/model/duration, part_rows, image_generate/model, subagent_depth, location_idle_timeout (Duration|false), device_relays (Machine.RelayUrl[]|false), policies (deprecated). |
| S22 | packages/schema/src/config/policy.ts | 66 | Yes | ConfigPolicy: Effect (allow/deny), Action (provider.use/tool.use/experimental.tool.auto/experimental.permission.save/experimental.server.pair/integration.connect/integration.use/mcp.use/skill.use/plugin.use/websearch.use), Statement (action/resource/effect), legacy map (mcp/skill/plugin → mcp.use/skill.use/plugin.use), Info decodes legacy prefixed resources. |

---

## packages/core — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| C1 | packages/core/package.json | 174 | Yes | @opencode/core v2.7.0. Heavy deps: @opencode/ai, @opencode/codemode, @opencode/plugin, @opencode/schema, @opencode/util, drizzle-orm, effect, @modelcontextprotocol/*, @anthropic-ai/claude-agent-sdk (optional peer), @ff-labs/fff-*, @parcel/watcher, undici, jose, immer, zod, jsonc-parser, @anomaly/p2p. Conditional exports for workerd/bun/node: sqlite, pty, claude-agent-sdk, persistent-pty-binary, fff, photon-wasm, client-tls, websocket-constructor, config-host, x25519, zstd, v1-migration. DevDeps include @anthropic-ai/claude-agent-sdk, @anomaly/tear, @opencode/http-recorder, drizzle-kit, fast-check, miniflare. |
| C2 | packages/core/AGENTS.md | 9 | Yes | SQLite-only AGENTS.md: additive-only migrations (no drop/rename/tighten), macOS SQLite 3.39.4 floor (no concat/string_agg/jsonb, no ->/->>/unixepoch for macOS 12), json_extract vs -> semantics, SessionSearchIndex triggers/view must be dropped before table rebuilds, tests run Linux/Windows only so macOS SQL bugs slip through (v2.4.0 broke macOS 12). |
| C3 | packages/core/src/app.ts | 31 | Yes | App.Service (name/version/channel), make/layer/configured/node. Simple Effect context service. |
| C4 | packages/core/src/bus.ts | 890 | Yes | **Critical file.** Bus.Service: durable event log with sequence reservation, per-aggregate KeyedMutex locks, publish/publishAll/subscribe/log/replay/remove/claim. Transactional commit with projectors and commit hooks. Session-aware routing (session.created/forked/moved/deleted update location routes). `local()` filters by Location. `log` paginates reads then follows live via wake PubSub. `replay` validates sequence against cursor, strictOwner checks. Very sophisticated event-sourcing backbone. |
| C5 | packages/core/src/flag.ts | 92 | Yes | Flag.Service: resolves from Config entries + Overrides, subscribes to config.updated bus events, publishes changes on diff. Interface: current/changes/all/enabled/fullCodeMode. testLayer for testing. makeLocationNode with deps [App, Config, Bus]. |
| C6 | packages/core/src/permission.ts | 100+ | Yes | Permission.Service facade: ID/Source/Request/Reply/AssertInput/ReplyInput/AskResult, Unattended Context.Ref, DeclinedError/CancelledError/CorrectedError/BlockedError/NotFoundError/AlreadyExistsError tagged errors. invocation() helper builds permission request from Tool.Context. Delegates to Policy, Saved, PluginHooks. |
| C7 | packages/core/src/plugin.ts | 100+ | Yes | Plugin.Service facade: re-exports Event/GuiBundle/ID/Info/Source/State from schema, awaitActivation/Failure/Generation/Interface/Service from service.js. layer: bus + scope + Semaphore lock + Latch + active Slots map + pending failures Queue. load() runs plugin.effect(host) with grouped/inherit/error handling. activate() processes plugin generations. Complex async plugin lifecycle. |
| C8 | packages/core/src/model.ts | 100+ | Yes | Model.Service facade: re-exports Model schema types (ID, VariantID, Family, ReasoningField, Compatibility, Capabilities, Cost, Type, RealtimeAuth, Realtime, Ref, Promotion, Info, Event). RuntimeInfo type, MutableInfo via DeepMutable. Editor interface (list/get/update/remove/default/provider). Interface extends State.Transformable<Editor> with get/all/available/default/small. mergeCapabilities() helper. |
| C9 | packages/core/src/session.ts | 693 | Yes | **Critical file.** Session.Service: full session management Interface (list/create/fork/get/createSide/listSides/environment/view/remove/messages/message/messagesWithRefs/messageWithRefs/context/diff/inbox/inboxWithRefs/cancelInbox/steerInbox/queueInbox/log/switchAgent/switchModel/rename/archive/unarchive/setMetadata/setPermissions/cwd/setCwd/move/prompt/generate/command/shell/skill/compact/wait/active/background/resume/interrupt/synthetic/revert{stage/clear/commit}). layer composes ~20 deps (App, Database, FS, Bus, Project, SessionExecution, AI, SessionModelTransport, SessionStore, Instance, SessionMove, Job, CodeModeRepl, environments, locations, mediaBlob, SessionEnvironment, SessionInbox, SessionProjector, LocationServiceMap). fork() reads parent boundary, inherits instruction state, publishes SessionEvent.Forked, triggers plugin hooks. remove() deletes parent before children to avoid report-path lifecycle writes on deleted rows. background() moves active blocking work to background with synthetic notice. |
| C10 | packages/core/src/config.ts | 786 | Yes | **Critical file.** Config.Service: multi-source JSONC config loader. parseInline() parses JSONC without filesystem. layer() discovers sources (system/global/project/direct/explicit/content), loads wellknown entries (via credentials), MDM plist (plutil), registry config. Managed policies load first (reversed), then integration docs, wellknown, global, explicit, direct, project supplementary. project_overlay resolved from everything but itself (avoids Config→Flag→Config cycle). above = [content, managedSettings] override everything. Watch/reconcile: FiberMap watch targets, debounced reload (100ms), Credential.Switched and WellKnown.Updated trigger reloads, 10-minute wellknown refresh loop. update() applies JSON patch via jsonc-parser applyEdits/modify. applyAgentModelPatch() handles legacy V1 `agent.<id>`/`mode.<id>` entries with variant splitting and empty-object pruning. |

---

## Macroscopic Overview (partial — root + schema + core partial)

**Files reviewed:** 51 (18 root + 24 schema + 9 core).  
**Impression:** Core is the domain layer — built entirely on Effect context services and layers. `bus.ts` (890 lines) is the event-sourcing backbone with transactional durable events, per-aggregate mutex locks, session-aware routing, and projector commits. `session.ts` (693 lines) is the central session domain service composing ~20 dependencies. Both follow the AGENTS.md session core rules strictly: durable prompt admission separate from execution, process-global SessionExecution, one step = one llm.stream call, no in-memory tool loop.

---



## packages/protocol — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| P1 | packages/protocol/package.json | 42 | Yes | @opencode/protocol v2.7.0. Deps: @opencode/schema + effect only. Exports ./simulation and ./*. Scripts: build, pack, generate (openapi + api-skill), check:generated, test, typecheck, typecheck:tsc. |
| P2 | packages/protocol/tsconfig.json | 14 | Yes | Same strict config as schema. |
| P3 | packages/protocol/src/api.ts | 267 | Yes | **Critical file.** Builds Effect HttpApi from groups. Heavy generic threading: LocationId, LocationService, FormLocationId, FormLocationService, SessionLocationId, SessionLocationService, Event. ApiGroups type union includes ServerGroup, DebugGroup, MigrationGroup, WorktreeGroup, GenerateGroup, VoiceGroup, ExperimentalGroup, CredentialGroup, ProjectGroup, LocationGroups, LocationGroup, PtyGroups, McpGroups, FormGroups, SessionGroups, MixedMiddlewareGroups, Event. makeApiFromGroup adds groups with Authorization + SchemaErrorMiddleware. OpenAPI annotations at /openapi.json. |
| P4 | packages/protocol/src/errors.ts | 389 | Yes | All HTTP API error types as Schema.TaggedError with httpApiStatus: LocationNotFoundError(404), InvalidRequestError(400), RpcError(400), RpcInternalError(500), UnauthorizedError(401), ConflictError(409), SessionBusyError(409), ServiceUnavailableError(503), UnknownError(500), ProviderNotFoundError(404), IntegrationNotFoundError(404), IntegrationAttemptNotFoundError(404), IntegrationMethodNotFoundError(404), ProjectNotFoundError(404), FileNotFoundError(404), PluginNotFoundError(404), AgentNotFoundError(404), SessionNotFoundError(404), MessageNotFoundError(404), SkillNotFoundError(404), SkillLoadError(502), McpServerNotFoundError(404), CommandNotFoundError(404), CommandExecutionError(500), InvalidCursorError(400), PermissionNotFoundError(404), PermissionSavedNotFoundError(404), FormNotFoundError(404), FormAlreadySettledError(409), FormInvalidAnswerError(400), ForbiddenError(403), PtyNotFoundError(404), PtyFeatureUnsupportedError(501), ShellNotFoundError(404), ModelNotFoundError(404), UnsupportedModelError(422), ProviderRequestError(502 with auth/rate_limit/content_filter/invalid_request/overloaded/provider reasons), AutomationNotFoundError(404), VideoNotFoundError(404), BlobNotFoundError(404), ArtifactNotFoundError(404), PushDeviceNotFoundError(404). |
| P5 | packages/protocol/src/client.ts | 80+ | Yes | ClientApi shape using makeDefaultApi with LocationMiddleware and SessionLocationMiddleware. groupNames map for all route groups. clientNamespace() detects experimental paths (/api/experimental/). deprecatedClientPaths set for frozen deprecated aliases. |

## packages/server — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Sv1 | packages/server/package.json | 49 | Yes | @opencode/server v2.7.0. Deps: @opencode/core, @opencode/protocol, @opencode/schema, @opencode/simulation, @opencode/util, effect. Exports ./*. Scripts: build, pack, test (uses core script), typecheck, typecheck:tsc, probe:workerd, probe:workerd-machine-link. |
| Sv2 | packages/server/src/api.ts | 12 | Yes | Thin wrapper: makeDefaultApi with LocationMiddleware, FormLocationMiddleware (has temporary `sessionID === "global"` MCP elicitation hack - commented), SessionLocationMiddleware. |
| Sv3 | packages/server/src/options.ts | 80 | Yes | AppOptions (app, database, pty, events{persist}, models, fetch, config{directory/project/claude/file/content}, instructions{claude}, windows{gitbash}, fs{filewatcher/fff}). HttpListenerOptions (hostname, port, password, cors). ServerOptions = AppOptions + HttpListenerOptions + simulation. EmbeddedRoutesOptions = AppOptions + {cors, simulation} (no bind, embedder owns access control). |
| Sv4 | packages/server/src/auth.ts | 80+ | Yes | ServerAuth: DecodedCredentials, Info{password, username}, Principal kinds (password/client_token/legacy_session/p2p_client/worker), principalId(), isPairedPrincipal(), hashToken(), SESSION_COOKIE_SECONDS(400 days), FILE_TICKET_TTL_SECONDS(1h), Config Service (configLayer, layer with no password), required(), verifyPassword(), authorized(). |
| Sv5 | packages/server/src/middleware/authorization.ts | 291 | Yes | authorizationLayer: wraps Authorization middleware. Handles PTY/MCP/pairing ticket bypass (no password for ticketed WebSocket upgrades), P2P principal from socket, device file read tickets, browser tunnel tickets, Basic/auth_token credential verification. challengeRequest() skips WWW-Authenticate for browser fetch mode. resolvePrincipal() handles P2P/password/ocdev_/legacy_session. |
| Sv6 | packages/server/src/handlers.ts | 72 | Yes | handlers = Layer.mergeAll of all domain handlers: Server, Debug, Migration, Location, Agent, Plugin, Session, Message, Model, Generate, Voice, Provider, Integration, WebSearch, Usage, Flag, Mcp, Credential, Project, Form, Permission, FileSystem, Command, Skill, Rpc, Event(with EventFeed layer), Pty, PersistentPty, Shell, Reference, Worktree, Vcs, Config. |
| Sv7 | packages/server/src/event-feed.ts | 80+ | Yes | EventFeed.Service: SSE stream of encoded events. SubscriberCapacity=4096, SubscriberOverflowError, EncodingError. subscribe() returns stream ID + event stream. Extension interface for external event sources. frame() renders `data: JSON\n\n`. publish() filters isOpenCodeEvent, encodes, offers to subscribers with overflow handling. |
| Sv8 | packages/server/src/routes.ts | 335 | Yes | **Critical file.** createRoutes/createEmbeddedRoutes/makeRoutes. applicationServiceNodes = ~40 service nodes (App, CodeModeApi, ServerHandoff, CodeModeSnapshotFile, Global, FSUtil, Database, KV, Bus, PersistentPty, Shell.daemonNode, EventLogger, httpClient, Job, Project, Project.sweepNode, Worktree, Session, Instance, SessionTransfer, SessionAsset, InstructionEntry, SdkPlugins, PluginUpdate, PermissionSaved, PtyTicket, BrowserTunnelGateway, Credential, WellKnown, ServerPairing, DeviceStreamTracker, SpaceStore, LocationServiceMap, LocationActivity, SessionRestart, Automation, BlobStore, VideoGeneration, SessionSearchBuild, Workspace, Environments, Machines, Identity, Devices, DevicesFlag, DeviceP2p, FileWatch, PushList, PushSender, PushWatcher). makeRoutes builds service layer, provides handlers + middleware (formLocation, sessionLocation, location, authorization, schemaError, auth, internalAllowlist), HttpRouter, defectResponse, RemoteAccess. internalAllowlist middleware gates Code Mode `opencode://` requests against resolved route path (prevents bypass via case-folding/trailing slashes/;/percent-decoding/HEAD→GET). credential = `Basic opencode:<password>` added server-side. |

---

## packages/client — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Cl1 | packages/client/package.json | 64 | Yes | @opencode/client v2.7.0. Deps: @opencode/schema + @opencode/protocol only (never Core/Server - respects dependency direction). PeerDeps: effect, solid-js. Exports: ./ (promise), ./promise, ./promise/api, ./service, ./solid, ./effect, ./effect/api, ./effect/service, ./mcp. Generate script also generates cli-rs Rust API files. |
| Cl2 | packages/client/README.md | 27 | Yes | Documents entrypoints: zero-Effect Promise client using fetch, rich Effect network client. Generated surface includes every standard HTTP group. Bundle-boundary tests enforce import graphs. Effect consumers use canonical decoded values (Session.ID, Location.Ref, Prompt). |

---

## packages/cli — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| C1 | packages/cli/package.json | 90 | Yes | @opencode/cli v2.7.0. Bin: opencode, opencode2. Deps: @agentclientprotocol/sdk, @clack/*, @opencode/client/server/tui/util, @opentui/*, @opentunnel/client, @parcel/watcher, diff, effect, immer, jsonc-parser, picocolors, solid-js, web-tree-sitter, ws. DevDeps include @opencode/script/protocol, pty binaries, fff binaries, ffi-rs, vite. |
| C2 | packages/cli/src/index.ts | 160+ | Yes | CLI entrypoint. Sets NO_PROXY, deletes OSC7577_TOKEN, ensurePluginRuntime(). Handles `service set` secret redaction in logged args. Defines Handlers lazy-import map (auth/*, debug/*, mcp/*, plugin/*, models, stats, mini, run, device/*, pair, reload, session/*, service/*, serve). Effect.gen main: Heap.listen, CpuProfile.listen, ShutdownDeadline.install, SIGTERM handler, uncaughtException/unhandledRejection handlers, Runtime.run(Commands, Handlers). |
| C3 | packages/cli/src/commands/commands.ts | 80+ | Yes | Effect/cli CLI spec: GlobalFlags (PrintLogs, Standalone, Server), PermissionParams (auto/yolo/dangerouslySkipPermissions), LoginParams, Root spec with directory argument. Command tree defined with lazy imports. |
| C4 | packages/cli/src/commands/handlers/run.ts | 44 | Yes | `opencode run` handler: resolves server connection (autostart=false), runs non-interactive via runNonInteractive(), handles SIGINT/SIGTERM interruption with AbortController. |
| C5 | packages/cli/src/commands/handlers/serve.ts | 17 | Yes | `opencode serve` handler: validates --service/--stdio mutually exclusive, runs ServerProcess.run with mode/hostname/port/cors. |
| C6 | packages/cli/src/commands/handlers/api.ts | 111 | Yes | `opencode api` handler: resolves server, fetches OpenAPI spec, resolves operation by operationId, makes fetch request with headers, writes body chunk-by-chunk (streaming support), adds newline for TTY. rawRequest() for raw HTTP method+path. interpolate() for path params. |
| C7 | packages/cli/src/server-process.ts | 160+ | Yes | ServerProcess.run(): processEffect deletes OPENCODE_PTY_HANDOFF, chdir to home for service mode, reads ServiceConfig, resolves incumbent service, sets env vars, generates password (random or from config), starts @opencode/server/process with WebUi handler, database path, models config, config options, instructions, windows gitbash, fs filewatcher/fff. |
| C8 | packages/cli/src/services/plugin-startup.ts | 40 | Yes | PluginsNotLoadedError, waitForPlugins(): polls client.plugin.list until plugins load (25ms intervals, up to 5s timeout). reportPluginsNotLoaded(): prints to stderr, exit 1. Implements AGENTS.md plugin loading guidance for one-shot clients. |
| C9 | packages/cli/src/services/server-connection.ts | 80+ | Yes | resolve(): tries --server flag, standalone/managed service, autostart logic. Version mismatch warning. managedService() provides reconnect/restart. Uses OpenCode promise client with Basic auth. |
| C10 | packages/cli/src/acp/service.ts | 80+ | Yes | ACP (Agent Client Protocol) service: Interface with initialize/authenticate/newSession/loadSession/listSessions/deleteSession/resumeSession/closeSession/forkSession/setSessionConfigOption/setSessionMode/prompt/steer/cancel. Uses @agentclientprotocol/sdk types. Delegates to catalog, sessions, turn, replay sub-modules. |
| C11 | packages/cli/src/version.ts | 28 | Yes | OPENCODE_VERSION/CHANNEL/ARTIFACT/RELEASE_HIGHLIGHTS declared constants (injected at build). OPENCODE_LOCAL = channel === "local". Parses release highlights JSON. |

---

## packages/tui — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| T1 | packages/tui/package.json | 80 | Yes | @opencode/tui v2.7.0 (private). Deps: @opencode/client/core/latex/merman/plugin/schema/simulation/theme/ui/util, @opentui/*, effect, fuzzysort, remeda, solid-js, string-width. Exports: ./, ./config, ./config/keybind, ./config/v1, ./editor, ./mini, ./model-preference, ./util/form, ./logo, component/spinner, etc. Conditional imports for attention-sounds, string-width, zed-sqlite, runtime-plugin-support. |
| T2 | packages/tui/AGENTS.md | 6 | Yes | TUI Experiments guide: temporary opt-in experiments in experiments registry in dialog-experiments.tsx, gated by config.experimental key. Framework is permanent infrastructure - keep even when empty. Graduating = remove registry entry + gate. |
| T3 | packages/tui/tsconfig.json | 13 | Yes | JSX preserve, @opentui/solid jsxImportSource, references core. |
| T4 | packages/tui/src/index.tsx | 2 | Yes | Exports run/TuiInput from app, log providers from context/log. |
| T5 | packages/tui/src/app.tsx | 80+ | Yes | TUI app root: uses @opentui/solid render, creates renderer, providers (Clipboard, Log, Exit, Epilogue, Route, TuiLifecycle/App/Paths/Startup/TerminalEnvironment, Dialog, Client, Data, SessionTabs, Location, Local, Permission), dialogs (model, integration, mcp, usage, status, config, debug, pair, highlights, theme-list, help, agent), ErrorComponent, PluginRouteMissing, EditorContextProvider, StartupLoading, DevToolsBar, Reconnecting, MigrationOverlay. |
| T6 | packages/tui/src/component/dialog-experiments.tsx | 80+ | Yes | Experiments registry: new-designs (default true), client-mcp, session-find, compaction_fold, terminal-results, rich_media (flag: rich_media). DialogExperiments component renders toggle list. Follows the AGENTS.md experiment pattern exactly. |

---

## packages/ai — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| A1 | packages/ai/package.json | 233 | Yes | @opencode/ai v2.7.0. Massive provider surface: ~80 provider entry points (anthropic, openai, google, azure, bedrock, meta, xai, groq, mistral, cohere, deepseek, togetherai, vercel-ai-gateway, cloudflare-ai-gateway, etc.). Each provider has multiple API variant exports (chat, messages, responses, embeddings, images, videos, speech, transcriptions, decisions). Deps: @aws-sdk/credential-providers, @smithy/*, aws4fetch, effect, google-auth-library. DevDeps: valibot, zod, @opencode/http-recorder. Builds with tsc (tsconfig.build.json). |
| A2 | packages/ai/AGENTS.md | 41 | Yes | AI Package Guide: sync with opencode-ai (Rust) at all times, ship changes together in same PR, shared catalogs from models.dev, shared cassettes in test/fixtures/recordings/, mirrored examples, changelogs in step, run both test suites. Principles: forward compatibility (accept unknown pass-through), unknown native keys pass through, tolerate unknowns (strict exceptions for MessagePhase, Gemini role), one canonical model (Schema classes), models come from providers, keep language names, one error (AIError with tagged reasons), independent of Session, package paths follow provider modules (generated by script/providers.ts), reuse protocols, one API two runtimes (Promise + Effect), one way to hook HTTP (RequestExecutor). Code style: HttpClient/Stream/Schema instead of fetch/async generators/JSON.parse. Tests: testEffect, cassette replay. |
| A3 | packages/ai/src/index.ts | 80+ | Yes | Promise-first entrypoint. ManagedRuntime hosts text/image/video/speech/transcription/decision/embedding clients over request executor. ClientOptions: fetch, middleware, retry. Exports AIError, Text, Image, Video, Speech, Transcription, Decision, Embedding, Media, WebSocket, Api, Provider, Tool, ToolRuntime, StreamEvent, etc. |
| A4 | packages/ai/src/effect.ts | 65 | Yes | Effect API entrypoint: ai.media{bytes,base64,dataUrl,chunks,materialize,file,write}, ai.request, ai.generate, ai.text, ai.stream, ai.loop, ai.compact, ai.canCompact, ai.decide, ai.embed, ai.image, ai.video, ai.speech, ai.transcription. EffectStreamEvent cloned with collect. |
| A5 | packages/ai/src/loop.ts | 80+ | Yes | Tool loop helpers: pendingCalls() (filter tool calls from response, handle invalid JSON input), stepAssistant(), stepMessages() (assistant message + tool messages), nextRequest() (build next step request). |
| A6 | packages/ai/src/tool.ts | 80+ | Yes | Tool schema types: ToolSchema (Type/Encoded/DecodingServices/EncodingServices/ast), ToolInput (Effect Schema \| StandardSchemaV1 \| JsonSchema), ToolOutputSchema, ToolInputType/ToolOutputValue/ToolOutputEncoded conditional types, ToolExecuteContext, ToolExecute (Effect), PromiseToolExecute (Promise), ToolModelOutputInput, ToolToModelOutput. |

---

## packages/ui — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| U1 | packages/ui/package.json | 152 | Yes | @opencode/ui v2.7.0. Component library (Solid + Tailwind). Exports individual components: accordion, activity-ring, avatar, badge, button, checkbox, dialog, diff-changes, field, icon, menu, select, tabs, toast, tooltip, etc. Plus i18n, hooks, context, theme, styles, fonts, audio. Deps: @kobalte/core, @kitlangton/solid-motion, @pierre/diffs/highlights, fuzzysort, katex, marked, solid-list, solid-sonner. |
| U2 | packages/ui/AGENTS.md | - | Yes | Localization guide: NEVER hardcode English, always use i18n keys, plural() for count-sensitive copy, preserve English byte-for-byte, tDynamic for runtime copy. State: explicit state machines (controlled|uncontrolled mode). Timeline stability: :has() selectors, preventScroll. Typography: --line-height-tight(12px)/compact(16px)/base(20px), Inter 13px needs 16px line height, no literal font families. |

---

## packages/theme — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Th1 | packages/theme/package.json | 39 | Yes | @opencode/theme v2.7.0. Exports: ./tui and ./tui/v1. Deps: @opentui/core + effect. Theme token system for TUI. |

---

## packages/util — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Ut1 | packages/util/package.json | 68 | Yes | @opencode/util v2.7.0. Shared utilities. Exports: ./effect/layer-node, ./*. Conditional imports: #global-roots, #runtime-import. Deps: @effect/platform-node*, @npmcli/arborist/config, cross-spawn, diff, effect, glob, mime-types, minimatch, npm-package-arg, open, pacote. |

---

## packages/plugin — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Pl1 | packages/plugin/package.json | 82 | Yes | @opencode/plugin v2.7.0. Exports: ./ (promise), ./effect, ./host, ./runtime, ./tui, ./gui-experimental/*, ./*. Deps: @ai-sdk/provider, @opencode/ai/client/protocol/schema/util, effect. PeerDeps: @opencode/theme, @opentui/*, solid-js. Build syncs gui-experimental types from desktop via script/sync-gui-types.ts. |
| Pl2 | packages/plugin/AGENTS.md | 9 | Yes | Plugin Package Guide: Effect and Promise server SDK versions, src/tui/ is TUI SDK. Effect version extends client/effect API interfaces. Don't redefine existing functions. gui-experimental types are generated from desktop (cargo run -p opencode-plugin-spec -- --write). GUI artifacts never load in server/TUI runtime. |

---

## packages/sdk — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Sk1 | packages/sdk/package.json | 51 | Yes | @opencode/sdk v2.7.0. Composes Client + Core + Plugin + Schema + Server + Util. Exports: ./, ./effect, ./environment, ./environment/effect, ./workerd, ./workerd/effect. Has verify:package script. |

---

## packages/codemode — reviewed files

| # | Path | Lines | Reviewed | Notes |
|---|------|-------|----------|-------|
| Cd1 | packages/codemode/package.json | 39 | Yes | @opencode/codemode v2.7.0. Effect-native confined code execution over schema-described tools. Deps: acorn, effect, psychoscript (0.22.0). Language (compiler/VM/runtime/stdlib) lives in psychoscript package; changes published then bumped here. src/codemode/ = Code Mode (tools, schemas, catalog, search, scanTools, OpenAPI, hooks, maxToolCalls). Host APIs for long-running scripts must survive suspend/resume (JSON cursors, not async iterators). Durable data changes must bump RUN_STATE_FORMAT in core. |

---

## Macroscopic Overview (partial — all major packages reviewed at surface level)

**Files reviewed:** ~125+ files across all packages.  
**Impression:** This is a mature, well-architected monorepo with extremely detailed governance (AGENTS.md in every package), strict layering (Schema → Protocol → Server, Client never touches Core/Server), Effect-TS used consistently throughout, comprehensive error typing, additive-only SQLite migrations, feature flag discipline, and a strong security model (no sandbox, honest about limitations). The AI package is exceptionally large with ~80 provider entry points that must stay in sync with a Rust port. The TUI uses SolidJS + OpenTUI with an experiments framework. The UI package has detailed i18n and accessibility guidance.

---






