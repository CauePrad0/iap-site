import type { Lang } from '@iap/shared';
import type { Translator } from '../../domain/services';

/** Códigos do DeepL: origem sem variante; destino com variante (português do Brasil, inglês dos EUA) */
const SOURCE: Record<Lang, string> = { pt: 'PT', es: 'ES', en: 'EN' };
const TARGET: Record<Lang, string> = { pt: 'PT-BR', es: 'ES', en: 'EN-US' };

/**
 * Tradução com a API do DeepL (https://www.deepl.com/pro-api).
 * Chaves do plano gratuito terminam em ":fx" e usam outro endereço.
 */
export class DeepLTranslator implements Translator {
  private readonly url: string;

  constructor(
    private readonly apiKey: string,
    private readonly timeoutMs = 10_000,
  ) {
    const host = apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
    this.url = `https://${host}/v2/translate`;
  }

  async translate(texts: string[], from: Lang, to: Lang): Promise<string[]> {
    if (!texts.length || from === to) return texts;
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: texts, source_lang: SOURCE[from], target_lang: TARGET[to], preserve_formatting: true }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) throw new Error(`DeepL respondeu ${res.status}`);
    const body = (await res.json()) as { translations?: { text: string }[] };
    const out = body.translations?.map((t) => t.text) ?? [];
    if (out.length !== texts.length) throw new Error('DeepL devolveu uma quantidade inesperada de textos');
    return out;
  }
}
