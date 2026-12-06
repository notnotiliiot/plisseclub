import type { WishlistProduct } from './wishlist.ts';

type HttpResponse = {
  status: number;
  headers: Record<string, string | undefined>;
  body: string;
};

type HttpClient = {
  get(url: string, options: { timeoutMs: number; maxBytes: number; redirect: 'manual' }): Promise<HttpResponse>;
};

const MAX_RESPONSE_BYTES = 512 * 1024;
const REQUEST_TIMEOUT_MS = 5_000;

export type ProductPageProposal = WishlistProduct;

export function createProductPageReader(client: HttpClient = createFetchClient()) {
  return {
    async read(productUrl: string): Promise<ProductPageProposal> {
      let currentUrl = validatePublicUrl(productUrl);

      for (let redirectCount = 0; redirectCount <= 5; redirectCount += 1) {
        const response = await readResponse(client, currentUrl);
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.location;
          if (!location) {
            throw new Error('Productpagina bevat een omleiding zonder bestemming.');
          }
          currentUrl = validatePublicUrl(new URL(location, currentUrl).toString());
          continue;
        }
        if (response.status < 200 || response.status >= 300) {
          throw new Error(`Productpagina kon niet worden opgehaald (HTTP ${response.status}).`);
        }
        return parseProductPage(productUrl, currentUrl, response.body);
      }

      throw new Error('Productpagina bevat te veel omleidingen.');
    },
  };
}

async function readResponse(client: HttpClient, url: string): Promise<HttpResponse> {
  try {
    return await client.get(url, {
      timeoutMs: REQUEST_TIMEOUT_MS,
      maxBytes: MAX_RESPONSE_BYTES,
      redirect: 'manual',
    });
  } catch {
    throw new Error('Productpagina kon niet worden opgehaald; controleer de link of probeer het later opnieuw.');
  }
}

function parseProductPage(productUrl: string, pageUrl: string, body: string): ProductPageProposal {
  const title = readMetaContent(body, 'og:title');
  const image = readMetaContent(body, 'og:image');
  const proposal: ProductPageProposal = {
    productUrl,
    name: title ?? new URL(pageUrl).hostname,
  };
  if (image) proposal.suggestedImageRef = new URL(image, pageUrl).toString();
  return proposal;
}

function readMetaContent(body: string, property: string): string | undefined {
  const escapedProperty = property.replace(':', '\\:');
  const patterns = [
    new RegExp(`<meta\\s+[^>]*property=["']${escapedProperty}["'][^>]*content=["']([^"']+)["'][^>]*>`, 'i'),
    new RegExp(`<meta\\s+[^>]*content=["']([^"']+)["'][^>]*property=["']${escapedProperty}["'][^>]*>`, 'i'),
  ];
  return patterns.map((pattern) => pattern.exec(body)?.[1]?.trim()).find(Boolean);
}

function validatePublicUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Productlink is geen geldige URL.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Alleen publieke HTTP(S)-bestemmingen zijn toegestaan.');
  }
  const hostname = url.hostname.toLowerCase();
  if (isPrivateHostname(hostname)) {
    throw new Error('Alleen publieke HTTP(S)-bestemmingen zijn toegestaan.');
  }
  return url.toString();
}

function isPrivateHostname(hostname: string): boolean {
  if (hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === 'metadata.google.internal') {
    return true;
  }
  if (hostname.includes(':')) {
    return hostname === '::1' || hostname.startsWith('fc') || hostname.startsWith('fd') || hostname.startsWith('fe80:');
  }
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const a = parts[0];
  const b = parts[1];
  if (a === undefined || b === undefined) return false;
  return a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function createFetchClient(): HttpClient {
  return {
    async get(url, options) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), options.timeoutMs);
      try {
        const response = await fetch(url, { redirect: options.redirect, signal: controller.signal });
        const contentLength = Number(response.headers.get('content-length') ?? 0);
        if (contentLength > options.maxBytes) throw new Error('Productpagina is te groot.');
        const reader = response.body?.getReader();
        if (!reader) return { status: response.status, headers: headersOf(response), body: await response.text() };
        const chunks: Uint8Array[] = [];
        let size = 0;
        const decoder = new TextDecoder();
        let body = '';
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          size += chunk.value.byteLength;
          if (size > options.maxBytes) throw new Error('Productpagina is te groot.');
          chunks.push(chunk.value);
        }
        for (const chunk of chunks) body += decoder.decode(chunk, { stream: true });
        body += decoder.decode();
        return { status: response.status, headers: headersOf(response), body };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

function headersOf(response: Response): Record<string, string | undefined> {
  return { location: response.headers.get('location') ?? undefined, 'content-type': response.headers.get('content-type') ?? undefined };
}
