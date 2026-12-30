import type { CompareResult } from './compare';

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN = 40;

/** Escape text for PDF literal string (...) using printable WinAnsi/ASCII characters. */
function pdfText(input: string, maxChars = 96): string {
  const ascii = input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\x7e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const clipped = ascii.length > maxChars ? `${ascii.slice(0, maxChars - 3)}...` : ascii;
  return clipped.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function rgb(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`;
}

/** Generate a valid single-page A4 PDF 1.4 hardening report strictly client-side (zero external deps). */
export function generateOnePagePdfBytes(result: CompareResult): Uint8Array {
  const cmds: string[] = [];
  const today = new Date().toISOString().slice(0, 10);

  const drawRect = (x: number, y: number, w: number, h: number, fillRgb: [number, number, number]) => {
    cmds.push(`q ${rgb(...fillRgb)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f Q`);
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, strokeRgb: [number, number, number], lw = 0.75) => {
    cmds.push(`q ${rgb(...strokeRgb)} RG ${lw} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`);
  };

  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    colorRgb: [number, number, number] = [15, 23, 42],
    maxChars = 96,
  ) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb(...colorRgb)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfText(text, maxChars)}) Tj ET`,
    );
  };

  // 1. Header Banner (top of A4)
  const headerH = 82;
  drawRect(0, PAGE_H - headerH, PAGE_W, headerH, [0, 120, 212]);
  drawText('PolicyForge - Windows Hardening Report', MARGIN, PAGE_H - 34, 19, 'F2', [255, 255, 255], 60);
  drawText(
    `Endpoint: ${result.machineName}  |  Source: ${result.sourceName}  |  Date: ${today}`,
    MARGIN,
    PAGE_H - 58,
    9.5,
    'F1',
    [224, 242, 254],
    95,
  );

  // 2. Executive Summary Box
  let y = PAGE_H - headerH - 22;
  const boxH = 86;
  drawRect(MARGIN, y - boxH, PAGE_W - MARGIN * 2, boxH, [244, 246, 249]);
  drawLine(MARGIN, y, PAGE_W - MARGIN, y, [203, 213, 225]);
  drawLine(MARGIN, y - boxH, PAGE_W - MARGIN, y - boxH, [203, 213, 225]);

  drawText(`${result.score}%`, MARGIN + 16, y - 42, 30, 'F2', [0, 120, 212], 10);
  drawText('BASELINE SCORE', MARGIN + 16, y - 58, 8, 'F2', [100, 116, 139], 20);

  const metricsX = MARGIN + 130;
  drawText('Summary Breakdown', metricsX, y - 22, 11, 'F2', [15, 23, 42], 40);
  drawText(
    `Total: ${result.totalChecks}  |  Compliant: ${result.compliantCount}  |  Non-compliant: ${result.nonCompliantCount}  |  Missing: ${result.missingCount}`,
    metricsX,
    y - 40,
    9.5,
    'F1',
    [51, 65, 85],
    96,
  );

  // Progress bar
  const barX = metricsX;
  const barY = y - 62;
  const barW = PAGE_W - MARGIN - barX - 16;
  const barH = 10;
  drawRect(barX, barY, barW, barH, [226, 232, 240]);
  if (result.totalChecks > 0) {
    const okW = (barW * result.compliantCount) / result.totalChecks;
    const badW = (barW * result.nonCompliantCount) / result.totalChecks;
    if (okW > 0) drawRect(barX, barY, okW, barH, [16, 185, 129]);
    if (badW > 0) drawRect(barX + okW, barY, badW, barH, [220, 38, 38]);
  }
  drawText('Green: Compliant  |  Red: Non-Compliant  |  Gray: Missing/Not Configured', barX, barY - 12, 7.5, 'F1', [100, 116, 139], 96);

  // 3. Top 10 Gaps by Risk
  y = y - boxH - 26;
  const topGaps = result.findings.slice(0, 10);
  drawText(
    `Top ${topGaps.length} Priority Gaps by Risk (${result.findings.length} total findings)`,
    MARGIN,
    y,
    12.5,
    'F2',
    [15, 23, 42],
    80,
  );
  y -= 14;

  // Table header
  const tblW = PAGE_W - MARGIN * 2;
  drawRect(MARGIN, y - 18, tblW, 18, [15, 23, 42]);
  drawText('Risk', MARGIN + 6, y - 12, 8.5, 'F2', [255, 255, 255], 12);
  drawText('Policy ID', MARGIN + 52, y - 12, 8.5, 'F2', [255, 255, 255], 20);
  drawText('Policy & Setting', MARGIN + 150, y - 12, 8.5, 'F2', [255, 255, 255], 45);
  drawText('Status', MARGIN + 362, y - 12, 8.5, 'F2', [255, 255, 255], 16);
  drawText('Expected / Actual', MARGIN + 424, y - 12, 8.5, 'F2', [255, 255, 255], 24);
  y -= 18;

  const rowH = 30;
  if (topGaps.length === 0) {
    drawRect(MARGIN, y - 28, tblW, 28, [240, 253, 244]);
    drawText('No compliance gaps detected in the checked settings.', MARGIN + 10, y - 18, 9.5, 'F2', [5, 150, 105], 80);
    y -= 28;
  } else {
    topGaps.forEach((f, idx) => {
      if (idx % 2 === 1) drawRect(MARGIN, y - rowH, tblW, rowH, [248, 250, 252]);
      drawLine(MARGIN, y - rowH, PAGE_W - MARGIN, y - rowH, [226, 232, 240], 0.5);

      const riskColor: [number, number, number] =
        f.check.risk === 'Critical'
          ? [220, 38, 38]
          : f.check.risk === 'High'
            ? [217, 119, 6]
            : f.check.risk === 'Medium'
              ? [161, 98, 7]
              : [22, 163, 74];

      drawText(f.check.risk, MARGIN + 6, y - 12, 8.5, 'F2', riskColor, 10);
      drawText(f.check.policyId, MARGIN + 52, y - 12, 8.2, 'F2', [0, 90, 158], 18);
      drawText(f.check.policyName, MARGIN + 150, y - 12, 8.5, 'F2', [15, 23, 42], 39);
      drawText(f.check.valueName, MARGIN + 150, y - 23, 7.5, 'F1', [100, 116, 139], 42);
      drawText(
        f.status === 'NonCompliant' ? 'Different' : 'Missing',
        MARGIN + 362,
        y - 12,
        8.5,
        'F1',
        f.status === 'NonCompliant' ? [220, 38, 38] : [100, 116, 139],
        12,
      );
      drawText(
        `Exp: ${f.check.expected}`,
        MARGIN + 424,
        y - 12,
        7.5,
        'F1',
        [15, 23, 42],
        20,
      );
      drawText(
        `Act: ${f.actual ?? 'Not set'}`,
        MARGIN + 424,
        y - 23,
        7.5,
        'F1',
        [100, 116, 139],
        20,
      );
      y -= rowH;
    });
  }

  // 4. Recommended Actions (always placed cleanly above footer)
  const actionsTop = Math.min(y - 22, 200);
  drawText('Recommended Next Steps', MARGIN, actionsTop, 11.5, 'F2', [15, 23, 42], 50);

  const critCount = result.findings.filter((f) => f.check.risk === 'Critical').length;
  const highCount = result.findings.filter((f) => f.check.risk === 'High').length;
  const actions = [
    `1. Prioritize remediation for ${critCount} Critical and ${highCount} High gaps listed above first.`,
    '2. Export a .ps1, .reg, LGPO.txt, or Intune CSV baseline at https://ossama-hashim.cv/tools/policyforge and pilot in a test OU.',
    '3. Re-run PolicyForge-Audit.ps1 (https://ossama-hashim.cv/tools/policyforge/tool/) after rollout to verify score improvement.',
  ];
  actions.forEach((line, i) => {
    drawText(line, MARGIN, actionsTop - 18 - i * 16, 8.8, 'F1', [51, 65, 85], 125);
  });

  // 5. Footer (owner contact + disclaimer)
  const footerY = 54;
  drawLine(MARGIN, footerY + 18, PAGE_W - MARGIN, footerY + 18, [203, 213, 225]);
  drawText(
    'Prepared with PolicyForge (https://ossama-hashim.cv/tools/policyforge)  |  Remote Windows hardening & GPO consulting:',
    MARGIN,
    footerY + 5,
    8,
    'F2',
    [15, 23, 42],
    120,
  );
  drawText(
    'Ossama Hashim  |  Email: ossam.hashim@gmail.com  |  Portfolio: https://ossama-hashim.web.app',
    MARGIN,
    footerY - 8,
    8,
    'F1',
    [0, 90, 158],
    120,
  );
  drawText(
    'Generated locally in your browser (nothing uploaded). Test in a pilot ring before production. Not affiliated with Microsoft.',
    MARGIN,
    footerY - 21,
    7.5,
    'F1',
    [100, 116, 139],
    140,
  );

  // Assemble minimal valid PDF 1.4 document (1 page, Helvetica + Helvetica-Bold)
  const stream = cmds.join('\n') + '\n';
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`,
  ];

  const chunks: string[] = ['%PDF-1.4\n'];
  const offsets: number[] = [0];
  let byteOffset = chunks[0].length;

  for (const obj of objects) {
    offsets.push(byteOffset);
    chunks.push(obj);
    byteOffset += obj.length;
  }

  const xrefOffset = byteOffset;
  chunks.push(`xref\n0 ${objects.length + 1}\n`);
  chunks.push('0000000000 65535 f \n');
  for (let i = 1; i <= objects.length; i++) {
    chunks.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  chunks.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  return new TextEncoder().encode(chunks.join(''));
}

export function downloadOnePagePdf(result: CompareResult): void {
  const bytes = generateOnePagePdfBytes(result);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = result.machineName.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 40) || 'endpoint';
  a.href = url;
  a.download = `PolicyForge-Report-${safeName}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
