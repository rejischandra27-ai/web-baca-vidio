import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Mengonversi file PDF menjadi array Blob gambar JPEG per halaman di browser
 * agar buku baru langsung dapat dibaca per lembar dengan efek PageFlip.
 */
export async function renderPdfToPageImages(pdfFile, onProgress) {
  const arrayBuffer = await pdfFile.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;
  const pageBlobs = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const initialViewport = page.getViewport({ scale: 1 });
    const targetWidth = 1400;
    const scale = Math.min(2, Math.max(1, targetWidth / initialViewport.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: context, viewport }).promise;

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error(`Gagal memproses halaman ${pageNum} dari PDF.`));
        },
        'image/jpeg',
        0.86
      );
    });

    pageBlobs.push({
      pageNumber: pageNum,
      blob,
      fileName: `page_${pageNum}.jpg`,
    });

    if (typeof onProgress === 'function') {
      onProgress({ current: pageNum, total: totalPages });
    }
  }

  return pageBlobs;
}
