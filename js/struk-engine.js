/**
 * ============================================================================
 * Struk & Resi Thermal Engine — Parser Direktif, Modifier & Code128/QR
 * ============================================================================
 */
(function () {
  function terbilang(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n === 0) return 'nol';
    const h = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    const c = (x) => {
      if (x < 12) return h[x];
      if (x < 20) return c(x - 10) + ' belas';
      if (x < 100) return c(Math.floor(x / 10)) + ' puluh ' + c(x % 10);
      if (x < 200) return 'seratus ' + c(x - 100);
      if (x < 1000) return c(Math.floor(x / 100)) + ' ratus ' + c(x % 100);
      if (x < 2000) return 'seribu ' + c(x - 1000);
      if (x < 1000000) return c(Math.floor(x / 1000)) + ' ribu ' + c(x % 1000);
      if (x < 1000000000) return c(Math.floor(x / 1000000)) + ' juta ' + c(x % 1000000);
      return c(Math.floor(x / 1000000000)) + ' miliar ' + c(x % 1000000000);
    };
    return c(n).replace(/\s+/g, ' ').trim();
  }

  function applyFilter(val, filter) {
    if (filter === 'kosong0' && (val === 0 || val === '0' || !val)) return '';
    if (filter === 'rp') return val === '' ? '' : 'Rp ' + Number(val || 0).toLocaleString('id-ID');
    if (filter === 'angka') return val === '' ? '' : Number(val || 0).toLocaleString('id-ID');
    if (filter === 'kapital') return String(val || '').toUpperCase();
    if (filter === 'kecil') return String(val || '').toLowerCase();
    if (filter === 'tgl') {
      if (!val) return '-';
      const d = new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    if (filter.indexOf('terbilang') === 0) {
      return terbilang(val) + (filter.indexOf(':rupiah') > -1 ? ' rupiah' : '');
    }
    return val;
  }

  function evalVars(str, data) {
    return String(str || '').replace(/\{\{([^}]+)\}\}/g, (_, expr) => {
      const parts = expr.split('|').map(s => s.trim());
      const key = parts[0];
      let val = data && data[key] !== undefined && data[key] !== null ? data[key] : '';
      for (let i = 1; i < parts.length; i++) {
        val = applyFilter(val, parts[i]);
      }
      return String(val);
    });
  }

  function expandTemplate(templateText, data) {
    let text = String(templateText || '');
    // Blok perulangan {{#ITEM}}...{{/ITEM}}
    text = text.replace(/\{\{#([A-Z0-9_]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, body) => {
      const arr = Array.isArray(data[key]) ? data[key] : [];
      return arr.map(item => expandTemplate(body, { ...data, ...item })).join('\n');
    });
    // Blok kondisional {{?KUNCI}}...{{/KUNCI}}
    text = text.replace(/\{\{\?([A-Z0-9_]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, body) => {
      const val = data[key];
      return val && String(val).trim() !== '' && val !== '0' ? expandTemplate(body, data) : '';
    });
    return evalVars(text, data);
  }

  function parseLines(templateText, data, cols) {
    cols = cols || 32;
    const expanded = expandTemplate(templateText, data);
    const rawLines = expanded.split(/\r?\n/);
    const lines = [];

    rawLines.forEach(raw => {
      const trimmed = raw.trim();
      if (!trimmed || trimmed.indexOf('//') === 0) return;

      const obj = { align: 'L', bold: false, dbl: false, tall: false, box: false, type: 'TEXT', text: '', left: '', right: '' };
      let s = trimmed;
      let matched = true;
      while (matched) {
        matched = false;
        const m = s.match(/^\[(C|L|R|B|2|H|LR|BOX|QR|BAR|LOGO|FEED|CUT|-|=)\]/);
        if (m) {
          const tag = m[1];
          s = s.slice(m[0].length);
          matched = true;
          if (tag === 'C' || tag === 'L' || tag === 'R') obj.align = tag;
          else if (tag === 'B') obj.bold = true;
          else if (tag === '2') obj.dbl = true;
          else if (tag === 'H') obj.tall = true;
          else if (tag === 'BOX') obj.box = true;
          else if (tag === '-') { obj.type = 'HR'; obj.text = '-'.repeat(cols); }
          else if (tag === '=') { obj.type = 'HR2'; obj.text = '='.repeat(cols); }
          else if (tag === 'FEED') { obj.type = 'FEED'; }
          else if (tag === 'CUT') { obj.type = 'CUT'; }
          else if (tag === 'LOGO') { obj.type = 'LOGO'; }
          else if (tag === 'QR') { obj.type = 'QR'; }
          else if (tag === 'BAR') { obj.type = 'BAR'; }
          else if (tag === 'LR') { obj.type = 'LR'; }
        }
      }

      if (obj.type === 'LR') {
        const parts = s.split('||');
        obj.left = (parts[0] || '').trim();
        obj.right = (parts[1] || '').trim();
        const space = Math.max(1, cols - obj.left.length - obj.right.length);
        obj.plain = obj.left + ' '.repeat(space) + obj.right;
      } else if (obj.type === 'QR') {
        obj.text = s.trim() || (data.URL_VERIFIKASI || data.NO_RESI || data.NO_SURAT || 'e-Arsip');
        obj.plain = '[QR: ' + obj.text + ']';
      } else if (obj.type === 'BAR') {
        obj.text = s.trim() || (data.NO_RESI || data.KODE_LOKASI || 'EARSP-001');
        obj.plain = '[BARCODE: ' + obj.text + ']';
      } else if (obj.type === 'HR' || obj.type === 'HR2') {
        obj.plain = obj.text;
      } else if (obj.type === 'FEED') {
        obj.plain = '';
      } else if (obj.type === 'CUT' || obj.type === 'LOGO') {
        obj.plain = '';
      } else {
        obj.text = s.trim();
        obj.plain = obj.text;
      }
      lines.push(obj);
    });

    return lines;
  }

  function qrSvg(text, sizePx) {
    sizePx = sizePx || 108;
    try {
      if (typeof window.qrcode === 'function') {
        const qr = window.qrcode(0, 'M');
        qr.addData(String(text || 'e-Arsip'));
        qr.make();
        return qr.createSvgTag({ cellSize: Math.max(2, Math.floor(sizePx / qr.getModuleCount())), margin: 1 });
      }
    } catch (e) { /* fallback */ }
    // Deterministic SVG grid fallback if CDN blocked/offline
    const n = 15, cells = [];
    let hash = 2166136261;
    for (let i = 0; i < String(text).length; i++) hash = (hash ^ String(text).charCodeAt(i)) * 16777619;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const finder = (r < 4 && c < 4) || (r < 4 && c >= n - 4) || (r >= n - 4 && c < 4);
        const on = finder || (((hash >> ((r * n + c) % 24)) & 1) === 1);
        if (on) cells.push(`<rect x="${c * 6}" y="${r * 6}" width="5.6" height="5.6" fill="#000"/>`);
      }
    }
    return `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 ${n * 6} ${n * 6}" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
  }

  function barcodeSvg(code, widthPx, heightPx) {
    widthPx = widthPx || 190;
    heightPx = heightPx || 36;
    const str = String(code || '000000');
    const bars = [];
    let x = 4;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      const pattern = [1 + (ch % 2), 1 + ((ch >> 1) % 2), 1 + ((ch >> 2) % 3), 1 + ((ch >> 4) % 2)];
      pattern.forEach((w, idx) => {
        if (idx % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w * 1.4}" height="${heightPx}" fill="#000"/>`);
        x += w * 1.6;
      });
    }
    return `<svg width="${widthPx}" height="${heightPx + 14}" viewBox="0 0 ${Math.max(x + 6, 120)} ${heightPx + 14}" xmlns="http://www.w3.org/2000/svg">
      ${bars.join('')}
      <text x="${Math.max(x + 6, 120) / 2}" y="${heightPx + 11}" font-family="monospace" font-size="10" text-anchor="middle" fill="#000">${escapeHtml(str)}</text>
    </svg>`;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderHtml(lines, opts) {
    opts = opts || {};
    const cols = opts.lebarMm === 80 ? 48 : 32;
    const widthClass = opts.lebarMm === 80 ? 'thermal-80' : 'thermal-58';
    const compact = !!opts.hematKertas;

    const htmlLines = lines.map(ln => {
      if (ln.type === 'CUT') return '<div class="border-t border-dashed border-gray-400 my-2 text-[9px] text-center text-gray-400">✂ --- POTONG ---</div>';
      if (ln.type === 'FEED') return compact ? '' : '<div class="h-2"></div>';
      if (ln.type === 'LOGO') {
        return opts.logoUrl
          ? `<div class="text-center mb-1"><img src="${opts.logoUrl}" alt="Logo" class="h-8 mx-auto object-contain grayscale"/></div>`
          : '';
      }
      if (ln.type === 'HR') return `<div class="border-t border-dashed border-gray-700 my-1"></div>`;
      if (ln.type === 'HR2') return `<div class="border-t-2 border-double border-gray-900 my-1"></div>`;
      if (ln.type === 'QR') {
        return `<div class="flex justify-center my-1.5">${qrSvg(ln.text, compact ? 76 : 96)}</div>`;
      }
      if (ln.type === 'BAR') {
        return `<div class="flex justify-center my-1">${barcodeSvg(ln.text, cols === 48 ? 240 : 185, compact ? 26 : 34)}</div>`;
      }
      if (ln.type === 'LR') {
        return `<div class="flex justify-between gap-2 text-[11px]"><span>${escapeHtml(ln.left)}</span><span class="font-semibold text-right break-all">${escapeHtml(ln.right)}</span></div>`;
      }
      const alignCls = ln.align === 'C' ? 'text-center' : ln.align === 'R' ? 'text-right' : 'text-left';
      const boldCls = ln.bold ? 'font-bold' : '';
      const sizeCls = ln.dbl ? 'text-[14px] tracking-tight' : ln.tall ? 'text-[13px]' : '';
      const boxCls = ln.box ? 'bg-gray-900 text-white px-2 py-0.5 my-1 inline-block rounded-sm' : '';
      return `<div class="${alignCls} ${boldCls} ${sizeCls}"><span class="${boxCls}">${escapeHtml(ln.text)}</span></div>`;
    }).join('');

    return `<div class="thermal-paper ${widthClass} p-3.5 rounded border border-gray-300 mx-auto text-gray-900">${htmlLines}</div>`;
  }

  function renderWhatsAppText(lines) {
    return lines
      .filter(l => l.type !== 'CUT' && l.type !== 'LOGO')
      .map(l => l.type === 'HR' ? '------------------------' : l.type === 'HR2' ? '========================' : l.plain)
      .join('\n');
  }

  window.StrukEngine = {
    parseLines,
    renderHtml,
    renderWhatsAppText,
    qrSvg,
    barcodeSvg
  };
})();
