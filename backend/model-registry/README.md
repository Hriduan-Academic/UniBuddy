# Connected models: provider registry

Server side only. Nothing in this folder is shipped to the browser.

## Rules

- API keys are accepted only by the authenticated admin endpoint on the
  secure backend, after admin sign-in with MFA. There is no key field on
  the public site and no key is ever stored in browser storage, the
  repository or logs.
- A key is stored only after a successful connection test: the provider
  must accept the key and return its model list. The exact model name
  and version shown on the Buddy page come from that provider response.
- Keys are encrypted at rest through the secret-store interface
  (platform secret manager or AES-256-GCM ciphertext with a server-side
  master key). No read endpoint returns a key.
- A model appears on the Buddy page only while it is connected and
  enabled, placed by capability: chat, code, writing, research, vision
  and tools. Disabling or removing it removes it from the page.
- Rate and budget guardrails are enforced server side and are never
  shown publicly. Audit events are redacted.
- While the backend is disabled, these routes do not exist, the admin
  shell stays disabled and the Buddy page shows Buddy, DevBuddy,
  WriteBuddy and StudyBuddy only.

## Contract

- `GET /api/models/public` returns connected and enabled models with
  exact display name, version and capabilities. No keys, no provider
  internals.
- `POST /api/admin/models/connect` admin plus MFA. Body: provider,
  apiKey, optional providerModelId, optional https baseUrl for an
  OpenAI-compatible provider, capabilities, guardrails.
- `POST /api/admin/models/:id/enable`, `/disable`, `/remove`, `/health`
  admin plus MFA for changes.

Adapters cover the major provider APIs plus a generic
OpenAI-compatible endpoint, so a new provider is an adapter entry, not
a page change.
