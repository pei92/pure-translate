import '@/styles/ui.css';
import './style.css';
import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { browser } from 'wxt/browser';
import { t } from '@/lib/i18n';
import { LANGUAGES, languageForLocale } from '@/lib/languages';
import { scriptLanguage } from '@/lib/text-filter';
import type { TranslateResponse } from '@/lib/messages';
import { engineForScene } from '@/lib/rules';
import { EngineSelect, LanguageSelect } from '@/ui/components';
import { useSettings } from '@/ui/hooks';

function App() {
  const { settings } = useSettings();
  const [source, setSource] = useState('');
  const [sourceLang, setSourceLang] = useState('');
  const [detected, setDetected] = useState('');
  const [target, setTarget] = useState('');
  const [engine, setEngine] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const revision = useRef(0);
  useEffect(() => {
    if (sourceLang || !source.trim()) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const guess = await browser.i18n.detectLanguage(source).catch(() => undefined);
      const code = guess?.languages.find((item) => item.language !== 'und')?.language || scriptLanguage(source);
      if (active && code && LANGUAGES.some((lang) => lang.code.split('-')[0] === code.split('-')[0])) {
        setDetected(languageForLocale(code));
      }
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [source, sourceLang]);
  useEffect(() => { document.title = t('文本翻译'); }, [settings?.uiLanguage]);
  if (!settings) return null;
  const targetLang = target || settings.targetLang;
  const swapTarget = sourceLang || detected || (!source.trim() ? (targetLang === 'en' ? 'zh-CN' : 'en') : '');
  const selectedEngine = engine || engineForScene(settings, 'input');
  const reset = () => {
    revision.current++;
    setBusy(false);
    setResult('');
    setError('');
  };
  const translate = async () => {
    if (busy || !source.trim()) return;
    reset();
    const current = revision.current;
    setBusy(true);
    try {
      const reply: TranslateResponse = await browser.runtime.sendMessage({
        type: 'translate', scene: 'input', texts: [source.trim()], sourceLang, targetLang, engine: selectedEngine,
      });
      if (current !== revision.current) return;
      if (!reply.ok) throw new Error(reply.error);
      setResult(reply.translations[0] ?? '');
    } catch (reason) {
      if (current === revision.current) setError((reason as Error).message);
    } finally {
      if (current === revision.current) setBusy(false);
    }
  };
  return <main class="text-translator">
    <header class="row"><img src="/icon/48.png" width="32" height="32" alt="" /><h1>{t('文本翻译')}</h1></header>
    <div class="translation-panes">
      <section class="card stack">
        <div class="row">
          <LanguageSelect id="sourceLang" label={t('原文语言')} emptyLabel={detected ? t('自动检测语言') + ' · ' + LANGUAGES.find((lang) => lang.code === detected)?.label : t('自动检测语言')}
            value={sourceLang} onChange={(value) => { reset(); setDetected(''); setSourceLang(value); }} />
          <button type="button" class="btn swap" title={t('交换语言')} aria-label={t('交换语言')} disabled={!swapTarget}
            onClick={() => {
              reset();
              setTarget(swapTarget);
              setSourceLang(targetLang);
              setDetected('');
              if (result) { setSource(result); setResult(source); }
            }}>⇄</button>
        </div>
        <textarea id="source" dir="auto" class="input" aria-label={t('输入原文')} placeholder={t('输入原文')} value={source}
          onInput={(event) => { reset(); setDetected(''); setSource(event.currentTarget.value); }}
          onKeyDown={(event) => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') void translate(); }} />
      </section>
      <section class="card stack">
        <LanguageSelect label={t('目标语言')} value={targetLang} onChange={(value) => { reset(); setTarget(value); }} />
        <output dir="auto" aria-label={t('翻译结果')} aria-live="polite">{error || (busy ? t('翻译中…') : result || t('翻译结果'))}</output>
      </section>
    </div>
    <footer class="row">
      <EngineSelect settings={settings} label={t('翻译服务')} value={selectedEngine} onChange={(value) => { reset(); setEngine(value); }} />
      <button type="button" class="btn primary" disabled={busy || !source.trim()} onClick={() => void translate()}>{t('开始翻译')}</button>
    </footer>
  </main>;
}

render(<App />, document.getElementById('app')!);
