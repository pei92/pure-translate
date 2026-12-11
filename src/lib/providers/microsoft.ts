import { t } from '../i18n';
import { escapeAroundMarkup } from '../markup';
import { parseHeaders } from '../settings';
import { decodeEntities } from './entities';
import { charCount, ProviderError, requestJson, type ProviderCall, type TranslateRequest } from './types';

const ENDPOINT = 'https://edge.microsoft.com/translate/translatetext';

function translatedText(item: unknown): string | undefined {
  const translations: unknown = (item as { translations?: unknown } | null)?.translations;
  const text: unknown = Array.isArray(translations) ? (translations[0] as { text?: unknown } | null)?.text : undefined;
  return typeof text === 'string' ? text : undefined;
}

/** The endpoint treats its input as HTML, so text is escaped around the placeholders and decoded on return. */
export async function translateMicrosoft(call: ProviderCall, { texts, target, source }: TranslateRequest): Promise<string[]> {
  if (!texts.length) return [];
  const query = new URLSearchParams({ from: source?.microsoft ?? '', to: target.microsoft, isEnterpriseClient: 'false' });
  const reply = await requestJson(
    `${ENDPOINT}?${query}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(texts.map(escapeAroundMarkup)),
      credentials: 'omit',
    },
    t('微软翻译'),
    call.provider.timeoutSec,
    call.gate,
  );

  return readTranslations(call, reply, texts, t('微软翻译返回格式异常'));
}

export async function translateAzure(call: ProviderCall, { texts, target, source }: TranslateRequest): Promise<string[]> {
  if (!texts.length) return [];
  const { provider, apiKey } = call;
  if (!apiKey) throw new ProviderError(t('尚未填写 {name} 的 API Key', { name: provider.name }), false);
  const url = new URL(provider.baseUrl);
  const path = url.pathname.replace(/\/+$/, '');
  const customDomain = /\.cognitiveservices\.azure\./i.test(url.hostname);
  if (!path.endsWith('/translate')) url.pathname = (path || (customDomain ? '/translator/text/v3.0' : '')) + '/translate';
  url.searchParams.set('api-version', '3.0');
  url.searchParams.set('to', target.microsoft);
  if (source) url.searchParams.set('from', source.microsoft);
  url.searchParams.set('textType', 'html');
  const reply = await requestJson(url.href, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Ocp-Apim-Subscription-Key': apiKey,
      ...(provider.azureRegion && { 'Ocp-Apim-Subscription-Region': provider.azureRegion }),
      ...parseHeaders(provider.headers),
    },
    body: JSON.stringify(texts.map((text) => ({ Text: escapeAroundMarkup(text) }))),
    credentials: 'omit',
  }, provider.name, provider.timeoutSec, call.gate);
  return readTranslations(call, reply, texts, t('{name} 返回格式异常', { name: provider.name }));
}

function readTranslations(call: ProviderCall, reply: unknown, texts: string[], error: string): string[] {
  const translations: string[] = [];
  if (Array.isArray(reply) && reply.length === texts.length) {
    for (const item of reply as unknown[]) {
      const text = translatedText(item);
      if (text === undefined) break;
      translations.push(decodeEntities(text));
    }
  }
  if (translations.length !== texts.length) {
    call.report?.({ failed: 1 });
    throw new ProviderError(error, false);
  }
  call.report?.({ chars: charCount(texts) });
  return translations;
}
