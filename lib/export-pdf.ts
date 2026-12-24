/**
 * Client-side PDF export for the Prakriti report.
 *
 * The report is captured block-by-block in a clean "export" presentation
 * (expanded accordions, no action buttons), then paginated onto A4 pages with
 * jsPDF. Both libraries are loaded on demand so they add nothing to the
 * initial page bundle. This is the downloadable fallback for mobile browsers
 * where window.print() is unreliable or unavailable.
 */

export interface ReportPdfOptions {
  /** The report root element. */
  root: HTMLElement;
  /** CSS-module class that switches the report into its clean export layout. */
  exportClass: string;
  /** Optional CSS-module class for elements that must not be captured (e.g. toast). */
  excludeClass?: string;
  /** Download filename, including the .pdf extension. */
  filename: string;
  /** PDF document metadata. */
  title: string;
  subject: string;
  creator?: string;
}

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const MARGIN_MM = 11;
const BLOCK_GAP_MM = 4;
const CONTENT_WIDTH_MM = PAGE_WIDTH_MM - MARGIN_MM * 2;
const CONTENT_HEIGHT_MM = PAGE_HEIGHT_MM - MARGIN_MM * 2;
const MAX_CANVAS_AREA = 12_000_000; // keeps memory safe on mobile Safari

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function sliceToJpeg(canvas: HTMLCanvasElement, offsetY: number, height: number, quality = 0.92): string {
  if (offsetY === 0 && height === canvas.height) {
    return canvas.toDataURL("image/jpeg", quality);
  }

  const slice = document.createElement("canvas");
  slice.width = canvas.width;
  slice.height = height;
  const ctx = slice.getContext("2d");
  if (!ctx) throw new Error("Could not allocate a canvas for the PDF page.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, slice.width, slice.height);
  ctx.drawImage(canvas, 0, offsetY, canvas.width, height, 0, 0, canvas.width, height);

  const url = slice.toDataURL("image/jpeg", quality);
  slice.width = 0;
  slice.height = 0;
  return url;
}

export async function exportReportPdf({
  root,
  exportClass,
  excludeClass,
  filename,
  title,
  subject,
  creator = "Dr. Bishnu Acharya · Prakriti Pariksha",
}: ReportPdfOptions): Promise<void> {
  const [{ domToCanvas }, { jsPDF }] = await Promise.all([
    import("modern-screenshot"),
    import("jspdf"),
  ]);

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* proceed with whatever fonts are available */
    }
  }

  root.classList.add(exportClass);

  try {
    await waitForPaint();

    const blocks: HTMLElement[] = [];
    const pushBlock = (el: HTMLElement) => {
      if (excludeClass && el.classList.contains(excludeClass)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) blocks.push(el);
    };

    for (const child of Array.from(root.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.hasAttribute("data-pdf-unwrap")) {
        // Capture grouped cards individually so pagination breaks between
        // cards instead of slicing through the middle of a section.
        for (const grandchild of Array.from(child.children)) {
          if (grandchild instanceof HTMLElement) pushBlock(grandchild);
        }
      } else {
        pushBlock(child);
      }
    }

    if (blocks.length === 0) {
      throw new Error("No report content to export.");
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });
    pdf.setProperties({ title, subject, author: creator, creator });

    let usedMm = 0;

    const addPage = () => {
      pdf.addPage("a4", "portrait");
      usedMm = 0;
    };

    for (const block of blocks) {
      const rect = block.getBoundingClientRect();

      // Aim for crisp print resolution while keeping each captured canvas
      // within a safe pixel budget (especially on mobile Safari).
      const scaleForWidth = 1100 / rect.width;
      const scaleForArea = Math.sqrt(MAX_CANVAS_AREA / (rect.width * rect.height));
      const scale = Math.max(1, Math.min(3, Math.max(1.6, scaleForWidth), scaleForArea));

      const canvas = await domToCanvas(block, {
        scale,
        backgroundColor: "#ffffff",
        timeout: 30_000,
      });

      const mmPerPx = CONTENT_WIDTH_MM / canvas.width;
      const blockHeightMm = canvas.height * mmPerPx;

      if (blockHeightMm <= CONTENT_HEIGHT_MM) {
        // Keep blocks intact: start a fresh page rather than splitting a card.
        if (usedMm > 0 && usedMm + blockHeightMm > CONTENT_HEIGHT_MM) {
          addPage();
        }

        pdf.addImage(
          sliceToJpeg(canvas, 0, canvas.height),
          "JPEG",
          MARGIN_MM,
          MARGIN_MM + usedMm,
          CONTENT_WIDTH_MM,
          blockHeightMm,
          undefined,
          "FAST"
        );
        usedMm += blockHeightMm;
      } else {
        // Very long blocks (e.g. a long diet section) are sliced across pages.
        // Start them on a fresh page so the card is not broken mid-page.
        if (usedMm > 0) {
          addPage();
        }

        let offsetPx = 0;
        while (offsetPx < canvas.height) {
          const remainingMm = CONTENT_HEIGHT_MM - usedMm;
          if (remainingMm < 20) {
            addPage();
            continue;
          }

          const sliceHeightPx = Math.min(
            canvas.height - offsetPx,
            Math.floor(remainingMm / mmPerPx)
          );
          const sliceHeightMm = sliceHeightPx * mmPerPx;

          pdf.addImage(
            sliceToJpeg(canvas, offsetPx, sliceHeightPx),
            "JPEG",
            MARGIN_MM,
            MARGIN_MM + usedMm,
            CONTENT_WIDTH_MM,
            sliceHeightMm,
            undefined,
            "FAST"
          );

          offsetPx += sliceHeightPx;
          usedMm += sliceHeightMm;

          if (offsetPx < canvas.height) {
            addPage();
          }
        }
      }

      // Release the large backing store before capturing the next block.
      canvas.width = 0;
      canvas.height = 0;

      if (usedMm < CONTENT_HEIGHT_MM) {
        usedMm = Math.min(CONTENT_HEIGHT_MM, usedMm + BLOCK_GAP_MM);
      }
    }

    await pdf.save(filename, { returnPromise: true });
  } finally {
    root.classList.remove(exportClass);
  }
}
