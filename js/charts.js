/**
 * ============================================================================
 * Charts SVG Ringan — Glowing Cybernetic Archive Glass Visuals
 * ============================================================================
 */
window.Charts = {
  renderLineChart(periodDays) {
    periodDays = Number(periodDays || 7);
    const series = {
      7: {
        labels: ['25 Nov', '26 Nov', '27 Nov', '28 Nov', '29 Nov', '30 Nov', '1 Des'],
        sm: [42, 68, 60, 58, 82, 92, 85],
        sk: [24, 42, 48, 36, 54, 62, 58],
        ar: [18, 28, 32, 26, 42, 48, 46]
      },
      30: {
        labels: ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5', 'Mgg 6', 'Kini'],
        sm: [55, 62, 74, 69, 88, 79, 94],
        sk: [38, 45, 52, 49, 64, 58, 71],
        ar: [29, 36, 44, 41, 56, 51, 63]
      },
      90: {
        labels: ['Sep M1', 'Sep M3', 'Okt M1', 'Okt M3', 'Nov M1', 'Nov M3', 'Des'],
        sm: [48, 59, 65, 72, 78, 86, 95],
        sk: [32, 40, 44, 51, 57, 65, 74],
        ar: [24, 31, 37, 43, 49, 58, 68]
      }
    }[periodDays] || { labels: [], sm: [], sk: [], ar: [] };

    const W = 700, H = 240, x0 = 56, x1 = 668, yTop = 26, yBot = 206;
    const toXY = (arr) => arr.map((v, i) => {
      const x = x0 + (i * (x1 - x0)) / (arr.length - 1);
      const y = yBot - (v / 100) * (yBot - yTop);
      return { x, y, v, label: series.labels[i] };
    });

    const smoothPath = (pts) => {
      if (!pts.length) return '';
      let d = `M ${pts[0].x},${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx},${p0.y} ${cx},${p1.y} ${p1.x},${p1.y}`;
      }
      return d;
    };

    const pSm = toXY(series.sm);
    const pSk = toXY(series.sk);
    const pAr = toXY(series.ar);
    const dSm = smoothPath(pSm);
    const dSk = smoothPath(pSk);
    const dAr = smoothPath(pAr);
    const areaSm = `${dSm} L ${pSm[pSm.length - 1].x},${yBot} L ${pSm[0].x},${yBot} Z`;
    const areaSk = `${dSk} L ${pSk[pSk.length - 1].x},${yBot} L ${pSk[0].x},${yBot} Z`;
    const peak = pSm.reduce((a, b) => (b.v > a.v ? b : a), pSm[0]);

    return `
      <svg class="w-full h-64 overflow-visible select-none" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <filter id="neonGlowLine" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="areaCyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#19D3FF" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="#19D3FF" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="areaViolet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g stroke="rgba(25,211,255,0.12)" stroke-dasharray="3 3">
          <line x1="44" y1="26" x2="675" y2="26"/>
          <line x1="44" y1="71" x2="675" y2="71"/>
          <line x1="44" y1="116" x2="675" y2="116"/>
          <line x1="44" y1="161" x2="675" y2="161"/>
          <line x1="44" y1="206" x2="675" y2="206" stroke="rgba(25,211,255,0.28)" stroke-dasharray="0"/>
        </g>
        <g fill="currentColor" class="text-text-secondary" font-family="Inter" font-size="11" text-anchor="end">
          <text x="36" y="30">100</text>
          <text x="36" y="75">75</text>
          <text x="36" y="120">50</text>
          <text x="36" y="165">25</text>
          <text x="36" y="210">0</text>
        </g>
        <path d="${areaSm}" fill="url(#areaCyan)"/>
        <path d="${areaSk}" fill="url(#areaViolet)"/>
        <path d="${dSm}" fill="none" stroke="#19D3FF" stroke-width="3" stroke-linecap="round" filter="url(#neonGlowLine)"/>
        <path d="${dSk}" fill="none" stroke="#8B5CF6" stroke-width="2.5" stroke-linecap="round" filter="url(#neonGlowLine)"/>
        <path d="${dAr}" fill="none" stroke="#22C55E" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round"/>
        ${pSm.map((pt, i) => `
          <g class="cursor-pointer group" data-chart-tip="${pt.label} · Masuk: ${pt.v}, Keluar: ${pSk[i].v}, Arsip: ${pAr[i].v}">
            <circle cx="${pt.x}" cy="${pt.y}" r="4.5" fill="#19D3FF" stroke="#001232" stroke-width="2"/>
            <circle cx="${pSk[i].x}" cy="${pSk[i].y}" r="3.5" fill="#8B5CF6" stroke="#001232" stroke-width="1.5"/>
            <circle cx="${pAr[i].x}" cy="${pAr[i].y}" r="3.5" fill="#22C55E" stroke="#001232" stroke-width="1.5"/>
          </g>
        `).join('')}
        <g transform="translate(${Math.min(Math.max(peak.x - 52, 60), 560)}, ${Math.max(peak.y - 48, 2)})">
          <rect width="108" height="38" rx="8" fill="#0A1433" fill-opacity="0.92" stroke="#19D3FF" stroke-width="1.2"/>
          <text x="54" y="15" text-anchor="middle" fill="#8FA3D1" font-family="Inter" font-size="10">${peak.label} · Puncak</text>
          <text x="54" y="30" text-anchor="middle" fill="#19D3FF" font-family="Space Grotesk" font-size="12" font-weight="700">${peak.v} Berkas</text>
        </g>
        <g fill="currentColor" class="text-text-secondary" font-family="Inter" font-size="11" text-anchor="middle">
          ${pSm.map(pt => `<text x="${pt.x}" y="228">${pt.label}</text>`).join('')}
        </g>
      </svg>
    `;
  },

  renderDonut(arsipList) {
    const counts = {
      ARSIP: 0,
      PEMEGANG: 0,
      DALAM_PENGIRIMAN: 0,
      DI_KLIEN: 0,
      DIPINJAM: 0
    };
    (arsipList || []).forEach(a => {
      if (counts[a.posisi] !== undefined) counts[a.posisi]++;
      else counts.ARSIP++;
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    const segments = [
      { key: 'ARSIP', label: 'Arsip Vault', count: counts.ARSIP, color: '#3B82F6' },
      { key: 'PEMEGANG', label: 'Pemegang (Staf)', count: counts.PEMEGANG, color: '#19D3FF' },
      { key: 'DALAM_PENGIRIMAN', label: 'Dalam Pengiriman', count: counts.DALAM_PENGIRIMAN, color: '#F59E0B' },
      { key: 'DI_KLIEN', label: 'Di Klien / Pokja', count: counts.DI_KLIEN, color: '#8B5CF6' },
      { key: 'DIPINJAM', label: 'Dipinjam', count: counts.DIPINJAM, color: '#F472B6' }
    ];

    const R = 56, C = 2 * Math.PI * R;
    let offset = 0;
    const circles = segments.map(seg => {
      const len = (seg.count / total) * C;
      const dash = `${len} ${C - len}`;
      const el = `<circle cx="72" cy="72" r="${R}" fill="none" stroke="${seg.color}" stroke-width="18" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)" />`;
      offset += len;
      return el;
    }).join('');

    return {
      svg: `
        <div class="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg class="w-full h-full" viewBox="0 0 144 144">
            <circle cx="72" cy="72" r="${R}" fill="none" stroke="rgba(143,163,209,0.12)" stroke-width="18"/>
            ${circles}
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="font-display text-2xl font-bold text-text-primary tnum">${(arsipList || []).length}</span>
            <span class="text-[10px] font-semibold tracking-wider uppercase text-text-secondary">DOKUMEN</span>
          </div>
        </div>
      `,
      legend: segments.map(s => {
        const pct = Math.round((s.count / total) * 100);
        return `
          <div class="flex items-center justify-between text-xs gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${s.color}; box-shadow:0 0 8px ${s.color}"></span>
              <span class="text-text-secondary truncate">${s.label}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0 tnum">
              <span class="font-bold text-text-primary">${pct}%</span>
              <span class="text-text-dim">(${s.count})</span>
            </div>
          </div>
        `;
      }).join('')
    };
  }
};
