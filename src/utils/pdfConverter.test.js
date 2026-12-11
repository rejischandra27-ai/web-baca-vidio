import { describe, it, expect, vi } from 'vitest';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  getDocument: vi.fn(),
}));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: '/mock-worker.mjs',
}));

import { getPdfJsWasmUrl, buildPdfDocumentOptions } from './pdfConverter';

describe('pdfConverter', () => {
  it('menyertakan wasmUrl berakhiran /pdfjs-wasm/ agar gambar ber-masker CCITT/JBIG2 tetap ter-render', () => {
    const wasmUrl = getPdfJsWasmUrl();
    expect(wasmUrl.endsWith('/pdfjs-wasm/')).toBe(true);

    const buf = new ArrayBuffer(8);
    const options = buildPdfDocumentOptions(buf);
    expect(options.data).toBe(buf);
    expect(options.wasmUrl).toBe(wasmUrl);
  });
});
