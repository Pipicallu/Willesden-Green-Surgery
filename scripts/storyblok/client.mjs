import { loadEnv } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export function createStoryblokClient() {
  const env = loadEnv('development', projectRoot, 'STORYBLOK_');
  const spaceId = env.STORYBLOK_SPACE_ID;
  if (!/^\d+$/.test(spaceId ?? '') || !env.STORYBLOK_MANAGEMENT_TOKEN || !env.STORYBLOK_ACCESS_TOKEN) {
    throw new Error('Set STORYBLOK_SPACE_ID, STORYBLOK_MANAGEMENT_TOKEN and the draft STORYBLOK_ACCESS_TOKEN in .env.');
  }
  const cacheVersion = String(Date.now());
  async function request(path, { management = false, method = 'GET', query = {}, body } = {}) {
    const url = new URL(path, management ? 'https://mapi.storyblok.com/v1/' : 'https://api.storyblok.com/v2/cdn/');
    if (!management) {
      url.searchParams.set('token', env.STORYBLOK_ACCESS_TOKEN);
      // Fresh reads for this administrative command, not for normal page loads.
      url.searchParams.set('cv', cacheVersion);
    }
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    let response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          ...(management ? { Authorization: env.STORYBLOK_MANAGEMENT_TOKEN } : {}),
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new Error(`Storyblok ${method} request failed for ${path}.`);
    }
    if (!response.ok) {
      const error = new Error(`Storyblok returned HTTP ${response.status} for ${method} ${path}.`);
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : response.json();
  }
  return { spaceId, request };
}

export async function verifySpace(client) {
  const { space } = await client.request('spaces/me');
  if (String(space?.id) !== client.spaceId) {
    throw new Error('The delivery token and management space ID refer to different spaces.');
  }
  return space;
}
