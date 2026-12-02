/**
 * ============================================================================
 * Store Reaktif, RBAC Matrix, Cari Kilat Indexer & Agregasi Radar Tenggat
 * ============================================================================
 */
(function () {
  const Store = {
    state: {
      user: null,
      config: {},
      users: [],
      suratMasuk: [],
      suratKeluar: [],
      paket: [],
      checklist: [],
      kontrak: [],
      arsip: [],
      lokasi: [],
      riwayat: [],
      peminjaman: [],
      opname: [],
      pemusnahan: [],
      legalitas: [],
      tenggatTunda: [],
      de: { templates: [], pejabat: [], dokumen: [], persetujuan: [] },
      struk: { templates: [], printer: {} },
      rahasiaStatus: {},
      logAktivitas: [],
      loading: false,
      lastSyncAt: null,
      route: 'dashboard',
      subTab: '',
      selectedId: ''
    },

    listeners: [],
    subscribe(fn) {
      this.listeners.push(fn);
    },
    notify() {
      this.listeners.forEach(fn => {
        try { fn(this.state); } catch (e) { console.error(e); }
      });
    },

    applyBootData(data) {
      if (!data) return;
      Object.assign(this.state, {
        user: data.user || this.state.user,
        config: data.config || {},
        users: data.users || [],
        suratMasuk: data.suratMasuk || [],
        suratKeluar: data.suratKeluar || [],
        paket: data.paket || [],
        checklist: data.checklist || [],
        kontrak: data.kontrak || [],
        arsip: data.arsip || [],
        lokasi: data.lokasi || [],
        riwayat: data.riwayat || [],
        peminjaman: data.peminjaman || [],
        opname: data.opname || [],
        pemusnahan: data.pemusnahan || [],
        legalitas: data.legalitas || [],
        tenggatTunda: data.tenggatTunda || [],
        de: data.de || { templates: [], pejabat: [], dokumen: [], persetujuan: [] },
        struk: data.struk || { templates: [], printer: {} },
        rahasiaStatus: data.rahasiaStatus || {},
        logAktivitas: data.logAktivitas || [],
        lastSyncAt: Date.now()
      });
      if (window.StrukPrinter && this.state.struk) {
        window.StrukPrinter.pasang({
          templates: this.state.struk.templates || [],
          server: this.state.struk.printer || {},
          logoUrl: this.state.config.LOGO_URL || '',
          appUrl: window.location.origin + window.location.pathname
        });
      }
      this.notify();
    },

    can(menu) {
      const role = (this.state.user && this.state.user.role) || 'Staf';
      const matrix = {
        dashboard: ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'surat-masuk': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'surat-keluar': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'paket-pengadaan': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'arsip-fisik': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'legalitas': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'cari-kilat': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'radar-tenggat': ['Super Admin', 'Admin', 'Staf', 'Keuangan', 'Pimpinan'],
        'laporan': ['Super Admin', 'Admin', 'Keuangan', 'Pimpinan'], // Staf tidak tampil
        'pengaturan': ['Super Admin'] // Hanya Super Admin
      };
      return (matrix[menu] || []).includes(role);
    },

    canWrite(area) {
      const role = (this.state.user && this.state.user.role) || 'Staf';
      if (role === 'Pimpinan') {
        return area === 'pemusnahan.approve' || area === 'de.pin';
      }
      const rules = {
        'suratMasuk.catat': ['Super Admin', 'Admin', 'Staf'],
        'suratMasuk.disposisi': ['Super Admin', 'Admin'],
        'suratKeluar.pesan': ['Super Admin', 'Admin', 'Staf'],
        'suratKeluar.batal': ['Super Admin', 'Admin'],
        'paket.kelola': ['Super Admin', 'Admin'],
        'paket.checklist': ['Super Admin', 'Admin', 'Staf', 'Keuangan'],
        'kontrak.kelola': ['Super Admin', 'Admin', 'Keuangan'],
        'arsip.kelola': ['Super Admin', 'Admin'],
        'arsip.serahkan': ['Super Admin', 'Admin', 'Staf', 'Keuangan'],
        'arsip.pinjam': ['Super Admin', 'Admin', 'Staf', 'Keuangan'],
        'legalitas.kelola': ['Super Admin', 'Admin'],
        'tenggat.tunda': ['Super Admin', 'Admin'],
        'pengaturan.kelola': ['Super Admin']
      };
      return (rules[area] || ['Super Admin', 'Admin']).includes(role);
    },

    // Agregasi Radar Tenggat gabungan (Surat Masuk, Paket, Kontrak Jaminan, Peminjaman, Legalitas)
    getRadarTenggat() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const items = [];
      const pushItem = (id, nama, sub, sumber, route, tglStr, pic, statusOverride) => {
        if (!tglStr) return;
        const d = new Date(tglStr);
        if (isNaN(d.getTime())) return;
        d.setHours(0, 0, 0, 0);
        const sisaHari = Math.round((d - today) / 86400000);
        let status = statusOverride || (sisaHari < 0 ? 'Terlambat' : sisaHari <= 7 ? 'Segera' : 'Aman');
        const ditunda = this.state.tenggatTunda.find(t => t.sumberId === id);
        if (ditunda) status = 'Ditunda';
        items.push({ id, nama, sub, sumber, route, tgl: tglStr, sisaHari, pic: pic || '-', status });
      };

      this.state.suratMasuk.forEach(s => {
        if (s.tenggat && s.status !== 'SELESAI' && s.status !== 'DIARSIPKAN') {
          pushItem(s.id, s.perihal, s.labelTenggat || s.asal, s.paketKode || s.noAgenda, 'surat-masuk', s.tenggat, s.pic || s.oleh);
        }
      });
      this.state.paket.forEach(p => {
        if (p.tenggat && p.status === 'AKTIF') {
          pushItem(p.id, p.nama, 'Tahap: ' + p.tahap, p.kode, 'paket-pengadaan', p.tenggat, p.pic);
        }
      });
      this.state.kontrak.forEach(k => {
        if (k.jaminanBerakhir && k.status === 'AKTIF') {
          pushItem(k.id, 'Jaminan: ' + k.noKontrak, k.jaminanJenis || k.mitra, k.paketKode || 'Kontrak', 'paket-pengadaan', k.jaminanBerakhir, 'Keuangan');
        }
      });
      this.state.peminjaman.forEach(p => {
        if (p.status === 'DIPINJAM' && p.tenggatKembali) {
          pushItem(p.id, 'Pengembalian: ' + p.dokJudul, 'Dipinjam: ' + p.peminjam, 'Peminjaman', 'arsip-fisik', p.tenggatKembali, p.peminjam);
        }
      });
      this.state.legalitas.forEach(l => {
        if (l.tglBerakhir) {
          pushItem(l.id, l.nama, l.jenis + ' · ' + l.nomor, 'Legalitas', 'legalitas', l.tglBerakhir, 'Admin');
        }
      });

      return items.sort((a, b) => a.sisaHari - b.sisaHari);
    },

    getKPIs() {
      const totalArsip = this.state.arsip.length + this.state.suratMasuk.length + this.state.suratKeluar.length;
      const radar = this.getRadarTenggat();
      const tenggat7 = radar.filter(r => r.sisaHari <= 7).length;
      const terlambat = radar.filter(r => r.sisaHari < 0).length;

      const chks = this.state.checklist.filter(c => c.status !== 'TIDAK_BERLAKU');
      const doneChk = chks.filter(c => c.status === 'ADA_ASLI' || c.status === 'ADA_COPY').length;
      const kelengkapanPct = chks.length ? ((doneChk / chks.length) * 100).toFixed(1) : '100.0';

      const dipinjamAktif = this.state.peminjaman.filter(p => p.status === 'DIPINJAM');
      const todayStr = new Date().toISOString().slice(0, 10);
      const pinjamTelat = dipinjamAktif.filter(p => p.tenggatKembali && p.tenggatKembali < todayStr).length;
      const belumDisposisi = this.state.suratMasuk.filter(s => s.status === 'DICATAT').length;

      return { totalArsip, tenggat7, terlambat, kelengkapanPct, dipinjamCount: dipinjamAktif.length, pinjamTelat, belumDisposisi };
    },

    // Pencarian instan < 5 ms di memori untuk Cari Kilat (Ctrl+K)
    searchAll(query) {
      const q = String(query || '').toLowerCase().trim();
      const res = [];
      const match = (...fields) => !q || fields.some(f => String(f || '').toLowerCase().includes(q));

      this.state.suratMasuk.forEach(s => {
        if (match(s.noAgenda, s.noSuratAsli, s.asal, s.perihal, s.paketKode, s.kodeLokasi)) {
          res.push({ type: 'Surat Masuk', icon: 'move_to_inbox', id: s.id, title: s.perihal, code: s.noAgenda, sub: s.asal, posisi: s.posisi, lokasi: s.kodeLokasi, route: 'surat-masuk' });
        }
      });
      this.state.suratKeluar.forEach(s => {
        if (match(s.noSurat, s.tujuan, s.perihal, s.noResi, s.paketKode)) {
          res.push({ type: 'Surat Keluar', icon: 'outbox', id: s.id, title: s.perihal, code: s.noSurat, sub: s.tujuan, posisi: s.posisi, lokasi: s.noResi || '-', route: 'surat-keluar' });
        }
      });
      this.state.paket.forEach(p => {
        if (match(p.kode, p.nama, p.klien, p.pic)) {
          res.push({ type: 'Paket Pengadaan', icon: 'inventory_2', id: p.id, title: p.nama, code: p.kode, sub: p.klien, posisi: p.tahap, lokasi: p.pic, route: 'paket-pengadaan' });
        }
      });
      this.state.arsip.forEach(a => {
        if (match(a.kode, a.judul, a.nomor, a.kodeLokasi, a.pemegang, a.paketKode)) {
          res.push({ type: 'Arsip Fisik', icon: 'shelves', id: a.id, title: a.judul, code: a.kode, sub: a.pemegang, posisi: a.posisi, lokasi: a.kodeLokasi, route: 'arsip-fisik' });
        }
      });
      this.state.legalitas.forEach(l => {
        if (match(l.jenis, l.nomor, l.nama, l.penerbit)) {
          res.push({ type: 'Legalitas', icon: 'verified', id: l.id, title: l.nama, code: l.nomor, sub: l.penerbit, posisi: l.status, lokasi: l.tglBerakhir, route: 'legalitas' });
        }
      });
      return res;
    }
  };

  window.Store = Store;
})();
