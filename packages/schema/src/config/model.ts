export * as ConfigModel from "./model.js"

import { Effect, Schema, SchemaGetter } from "effect"
import { Model } from "../model.js"
import { Provider } from "../provider.js"
import { Credential } from "../credential.js"
import { optional } from "../schema.js"

const ProviderID = Provider.ID.check(Schema.isPattern(/^[^/#]+$/u))
const ModelID = Model.ID.check(Schema.isPattern(/^[^#]+$/u))
const VariantID = Model.VariantID.check(Schema.isPattern(/^[^#]+$/u))
const CredentialID = Credential.ID.pipe(optional)

const Explicit = Schema.Struct({
  providerID: ProviderID,
  model: ModelID,
  variant: VariantID.pipe(optional),
  credentialID: CredentialID,
})

export const Short = Schema.String.check(Schema.isPattern(/^[^/#]+\/[^#]+(?:#[^#]+)?$/u)).annotate({
  identifier: "Config.ModelShort",
})

export interface Selection extends Schema.Schema.Type<typeof Explicit> {}
export const Selection = Schema.Union([Short, Explicit])
  .pipe(
    Schema.decodeTo(Explicit, {
      decode: SchemaGetter.transform((input) => (typeof input === "string" ? parse(input) : input)),
      encode: SchemaGetter.passthrough({ strict: false }),
    }),
  )
  .annotate({ identifier: "Config.ModelSelection" })

function parse(input: string): Selection {
  return Effect.runSync(Model.Ref.parse(input).pipe(
    Effect.map((ref) => ({
      providerID: ref.providerID,
      model: ref.id,
      ...(ref.variant ? { variant: ref.variant } : {}),
      // credentialID is not in the ref string, it's set separately
    }))
  ))
}
