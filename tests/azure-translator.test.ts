import { afterEach, expect, it, vi } from 'vitest';
import { getLanguage } from '../src/lib/languages';
import { translateBatch } from '../src/lib/providers/registry';
import { createProvider } from '../src/lib/settings';

afterEach(() => vi.unstubAllGlobals());

it.each([
  ['https://api.cognitive.microsofttranslator.com', '/translate', ''],
  ['https://example.cognitiveservices.azure.com/', '/translator/text/v3.0/translate', 'eastasia'],
  ['https://example.invalid/proxy/translate', '/proxy/translate', 'westus'],
])('sends a Translator v3 batch to %s', async (baseUrl, path, azureRegion) => {
  const provider = { ...createProvider({ kind: 'azure', name: 'Azure', baseUrl }), azureRegion };
  const call = { provider, apiKey: 'fixture', modelId: '', model: null };
  const request = { texts: ['A & B'], target: getLanguage('zh-CN'), prompt: { instructions: '' } };
  const fetch = vi.fn(async (url: string, init: RequestInit) => {
    const endpoint = new URL(url);
    expect(endpoint.pathname).toBe(path);
    expect(Object.fromEntries(endpoint.searchParams)).toEqual({ 'api-version': '3.0', to: 'zh-Hans', textType: 'html' });
    const headers = new Headers(init.headers);
    expect(headers.get('Ocp-Apim-Subscription-Key')).toBe('fixture');
    expect(headers.get('Ocp-Apim-Subscription-Region')).toBe(azureRegion || null);
    expect(JSON.parse(String(init.body))).toEqual([{ Text: 'A &amp; B' }]);
    return Response.json([{ translations: [{ text: '甲 &amp; 乙' }] }]);
  });
  vi.stubGlobal('fetch', fetch);
  await expect(translateBatch(call, request)).resolves.toEqual(['甲 & 乙']);
  await expect(translateBatch({ ...call, apiKey: '' }, request)).rejects.toThrow();
  expect(fetch).toHaveBeenCalledTimes(1);
});
