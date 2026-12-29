// ============================================================================
// Generador de PDF 100% offline (Carta 612x792 pt, multi-página, alta nitidez)
// Incluye: Datos de la Empresa, Resultado Res. 0312 (Semáforo y PHVA), TODOS
// los Estándares Mínimos habilitados (7, 21 o 60), Plan de Mejoramiento y Firmas.
// ============================================================================

(function () {
  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function strToBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      out[i] = str.charCodeAt(i) & 0xff;
    }
    return out;
  }

  function buildPdfBlobFromCanvases(canvases) {
    const pageW = 612;
    const pageH = 792;
    const chunks = [];
    let offset = 0;
    const offsets = [0];

    function pushBytes(u8) {
      chunks.push(u8);
      offset += u8.length;
    }

    function pushStr(str) {
      pushBytes(strToBytes(str));
    }

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    const pageIds = canvases.map((_, i) => 3 + i * 3);

    offsets.push(offset);
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets.push(offset);
    pushStr(
      `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${canvases.length} >>\nendobj\n`
    );

    canvases.forEach((canvas, idx) => {
      const pageId = 3 + idx * 3;
      const contentId = 4 + idx * 3;
      const imgId = 5 + idx * 3;

      const jpegUrl = canvas.toDataURL('image/jpeg', 0.88);
      const jpegBytes = dataUrlToUint8Array(jpegUrl);

      offsets.push(offset);
      pushStr(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
      );

      const streamCmd = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
      offsets.push(offset);
      pushStr(
        `${contentId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`
      );

      offsets.push(offset);
      pushStr(
        `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
      );
      pushBytes(jpegBytes);
      pushStr('\nendstream\nendobj\n');
    });

    const xrefOffset = offset;
    pushStr(`xref\n0 ${offsets.length}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i < offsets.length; i++) {
      pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    }

    pushStr(
      `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
    );

    return new Blob(chunks, { type: 'application/pdf' });
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function formatStatusLabel(st) {
    if (st === 'cumple') return 'CUMPLE';
    if (st === 'no_cumple') return 'NO CUMPLE';
    if (st === 'no_aplica') return 'N/A';
    return 'Pendiente';
  }

  class PdfDocRenderer {
    constructor() {
      this.W = 1224;
      this.H = 1584;
      this.M = 68;
      this.contentW = this.W - this.M * 2;
      this.pages = [];
      this.newPage();
    }

    newPage() {
      const c = document.createElement('canvas');
      c.width = this.W;
      c.height = this.H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, this.W, this.H);
      this.pages.push(c);
      this.ctx = ctx;
      this.y = 66;
    }

    ensureSpace(neededHeight) {
      if (this.y + neededHeight > this.H - 92) {
        this.newPage();
      }
    }

    wrapLines(text, maxWidth, font) {
      const ctx = this.ctx;
      ctx.font = font;
      const words = String(text || '').split(/\s+/);
      const lines = [];
      let line = '';
      for (const word of words) {
        if (!word) continue;
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines.length ? lines : [''];
    }

    drawHeader(company, today, profileCount) {
      const ctx = this.ctx;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(this.M, this.y, this.contentW, 92);

      ctx.fillStyle = '#ccfbf1';
      ctx.font = 'bold 16px Segoe UI, Arial, sans-serif';
      ctx.fillText('SISTEMA DE GESTIÓN DE SEGURIDAD Y SALUD EN EL TRABAJO (SG-SST)', this.M + 20, this.y + 30);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 23px Segoe UI, Arial, sans-serif';
      ctx.fillText('ACTA DE AUDITORÍA · ESTÁNDARES MÍNIMOS RES. 0312 DE 2019', this.M + 20, this.y + 66);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 15px Segoe UI, Arial, sans-serif';
      ctx.fillText(`Código: SST-0312  ·  ${today}`, this.M + this.contentW - 20, this.y + 30);
      ctx.textAlign = 'left';

      this.y += 106;

      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(this.M, this.y, this.contentW, 108);
      ctx.strokeRect(this.M, this.y, this.contentW, 108);

      const col2 = this.M + this.contentW / 2 + 10;
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 17px Segoe UI, Arial, sans-serif';
      ctx.fillText(`Empresa: ${company.name || '—'}`, this.M + 18, this.y + 30);
      ctx.fillText(`NIT: ${company.nit || '—'}`, col2, this.y + 30);

      ctx.font = '16.5px Segoe UI, Arial, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(`Actividad: ${company.sector || '—'}  ·  ${company.city || 'Colombia'}`, this.M + 18, this.y + 60);
      ctx.fillText(`Trabajadores: ${company.workers}  ·  Riesgo ARL: Clase ${company.risk} (${profileCount} Estándares)`, col2, this.y + 60);

      ctx.fillText(`Responsable SST: ${company.resp || '—'}`, this.M + 18, this.y + 90);
      ctx.fillText(`Representante Legal: ${company.rep || '—'}`, col2, this.y + 90);

      this.y += 126;
    }

    drawSectionTitle(text) {
      this.ensureSpace(58);
      const ctx = this.ctx;
      ctx.fillStyle = '#0f766e';
      ctx.font = 'bold 20px Segoe UI, Arial, sans-serif';
      ctx.fillText(text, this.M, this.y + 22);

      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.M, this.y + 32);
      ctx.lineTo(this.M + this.contentW, this.y + 32);
      ctx.stroke();

      this.y += 46;
    }

    drawHighlightBanner(title, subtitle, scoreText, palette) {
      this.ensureSpace(108);
      const ctx = this.ctx;
      ctx.fillStyle = palette.bg;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.fillRect(this.M, this.y, this.contentW, 92);
      ctx.strokeRect(this.M, this.y, this.contentW, 92);

      ctx.fillStyle = palette.text;
      ctx.font = 'bold 22px Segoe UI, Arial, sans-serif';
      ctx.fillText(title, this.M + 20, this.y + 36);

      ctx.font = '16px Segoe UI, Arial, sans-serif';
      const subLines = this.wrapLines(subtitle, this.contentW - 220, '16px Segoe UI, Arial, sans-serif');
      ctx.fillText(subLines[0] || '', this.M + 20, this.y + 66);

      ctx.textAlign = 'right';
      ctx.font = 'bold 40px Segoe UI, Arial, sans-serif';
      ctx.fillText(scoreText, this.M + this.contentW - 22, this.y + 60);
      ctx.textAlign = 'left';

      this.y += 108;
    }

    drawTable(headers, rows, colRatios, options = {}) {
      const colWidths = colRatios.map((r) => Math.floor(this.contentW * r));
      const padX = 8;
      const padY = 8;
      const headH = 34;
      const fontHead = options.compact ? 'bold 14px Segoe UI, Arial, sans-serif' : 'bold 15px Segoe UI, Arial, sans-serif';
      const fontCell = options.compact ? '13.5px Segoe UI, Arial, sans-serif' : '15px Segoe UI, Arial, sans-serif';
      const lineH = options.compact ? 18 : 21;
      const statusColIndex = options.statusColIndex ?? -1;

      const drawHeaderRow = () => {
        const ctx = this.ctx;
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.fillRect(this.M, this.y, this.contentW, headH);
        ctx.strokeRect(this.M, this.y, this.contentW, headH);

        let x = this.M;
        ctx.fillStyle = '#0f172a';
        ctx.font = fontHead;
        headers.forEach((h, i) => {
          ctx.fillText(h, x + padX, this.y + 22);
          if (i > 0) {
            ctx.beginPath();
            ctx.moveTo(x, this.y);
            ctx.lineTo(x, this.y + headH);
            ctx.stroke();
          }
          x += colWidths[i];
        });
        this.y += headH;
      };

      this.ensureSpace(headH + 40);
      drawHeaderRow();

      for (const row of rows) {
        const cellLines = row.map((val, i) => this.wrapLines(val, colWidths[i] - padX * 2, fontCell));
        const maxLines = Math.max(...cellLines.map((l) => l.length), 1);
        const rowH = maxLines * lineH + padY * 2;

        if (this.y + rowH > this.H - 90) {
          this.newPage();
          drawHeaderRow();
        }

        const ctx = this.ctx;
        const stText = statusColIndex >= 0 ? String(row[statusColIndex] || '') : '';
        ctx.fillStyle =
          stText === 'NO CUMPLE'
            ? '#fff5f5'
            : stText === 'CUMPLE'
            ? '#f0fdf4'
            : '#ffffff';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.fillRect(this.M, this.y, this.contentW, rowH);
        ctx.strokeRect(this.M, this.y, this.contentW, rowH);

        let x = this.M;
        cellLines.forEach((lines, i) => {
          const isStatus = i === statusColIndex;
          ctx.font = isStatus ? `bold ${fontCell}` : fontCell;
          ctx.fillStyle = isStatus
            ? stText === 'CUMPLE'
              ? '#15803d'
              : stText === 'NO CUMPLE'
              ? '#b91c1c'
              : '#475569'
            : '#1e293b';

          lines.forEach((line, li) => {
            ctx.fillText(line, x + padX, this.y + padY + 14 + li * lineH);
          });
          if (i > 0) {
            ctx.beginPath();
            ctx.moveTo(x, this.y);
            ctx.lineTo(x, this.y + rowH);
            ctx.stroke();
          }
          x += colWidths[i];
        });

        this.y += rowH;
      }
      this.y += 16;
    }

    async drawSignatures(company, signatures, docStamped) {
      this.ensureSpace(245);
      this.drawSectionTitle('4. Firmas de Aprobación y Constancia');

      const respImg = docStamped.responsable && signatures.responsable ? await loadImage(signatures.responsable) : null;
      const repImg = docStamped.representante && signatures.representante ? await loadImage(signatures.representante) : null;

      const boxW = (this.contentW - 36) / 2;
      const boxH = 186;
      const slots = [
        {
          x: this.M,
          img: respImg,
          name: company.resp || 'Responsable SG-SST',
          role: `Responsable SG-SST / Auditor · ${company.license || 'Res. 0312'}`
        },
        {
          x: this.M + boxW + 36,
          img: repImg,
          name: company.rep || 'Representante Legal',
          role: `Representante Legal / Empleador · ${company.name || ''}`
        }
      ];

      const ctx = this.ctx;
      for (const s of slots) {
        ctx.fillStyle = '#fcfdfd';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.4;
        ctx.fillRect(s.x, this.y, boxW, boxH);
        ctx.strokeRect(s.x, this.y, boxW, boxH);

        if (s.img) {
          const maxW = boxW - 44;
          const maxH = 92;
          const ratio = Math.min(maxW / s.img.width, maxH / s.img.height, 1.5);
          const drawW = s.img.width * ratio;
          const drawH = s.img.height * ratio;
          const dx = s.x + (boxW - drawW) / 2;
          const dy = this.y + 14 + (maxH - drawH) / 2;
          ctx.drawImage(s.img, dx, dy, drawW, drawH);
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.font = 'italic 15px Segoe UI, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('(Espacio para firma)', s.x + boxW / 2, this.y + 68);
          ctx.textAlign = 'left';
        }

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x + 26, this.y + 118);
        ctx.lineTo(s.x + boxW - 26, this.y + 118);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 17.5px Segoe UI, Arial, sans-serif';
        ctx.fillText(s.name, s.x + boxW / 2, this.y + 144);

        ctx.fillStyle = '#475569';
        ctx.font = '14px Segoe UI, Arial, sans-serif';
        const roleLines = this.wrapLines(s.role, boxW - 28, '14px Segoe UI, Arial, sans-serif');
        ctx.fillText(roleLines[0] || '', s.x + boxW / 2, this.y + 168);
        ctx.textAlign = 'left';
      }

      this.y += boxH + 14;
    }

    finalizeFooters(companyName) {
      const total = this.pages.length;
      this.pages.forEach((canvas, idx) => {
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.M, this.H - 60);
        ctx.lineTo(this.W - this.M, this.H - 60);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '13.5px Segoe UI, Arial, sans-serif';
        ctx.fillText(
          `Auditoría SG-SST · Resolución 0312 de 2019 · ${companyName || ''}`,
          this.M,
          this.H - 36
        );
        ctx.textAlign = 'right';
        ctx.fillText(`Página ${idx + 1} de ${total}`, this.W - this.M, this.H - 36);
        ctx.textAlign = 'left';
      });
    }
  }

  async function generateAndDownloadPdf({ state, metrics }) {
    const c = state.company;
    const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    const renderer = new PdfDocRenderer();

    renderer.drawHeader(c, today, state.auditProfile);

    const palette =
      metrics.score > 85
        ? { bg: '#f0fdf4', border: '#86efac', text: '#166534' }
        : metrics.score >= 60
        ? { bg: '#fffbeb', border: '#fcd34d', text: '#92400e' }
        : { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b' };

    renderer.drawHighlightBanner(
      `Resultado Res. 0312: ${metrics.level} (${state.auditProfile} Estándares Mínimos)`,
      `${metrics.cumpleCount} cumplen · ${metrics.noCumpleCount} no cumplen · ${metrics.noAplicaCount} N/A (de ${metrics.list.length} habilitados)`,
      `${metrics.score.toFixed(1)}%`,
      palette
    );

    renderer.drawSectionTitle('1. Desempeño por Fase del Ciclo PHVA');
    const phvaRows = ['Planear', 'Hacer', 'Verificar', 'Actuar'].map((cy) => {
      const info = metrics.byCycle[cy];
      const pct = info.max > 0 ? ((info.earned / info.max) * 100).toFixed(1) : '0.0';
      return [cy, String(info.done), String(info.total), `${pct}%`];
    });
    renderer.drawTable(
      ['Fase PHVA', 'Cumplen / N.A.', 'Total Aplicables', '% Cumplimiento'],
      phvaRows,
      [0.34, 0.22, 0.22, 0.22]
    );

    renderer.drawSectionTitle(`2. Detalle Completo de Estándares Mínimos Evaluados (${metrics.list.length} estándares)`);
    const allStdRows = metrics.list.map((s) => {
      const ans = state.auditAnswers[s.id] || {};
      const detail = [ans.evidence ? `Evidencia: ${ans.evidence}` : '', ans.finding ? `Hallazgo: ${ans.finding}` : '']
        .filter(Boolean)
        .join(' | ');
      return [
        s.id,
        s.cycle,
        s.title,
        `${s.weight}%`,
        formatStatusLabel(ans.status),
        detail || 'Sin observación registrada'
      ];
    });
    renderer.drawTable(
      ['Ítem', 'Ciclo', 'Estándar Mínimo (Res. 0312)', 'Peso', 'Estado', 'Evidencia / Hallazgo'],
      allStdRows,
      [0.08, 0.11, 0.34, 0.07, 0.12, 0.28],
      { compact: true, statusColIndex: 4 }
    );

    renderer.drawSectionTitle('3. Plan de Mejoramiento (Hallazgos en "No cumple")');
    const ncRows = metrics.nonConformities.length
      ? metrics.nonConformities.map(({ standard, answer }) => [
          `${standard.id} (${standard.cycle})`,
          standard.title,
          answer.finding || 'Definir acción correctiva',
          answer.owner || c.resp || 'Resp. SST',
          answer.dueDate || 'Por definir'
        ])
      : [['—', 'Sin hallazgos en estado "No cumple"', 'Mantener evidencias vigentes', '—', '—']];
    renderer.drawTable(
      ['Ítem', 'Estándar', 'Hallazgo / Acción Correctiva', 'Responsable', 'Cierre'],
      ncRows,
      [0.14, 0.26, 0.30, 0.17, 0.13]
    );

    await renderer.drawSignatures(c, state.signatures, state.docStamped);
    renderer.finalizeFooters(c.name);

    const blob = buildPdfBlobFromCanvases(renderer.pages);
    const safeCompany = (c.name || 'empresa').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 32);
    const filename = `Auditoria-Res0312-${safeCompany}.pdf`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    return { filename, pages: renderer.pages.length, bytes: blob.size };
  }

  window.SGSST_PDF = { generateAndDownloadPdf };
})();
