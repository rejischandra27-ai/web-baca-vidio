import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Membangun URL direktori aset WASM PDF.js (untuk dekode gambar JBIG2/CCITT/ICC).
 */
export function getPdfJsWasmUrl() {
  const base = import.meta.env?.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}pdfjs-wasm/`;
}

/**
 * Opsi standar pembukaan dokumen PDF agar seluruh gambar & profil warna ter-render utuh.
 */
export function buildPdfDocumentOptions(data) {
  return {
    data,
    wasmUrl: getPdfJsWasmUrl(),
  };
}

async function renderPdfPageToBlob(page, targetWidth = 1400, quality = 0.86, minScale = 1) {
  const initialViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(2, Math.max(minScale, targetWidth / initialViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: context, viewport }).promise;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error(`Gagal memproses halaman ${page.pageNumber} dari PDF.`));
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Mengambil halaman pertama PDF sebagai preview gambar sampul (Object URL).
 */
export async function renderPdfCoverPreview(pdfFile) {
  const arrayBuffer = await pdfFile.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument(buildPdfDocumentOptions(arrayBuffer));
  const pdfDoc = await loadingTask.promise;
  try {
    const firstPage = await pdfDoc.getPage(1);
    const blob = await renderPdfPageToBlob(firstPage, 640, 0.82, 0.5);
    return URL.createObjectURL(blob);
  } finally {
    await pdfDoc.destroy?.();
  }
}

/**
 * Mengonversi file PDF menjadi array Blob gambar JPEG per halaman di browser
 * agar buku baru langsung dapat dibaca per lembar dengan efek PageFlip.
 */
export async function renderPdfToPageImages(pdfFile, onProgress) {
  const arrayBuffer = await pdfFile.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument(buildPdfDocumentOptions(arrayBuffer));
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;
  const pageBlobs = [];

  try {
    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const blob = await renderPdfPageToBlob(page, 1400, 0.86, 1);

      pageBlobs.push({
        pageNumber: pageNum,
        blob,
        fileName: `page_${pageNum}.jpg`,
      });

      if (typeof onProgress === 'function') {
        onProgress({ current: pageNum, total: totalPages });
      }
    }
  } finally {
    await pdfDoc.destroy?.();
  }

  return pageBlobs;
}
