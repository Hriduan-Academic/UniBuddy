'use strict';
/* UniBuddy provider and model registry, server side only, 2026-12-28.
   API keys never reach the frontend, browser storage, the repository or
   logs. A key is accepted only by an authenticated admin endpoint over
   the secure backend, encrypted at rest through the secret-store
   interface, and never returned by any read. A model becomes public
   only after a successful connection test returns its exact name and
   version from the provider. Until then nothing external is shown. */
const crypto = require('node:crypto');

const CAPABILITIES = ['chat', 'code', 'writing', 'research', 'vision', 'tools'];

/* Provider adapters. Each adapter knows how to validate a key and list
   models with the provider. Display names come from provider responses
   at connection time, never from this file, so an unconnected provider
   contributes no public name anywhere. */
const ADAPTERS = {
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    modelsPath: '/models',
    authHeader: key => ({ Authorization: 'Bearer ' + key }),
    parseModels: json => (json.data || []).map(m => ({ providerModelId: m.id, displayName: m.id, version: m.id }))
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com/v1',
    modelsPath: '/models',
    authHeader: key => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' }),
    parseModels: json => (json.data || []).map(m => ({
      providerModelId: m.id,
      displayName: m.display_name || m.id,
      version: m.id
    }))
  },
  google: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    modelsPath: '/models',
    authHeader: key => ({ 'x-goog-api-key': key }),
    parseModels: json => (json.models || []).map(m => ({
      providerModelId: String(m.name || '').replace(/^models\//, ''),
      displayName: m.displayName || String(m.name || '').replace(/^models\//, ''),
      version: String(m.name || '').replace(/^models\//, '')
    }))
  },
  'openai-compatible': {
    baseUrl: null, // admin supplies an https base URL at connection time
    modelsPath: '/models',
    authHeader: key => ({ Authorization: 'Bearer ' + key }),
    parseModels: json => (json.data || []).map(m => ({ providerModelId: m.id, displayName: m.id, version: m.id }))
  }
};

/* Encrypted secret store interface. Production binds this to the
   platform secret manager (for example Supabase Vault or a cloud KMS).
   The AES-256-GCM helper below is the at-rest format when a database
   column must hold the ciphertext; the master key stays in server
   environment or KMS, never in the repository. */
function encryptSecret(plaintext, masterKeyHex) {
  const key = Buffer.from(masterKeyHex, 'hex');
  if (key.length !== 32) throw new Error('master key must be 32 bytes hex');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), body.toString('base64')].join('.');
}
function decryptSecret(stored, masterKeyHex) {
  const [v, iv, tag, body] = String(stored).split('.');
  if (v !== 'v1') throw new Error('unknown secret format');
  const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(masterKeyHex, 'hex'), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(body, 'base64')), decipher.final()]).toString('utf8');
}

function redact(value) {
  return String(value == null ? '' : value)
    .replace(/(sk-|key-|api[_-]?key[=: ]+)[A-Za-z0-9._-]{8,}/gi, '$1[redacted]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]');
}

function createRegistry(deps) {
  deps = deps || {};
  const store = deps.store; // { get(id), put(record), list(), remove(id) } server persistence
  const secrets = deps.secrets; // { put(ref, plaintext), get(ref), remove(ref) } encrypted at rest
  const fetchJson = deps.fetchJson || (async (url, headers) => {
    const r = await fetch(url, { headers: Object.assign({ Accept: 'application/json' }, headers) });
    if (!r.ok) throw new Error('provider connection test failed: ' + r.status);
    return r.json();
  });
  const audit = deps.audit || (() => {});
  const now = deps.now || (() => new Date().toISOString());
  if (!store || !secrets) throw new Error('registry requires server store and secret store');

  function guardrails(record) {
    return {
      maxRequestsPerMinute: record.maxRequestsPerMinute || 30,
      maxRequestsPerDay: record.maxRequestsPerDay || 2000,
      monthlyBudgetUsd: record.monthlyBudgetUsd || 0
    };
  }

  async function connect(input, actor) {
    if (!actor || actor.role !== 'admin' || actor.mfa !== true) throw new Error('admin with MFA required');
    const adapter = ADAPTERS[input.provider];
    if (!adapter) throw new Error('unknown provider');
    if (!input.apiKey || String(input.apiKey).length < 8) throw new Error('api key required');
    const baseUrl = input.provider === 'openai-compatible' ? String(input.baseUrl || '') : adapter.baseUrl;
    if (!/^https:\/\//.test(baseUrl)) throw new Error('https base URL required');
    // Connection test first: the key is stored only after the provider
    // accepts it and returns its model list.
    const json = await fetchJson(baseUrl.replace(/\/$/, '') + adapter.modelsPath, adapter.authHeader(input.apiKey));
    const discovered = adapter.parseModels(json).filter(m => m.providerModelId);
    if (!discovered.length) throw new Error('provider returned no models');
    const chosen = input.providerModelId
      ? discovered.find(m => m.providerModelId === input.providerModelId)
      : discovered[0];
    if (!chosen) throw new Error('selected model not returned by provider');
    const id = 'model-' + crypto.randomUUID();
    const secretRef = 'provider-key/' + id;
    await secrets.put(secretRef, input.apiKey);
    const record = {
      id,
      provider: input.provider,
      baseUrl,
      providerModelId: chosen.providerModelId,
      displayName: chosen.displayName,
      version: chosen.version,
      capabilities: (input.capabilities || ['chat']).filter(c => CAPABILITIES.includes(c)),
      connected: true,
      enabled: true,
      health: 'ok',
      lastTestedAt: now(),
      secretRef,
      guardrails: guardrails(input),
      createdBy: actor.id || 'admin',
      createdAt: now()
    };
    await store.put(record);
    audit({ event: 'model.connected', id, provider: input.provider, actor: record.createdBy, at: now() });
    return publicView(record);
  }

  function publicView(record) {
    return {
      id: record.id,
      displayName: record.displayName,
      version: record.version,
      capabilities: record.capabilities,
      connected: record.connected === true,
      enabled: record.enabled !== false,
      health: record.health || 'unknown'
    };
  }

  async function listPublic() {
    const records = await store.list();
    return { models: records.filter(r => r.connected && r.enabled !== false).map(publicView) };
  }

  async function setEnabled(id, enabled, actor) {
    if (!actor || actor.role !== 'admin' || actor.mfa !== true) throw new Error('admin with MFA required');
    const record = await store.get(id);
    if (!record) throw new Error('model not found');
    record.enabled = enabled === true;
    await store.put(record);
    audit({ event: enabled ? 'model.enabled' : 'model.disabled', id, actor: actor.id || 'admin', at: now() });
    return publicView(record);
  }

  async function remove(id, actor) {
    if (!actor || actor.role !== 'admin' || actor.mfa !== true) throw new Error('admin with MFA required');
    const record = await store.get(id);
    if (!record) throw new Error('model not found');
    await secrets.remove(record.secretRef);
    await store.remove(id);
    audit({ event: 'model.removed', id, actor: actor.id || 'admin', at: now() });
    return { removed: id };
  }

  async function healthCheck(id) {
    const record = await store.get(id);
    if (!record) throw new Error('model not found');
    const adapter = ADAPTERS[record.provider];
    try {
      const key = await secrets.get(record.secretRef);
      await fetchJson(record.baseUrl.replace(/\/$/, '') + adapter.modelsPath, adapter.authHeader(key));
      record.health = 'ok';
    } catch (err) {
      record.health = 'error';
      audit({ event: 'model.health_error', id, detail: redact(err.message), at: now() });
    }
    record.lastTestedAt = now();
    await store.put(record);
    return publicView(record);
  }

  return { connect, listPublic, setEnabled, remove, healthCheck, publicView };
}

/* Framework-agnostic HTTP contract. Mount only on the secure backend.
   While the backend is disabled these routes do not exist and the
   public page shows Buddy models only. */
function createHandler(registry, options) {
  const enabled = !!(options && options.backendEnabled);
  return async function handler(req) {
    if (!enabled) return { status: 503, json: { error: 'backend not connected yet' } };
    const actor = req.actor || null;
    try {
      if (req.method === 'GET' && req.path === '/api/models/public') {
        return { status: 200, json: await registry.listPublic() };
      }
      if (req.method === 'POST' && req.path === '/api/admin/models/connect') {
        return { status: 201, json: await registry.connect(req.body || {}, actor) };
      }
      const m = /^\/api\/admin\/models\/([^/]+)\/(enable|disable|remove|health)$/.exec(req.path || '');
      if (req.method === 'POST' && m) {
        const [, id, action] = m;
        if (action === 'enable') return { status: 200, json: await registry.setEnabled(id, true, actor) };
        if (action === 'disable') return { status: 200, json: await registry.setEnabled(id, false, actor) };
        if (action === 'remove') return { status: 200, json: await registry.remove(id, actor) };
        return { status: 200, json: await registry.healthCheck(id) };
      }
      return { status: 404, json: { error: 'not found' } };
    } catch (err) {
      return { status: 400, json: { error: redact(err.message) } };
    }
  };
}

module.exports = { ADAPTERS, CAPABILITIES, createRegistry, createHandler, encryptSecret, decryptSecret, redact };
