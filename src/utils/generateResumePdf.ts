import type { PortfolioData } from '../data/defaultPortfolio';

function toPdfAscii(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022|\u25C9|\u2605/g, '*')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfString(text: string): string {
  return toPdfAscii(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toPdfAscii(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildResumePdfBytes(data: PortfolioData): Uint8Array {
  const PAGE_WIDTH = 612;
  const PAGE_HEIGHT = 792;
  const MARGIN_X = 48;
  const BOTTOM_MARGIN = 52;

  const pages: string[][] = [[]];
  let currentPage = pages[0];
  let y = PAGE_HEIGHT - 52;

  const ensureSpace = (needed: number) => {
    if (y - needed < BOTTOM_MARGIN) {
      currentPage = [];
      pages.push(currentPage);
      y = PAGE_HEIGHT - 52;
    }
  };

  const drawText = (
    text: string,
    x: number,
    font: 'F1' | 'F2',
    size: number,
    color: [number, number, number] = [0.05, 0.11, 0.16]
  ) => {
    const escaped = escapePdfString(text);
    if (!escaped) return;
    currentPage.push(
      `BT /${font} ${size} Tf ${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} rg 1 0 0 1 ${x} ${y.toFixed(1)} Tm (${escaped}) Tj ET`
    );
  };

  const drawRule = (color: [number, number, number] = [0, 0.22, 0.65], width = 1) => {
    currentPage.push(
      `${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} RG ${width} w ${MARGIN_X} ${y.toFixed(1)} m ${PAGE_WIDTH - MARGIN_X} ${y.toFixed(1)} l S`
    );
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(34);
    y -= 8;
    drawText(title.toUpperCase(), MARGIN_X, 'F2', 11, [0, 0.224, 0.651]);
    y -= 5;
    drawRule([0.835, 0.169, 0.118], 1.2);
    y -= 14;
  };

  // Header
  drawText(data.profile.name.toUpperCase(), MARGIN_X, 'F2', 20, [0, 0.224, 0.651]);
  y -= 18;

  const contactLine = [
    data.profile.phone,
    data.profile.email,
    data.profile.location,
    data.profile.linkedinLabel
  ]
    .filter(Boolean)
    .join('  |  ');
  for (const line of wrapText(contactLine, 92)) {
    drawText(line, MARGIN_X, 'F1', 9.5, [0.2, 0.25, 0.33]);
    y -= 13;
  }

  y -= 2;
  drawRule([0, 0.224, 0.651], 1.5);
  y -= 16;

  // Professional Summary
  addSectionHeader('Professional Summary');
  for (const line of wrapText(data.profile.summary, 90)) {
    ensureSpace(14);
    drawText(line, MARGIN_X, 'F1', 10);
    y -= 13.5;
  }

  // Experience
  if (data.experience.length > 0) {
    addSectionHeader('Experience');
    for (const exp of data.experience) {
      ensureSpace(36);
      drawText(`${exp.role}  |  ${exp.organization}`, MARGIN_X, 'F2', 10.5);
      y -= 13;
      drawText(`${exp.location}  |  ${exp.period}`, MARGIN_X, 'F1', 9, [0.35, 0.4, 0.48]);
      y -= 13;
      for (const h of exp.highlights) {
        const wrapped = wrapText(h, 86);
        wrapped.forEach((line, idx) => {
          ensureSpace(14);
          drawText(idx === 0 ? `- ${line}` : `  ${line}`, MARGIN_X + 6, 'F1', 9.5);
          y -= 13;
        });
      }
      y -= 5;
    }
  }

  // Projects
  if (data.projects.length > 0) {
    addSectionHeader('Projects');
    for (const proj of data.projects) {
      ensureSpace(34);
      drawText(`${proj.title} (${proj.date})`, MARGIN_X, 'F2', 10.5);
      y -= 13;
      for (const line of wrapText(proj.details || proj.summary, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X + 6, 'F1', 9.5);
        y -= 13;
      }
      if (proj.technologies.length > 0) {
        for (const line of wrapText(`Technologies: ${proj.technologies.join(', ')}`, 88)) {
          ensureSpace(13);
          drawText(line, MARGIN_X + 6, 'F1', 9, [0.25, 0.32, 0.4]);
          y -= 12.5;
        }
      }
      y -= 5;
    }
  }

  // Skills
  if (data.skills.length > 0) {
    addSectionHeader('Technical Skills');
    for (const group of data.skills) {
      for (const line of wrapText(`${group.category}: ${group.items.join(', ')}`, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X, 'F1', 9.5);
        y -= 13;
      }
    }
  }

  // Education
  if (data.education.length > 0) {
    addSectionHeader('Education');
    for (const edu of data.education) {
      ensureSpace(26);
      drawText(`${edu.degree}  (${edu.period})`, MARGIN_X, 'F2', 10);
      y -= 13;
      drawText(`${edu.institution}, ${edu.location}  |  ${edu.score}`, MARGIN_X, 'F1', 9.5);
      y -= 15;
    }
  }

  // Hackathons & Activities
  if (data.hackathons.length > 0 || data.events.length > 0) {
    addSectionHeader('Hackathons & Events');
    for (const h of data.hackathons) {
      for (const line of wrapText(`${h.title} (${h.year}) - ${h.description}`, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X, 'F1', 9.5);
        y -= 13;
      }
    }
    for (const ev of data.events) {
      for (const line of wrapText(`${ev.title} (${ev.date}) - ${ev.description}`, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X, 'F1', 9.5);
        y -= 13;
      }
    }
  }

  // Languages & Interests
  if (data.languages.length > 0 || data.hobbies.length > 0) {
    addSectionHeader('Additional Information');
    if (data.languages.length > 0) {
      for (const line of wrapText(`Languages: ${data.languages.join(', ')}`, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X, 'F1', 9.5);
        y -= 13;
      }
    }
    if (data.hobbies.length > 0) {
      for (const line of wrapText(`Interests: ${data.hobbies.join(', ')}`, 88)) {
        ensureSpace(14);
        drawText(line, MARGIN_X, 'F1', 9.5);
        y -= 13;
      }
    }
  }

  // Assemble PDF 1.4 document with exact byte offsets
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // object 0
  let totalBytes = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    totalBytes += bytes.length;
  };

  pushStr('%PDF-1.4\n');

  // Object numbering:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Helvetica)
  // 4: Font F2 (Helvetica-Bold)
  // 5.. : pairs of [PageObj, ContentObj]
  const pageCount = pages.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(5 + i * 2);
  }

  const startObj = (id: number, body: string) => {
    offsets[id] = totalBytes;
    pushStr(`${id} 0 obj\n${body}\nendobj\n`);
  };

  startObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  startObj(2, `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`);
  startObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  startObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  for (let i = 0; i < pageCount; i++) {
    const pageId = 5 + i * 2;
    const contentId = pageId + 1;
    const streamStr = pages[i].join('\n');
    const streamBytes = encoder.encode(streamStr);

    startObj(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );

    offsets[contentId] = totalBytes;
    pushStr(`${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
    chunks.push(streamBytes);
    totalBytes += streamBytes.length;
    pushStr('\nendstream\nendobj\n');
  }

  const xrefOffset = totalBytes;
  const maxObjId = 4 + pageCount * 2;
  pushStr(`xref\n0 ${maxObjId + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= maxObjId; id++) {
    const off = String(offsets[id] || 0).padStart(10, '0');
    pushStr(`${off} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${maxObjId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(totalBytes);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

export function downloadGeneratedResumePdf(data: PortfolioData): void {
  const bytes = buildResumePdfBytes(data);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeBase = (data.profile.name || 'Resume').replace(/[^a-zA-Z0-9_-]+/g, '_');
  a.href = url;
  a.download = data.profile.resumeFileName || `${safeBase}_Resume.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
