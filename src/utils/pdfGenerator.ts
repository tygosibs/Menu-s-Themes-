import { Category, MenuItem, RestaurantProfile } from '../types/menu';

/**
 * Generates a real, standards-compliant PDF 1.4 Data URI directly in the browser
 * from the active menu dataset so the Al-Gadaana PDF theme displays a genuine
 * embedded PDF inline out-of-the-box without requiring any external server.
 */
function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function generateMenuPdfDataUri(
  restaurant: RestaurantProfile,
  categories: Category[],
  items: MenuItem[]
): string {
  const lines: Array<{ text: string; size: number; bold?: boolean; gap: number }> = [];

  lines.push({ text: restaurant.nameEn || 'Soufra QR Menu', size: 20, bold: true, gap: 26 });
  lines.push({
    text: `${restaurant.taglineEn || 'Official Menu'}  |  Tel: ${restaurant.phone}`,
    size: 10,
    gap: 18,
  });
  lines.push({ text: restaurant.addressEn || 'Cairo, Egypt', size: 9, gap: 22 });

  for (const cat of categories) {
    const catItems = items.filter((item) => item.categoryId === cat.id && item.isAvailable);
    if (catItems.length === 0) continue;

    lines.push({ text: `--- ${cat.nameEn.toUpperCase()} ---`, size: 13, bold: true, gap: 20 });

    for (const item of catItems) {
      const priceText = `${item.price} ${restaurant.currencyEn}`;
      const titleLine = `${item.nameEn} ............................ ${priceText}`;
      lines.push({ text: titleLine, size: 10, bold: true, gap: 14 });
      if (item.descriptionEn) {
        const trimmed =
          item.descriptionEn.length > 78
            ? `${item.descriptionEn.slice(0, 75)}...`
            : item.descriptionEn;
        lines.push({ text: `   ${trimmed}`, size: 8, gap: 13 });
      }
    }
    lines.push({ text: ' ', size: 8, gap: 8 });
  }

  // Paginate lines cleanly across A4 pages (595 x 842 pt)
  const pagesStreams: string[] = [];
  let currentCommands: string[] = [];
  let y = 790;

  for (const line of lines) {
    if (y < 64) {
      pagesStreams.push(currentCommands.join('\n'));
      currentCommands = [];
      y = 790;
    }
    const fontKey = line.bold ? '/F2' : '/F1';
    currentCommands.push(
      `BT ${fontKey} ${line.size} Tf 48 ${y} Td (${escapePdfText(line.text)}) Tj ET`
    );
    y -= line.gap;
  }
  if (currentCommands.length > 0) {
    pagesStreams.push(currentCommands.join('\n'));
  }
  if (pagesStreams.length === 0) {
    pagesStreams.push('BT /F2 16 Tf 48 760 Td (Soufra QR Menu) Tj ET');
  }

  // Build PDF objects
  const objects: string[] = [];
  const pageObjectIds: number[] = [];

  // 1: Catalog, 2: Pages, 3: Font Regular, 4: Font Bold
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(''); // placeholder for Pages object 2
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
  );

  let nextId = 5;
  for (const stream of pagesStreams) {
    const pageId = nextId++;
    const contentId = nextId++;
    pageObjectIds.push(pageId);

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  }

  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds
    .map((id) => `${id} 0 R`)
    .join(' ')}] /Count ${pageObjectIds.length} >>\nendobj\n`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new TextEncoder().encode(pdf);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:application/pdf;base64,${btoa(binary)}`;
}
