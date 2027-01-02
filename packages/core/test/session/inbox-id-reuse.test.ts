import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { Database } from "@opencode/core/database/database"
import { Session } from "@opencode/core/session"
import { SessionMessage } from "@opencode/core/session/message"
import { SessionInbox } from "@opencode/core/session/inbox"
import { SessionSchema } from "@opencode/core/session/schema"
import { SessionTable, SessionMessageTable, SessionInboxTable } from "@opencode/core/session/sql"
import { Bus } from "@opencode/core/bus"
import { LocationServiceMap } from "@opencode/core/location-service-map"
import { makeLocationServiceMap } from "../fixture/location-service-map"
import { App } from "@opencode/core/app"
import { Config } from "@opencode/core/config"
import { Document, Info } from "@opencode/schema/config"
import { ConfigExperimental } from "@opencode/schema/config/experimental"
import { testEffect } from "../lib/effect"
import { and, eq } from "drizzle-orm"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { LayerNode } from "@opencode/util/effect/layer-node"
import { makeGlobalNode } from "@opencode/util/effect/app-node"
import { SessionProjector } from "@opencode/core/session/projector"
import { SessionStore } from "@opencode/core/session/store"
import { BlobStore } from "@opencode/core/blob-store"
import { SessionExecution } from "@opencode/core/session/execution"
import { SessionTransfer } from "@opencode/core/session/transfer"
import { Flag } from "@opencode/core/flag"
import { PluginHooks } from "@opencode/core/plugin/hooks"
import { Skill } from "@opencode/core/skill"
import { Snapshot } from "@opencode/core/snapshot"
import { Image } from "@opencode/core/image"
import { AbsolutePath } from "@opencode/core/schema"
import { Location } from "@opencode/schema/location"
import { FileSystem } from "@opencode/core/filesystem"
import { Project } from "@opencode/core/project"
import { ProjectTable } from "@opencode/core/project/sql"
import { SessionTable } from "@opencode/core/session/sql"
import { Slug } from "@opencode/core/util/slug"

const brokenDirectory = "/broken"
const mediaDirectory = "/media"

const mediaBlob = Flag.testLayer([
  new Document({
    type: "document",
    info: new Info({ experimental: new ConfigExperimental.Info({ media_blob: true }) }),
  }),
])

const locations = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const app = yield* App.Service
      const bus = yield* Bus.Service
      return yield* makeLocationServiceMap(
        (ref: Location.Ref) =>
          Layer.mergeAll(
            ref.directory === brokenDirectory ? Layer.effectDiscard(Effect.die("instance boot failed")) : Layer.empty,
            LayerNode.compile(LayerNode.group([App.node, Config.node, Flag.node, PluginHooks.node, Skill.node]), {
              replacements: [
                App.node.replace(Layer.succeed(App.Service, app)),
                Bus.node.replace(Layer.succeed(Bus.Service, bus)),
                Config.node.replace(ref.directory === mediaDirectory ? mediaBlob : Config.testLayer([])),
              ],
            }),
            Layer.mock(Image.Service, {
              normalize: (resource, content) =>
                content.mime === "image/heic"
                  ? Effect.fail(new Image.DecodeError({ resource }))
                  : Effect.succeed(
                      content.content.length > 5 * 1024 * 1024 ? { ...content, content: "AA==" } : content,
                    ),
            }),
            Layer.mock(Snapshot.Service, {
              capture: () => Effect.undefined,
              restore: () => Effect.void,
            }),
            Layer.mock(Plugin.Service, { awaitActivation: Effect.void }),
          ).pipe(Layer.fresh) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [App.node, Bus.node],
})

const execution = Layer.succeed(
  SessionExecution.Service,
  SessionExecution.Service.of({
    active: Effect.sync(() => new Set()),
    isActive: () => Effect.succeed(false),
    resume: () => Effect.void,
    interrupt: () => Effect.succeed(false),
    wake: () => Effect.void,
    poke: () => Effect.void,
    awaitIdle: () => Effect.void,
  }),
)

const harness = () => testEffect(
  AppNodeBuilder.build(
    LayerNode.group([
      Database.node,
      Bus.node,
      SessionProjector.node,
      SessionStore.node,
      SessionInbox.node,
      Session.node,
      SessionTransfer.node,
      BlobStore.node,
    ]),
    [
      Bus.node.replace(Bus.configured({ persist: true })),
      SessionExecution.node.replace(execution),
      LocationServiceMap.node.replace(locations),
      App.node.replace(App.configured({})),
    ],
  ),
)

const it = harness()

const setup = Effect.gen(function* () {
  const { db } = yield* Database.Service
  yield* db
    .insert(ProjectTable)
    .values({ id: Project.ID.global, worktree: AbsolutePath.make("/project"), sandboxes: [] })
    .onConflictDoNothing()
    .run()
    .pipe(Effect.orDie)
})

const makeSession = (id: SessionSchema.ID, title: string) =>
  Database.Service.use(({ db }) =>
    db
      .insert(SessionTable)
      .values({
        id,
        project_id: Project.ID.global,
        slug: Slug.create(),
        directory: "/project",
        title,
        version: "test",
      })
      .onConflictDoNothing()
      .run()
      .pipe(Effect.orDie, Effect.as(id)),
  )

describe("SessionInbox cross-session ID reuse rejection", () => {
  it.effect("rejects reusing a user inbox ID across different sessions", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const session2 = yield* makeSession(SessionSchema.ID.make("ses_2"), "Session 2")

      const sharedId = SessionMessage.ID.make("msg_shared_id")

      // Admit a user item in session 1
      const admitted1 = yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "user", payload: { text: "Hello", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
      })

      expect(admitted1.sessionID).toBe(session1.id)
      expect(admitted1.id).toBe(sharedId)

      // Try to admit the same ID in session 2 - should fail with LifecycleConflict
      const result = yield* Effect.either(
        inbox.admit({
          id: sharedId,
          sessionID: session2.id,
          item: { type: "user", payload: { text: "World", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
        }),
      )

      expect(result._tag).toBe("Left")
      if (result._tag === "Left") {
        expect(result.left._tag).toBe("SessionInbox.LifecycleConflict")
      }
    }),
  )

  it.effect("rejects reusing a synthetic inbox ID across different sessions", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const session2 = yield* makeSession(SessionSchema.ID.make("ses_2"), "Session 2")

      const sharedId = SessionMessage.ID.make("msg_shared_synthetic")

      // Admit a synthetic item in session 1
      yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "synthetic", payload: { text: "Synthetic 1", description: "desc", metadata: {} }, delivery: "queue" },
      })

      // Try to admit the same ID in session 2 - should fail
      const result = yield* Effect.either(
        inbox.admit({
          id: sharedId,
          sessionID: session2.id,
          item: { type: "synthetic", payload: { text: "Synthetic 2", description: "desc", metadata: {} }, delivery: "queue" },
        }),
      )

      expect(result._tag).toBe("Left")
      if (result._tag === "Left") {
        expect(result.left._tag).toBe("SessionInbox.LifecycleConflict")
      }
    }),
  )

  it.effect("allows reusing the same ID in the same session (idempotent)", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const sharedId = SessionMessage.ID.make("msg_idempotent")

      // First admission
      const admitted1 = yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "user", payload: { text: "First", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
      })

      // Second admission with same ID, same session, same type - should return the existing item
      const admitted2 = yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "user", payload: { text: "Second", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
      })

      expect(admitted1.id).toBe(admitted2.id)
      expect(admitted1.sessionID).toBe(admitted2.sessionID)
      // The first admission wins - payload should be from first admission
      expect(admitted2.payload.text).toBe("First")
    }),
  )

  it.effect("rejects cross-type reuse (user ID reused as synthetic)", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const session2 = yield* makeSession(SessionSchema.ID.make("ses_2"), "Session 2")

      const sharedId = SessionMessage.ID.make("msg_cross_type")

      // Admit as user in session 1
      yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "user", payload: { text: "User item", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
      })

      // Try to admit as synthetic in session 2 - should fail
      const result = yield* Effect.either(
        inbox.admit({
          id: sharedId,
          sessionID: session2.id,
          item: { type: "synthetic", payload: { text: "Synthetic", description: "desc", metadata: {} }, delivery: "queue" },
        }),
      )

      expect(result._tag).toBe("Left")
      if (result._tag === "Left") {
        expect(result.left._tag).toBe("SessionInbox.LifecycleConflict")
      }
    }),
  )

  it.effect("rejects cross-type reuse (synthetic ID reused as user)", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const session2 = yield* makeSession(SessionSchema.ID.make("ses_2"), "Session 2")

      const sharedId = SessionMessage.ID.make("msg_cross_type_2")

      // Admit as synthetic in session 1
      yield* inbox.admit({
        id: sharedId,
        sessionID: session1.id,
        item: { type: "synthetic", payload: { text: "Synthetic", description: "desc", metadata: {} }, delivery: "queue" },
      })

      // Try to admit as user in session 2 - should fail
      const result = yield* Effect.either(
        inbox.admit({
          id: sharedId,
          sessionID: session2.id,
          item: { type: "user", payload: { text: "User item", files: [], agents: [], skills: [], metadata: {} }, delivery: "queue" },
        }),
      )

      expect(result._tag).toBe("Left")
      if (result._tag === "Left") {
        expect(result.left._tag).toBe("SessionInbox.LifecycleConflict")
      }
    }),
  )

  it.effect("admitCompaction rejects cross-session ID reuse", () =>
    Effect.gen(function* () {
      yield* setup
      const inbox = yield* SessionInbox.Service

      const session1 = yield* makeSession(SessionSchema.ID.make("ses_1"), "Session 1")
      const session2 = yield* makeSession(SessionSchema.ID.make("ses_2"), "Session 2")

      const sharedId = SessionMessage.ID.make("msg_compaction_shared")

      // Admit compaction in session 1
      yield* inbox.admitCompaction({
        id: sharedId,
        sessionID: session1.id,
        delivery: "queue",
      })

      // Try to admit compaction with same ID in session 2 - should fail
      const result = yield* Effect.either(
        inbox.admitCompaction({
          id: sharedId,
          sessionID: session2.id,
          delivery: "queue",
        }),
      )

      expect(result._tag).toBe("Left")
      if (result._tag === "Left") {
        expect(result.left._tag).toBe("SessionInbox.LifecycleConflict")
      }
    }),
  )
})