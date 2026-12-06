const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dur = m => m < 60 ? m + " menit" : Math.floor(m / 60) + " jam" + (m % 60 ? " " + (m % 60) + " menit" : "");
const rute = p => { let km = p.pulang[0], mn = p.pulang[1]; p.stops.forEach(s => { km += s[3]; mn += s[4]; }); return { km: Math.round(km), mn }; };
const opsiArmada = `<option value="auto">Otomatis (paling hemat)</option>` + ARMADA.map(a => `<option value="${a.id}">${a.nama} (${a.kapasitas} orang per unit)</option>`).join("");
const opsiJenis = JENIS.map(j => `<option value="${j.id}">${j.nama}</option>`).join("");
const opsiJemput = JEMPUT.map(m => `<option value="${m.id}">${m.nama}${m.tambah ? " (+" + rp(m.tambah) + ")" : ""}</option>`).join("");
const jenisDari = id => JENIS.find(x => x.id === id) || JENIS[0];

//Pesananya disimpan di Firestore

// Kode booking dan bukti pesanan (cetak / simpan PDF lewat dialog cetak browser)
const kodeDari = o => o.kode || "JB-" + (+o.id).toString(36).toUpperCase().slice(-6);

// Barcode Code 128 (set B) sebagai SVG, tanpa library
const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
function code128(txt) {
  const v = [104, ...[...txt].map(c => c.charCodeAt(0) - 32)];
  v.push(v.reduce((s, x, i) => s + x * (i || 1), 0) % 103, 106);
  return v.map(x => C128[x]).join("");
}
function barcodeSvg(txt) {
  const w = code128(txt); let x = 10, bars = "", bar = true;
  for (const d of w) { const n = +d; if (bar) bars += `<rect x="${x}" y="0" width="${n}" height="60"/>`; x += n; bar = !bar; }
  return `<svg class="bc" viewBox="0 0 ${x + 10} 60" preserveAspectRatio="none" role="img" aria-label="Barcode ${esc(txt)}" shape-rendering="crispEdges" fill="#000">${bars}</svg>`;
}
function cetak(o) {
  let c = $("#cetak");
  if (!c) { c = document.createElement("div"); c.id = "cetak"; document.body.appendChild(c); }
  const tgl = new Date(o.tanggal + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  c.innerHTML = `<div class="vch"><div class="vch-h"><b class="vl"><img src="assets/logo.svg" alt="" width="30" height="30">Jelajah<em>Bandung</em></b><span>Bukti pesanan</span></div>
    <div class="vch-kode">${barcodeSvg(kodeDari(o))}<b>${esc(kodeDari(o))}</b><small>Kode booking, tunjukkan atau scan saat penjemputan</small></div>
    <table>
      <tr><th>Paket</th><td>${esc(o.paket)} (${esc(o.jenis || "Private trip")})</td></tr>
      <tr><th>Tanggal berangkat</th><td>${esc(tgl)}</td></tr>
      <tr><th>Peserta</th><td>${+o.orang} orang</td></tr>
      <tr><th>Kendaraan</th><td>${esc(o.unit)}</td></tr>
      <tr><th>Titik jemput</th><td>${esc(o.jemput)}</td></tr>
      <tr><th>Pemesan</th><td>${esc(o.nama)} (${esc(o.hp)})</td></tr>
      <tr><th>Status</th><td>${esc(o.status)}</td></tr>
      <tr><th>Total biaya</th><td><b>${rp(+o.total)}</b></td></tr>
    </table>
    <p><small>Dokumen ini hasil simulasi untuk tugas kuliah.</small></p></div>`;
  window.print();
}

// Kombinasi kendaraan termurah untuk berapa orang gitu
function unitHemat(n) {
  const best = [{ c: 0, u: [] }];
  for (let k = 1; k <= n; k++) {
    let b = null;
    for (const a of ARMADA) {
      const prev = best[Math.max(0, k - a.kapasitas)], c = prev.c + a.tarif;
      if (!b || c < b.c) b = { c, u: [...prev.u, a] };
    }
    best[k] = b;
  }
  return best[n].u;
}

// Biaya = sewa kendaraannya kan x hari + tiket x orang + biaya jemput - potongan jenis perjalanan
function biaya(p, o, vid, jid, mid) {
  const J = jenisDari(jid), M = JEMPUT.find(x => x.id === mid) || JEMPUT[0];
  let sewa, teks;
  if (J.id === "open") {
    sewa = Math.round(ARMADA[0].tarif * p.hari / 10 / 1000) * 1000 * o;
    teks = `${o} kursi di minibus bersama`;
  } else {
    const v = ARMADA.find(a => a.id === vid);
    const list = v ? Array(Math.ceil(o / v.kapasitas)).fill(v) : unitHemat(o);
    sewa = list.reduce((s, a) => s + a.tarif, 0) * p.hari;
    teks = ARMADA.map(a => [a, list.filter(x => x === a).length]).filter(u => u[1]).map(u => `${u[1]} ${u[0].nama}`).join(" + ");
  }
  const tiket = p.tiket * o, pot = Math.round((sewa + tiket) * J.diskon);
  return { sewa, tiket, jemput: M.tambah, pot, total: sewa + tiket + M.tambah - pot, teks };
}

//(Tailwind)
const SHAPE = ["rounded-[999px_999px_2rem_2rem]", "rounded-[3.5rem_.75rem_3.5rem_.75rem]", "rounded-[.75rem_3.5rem_.75rem_3.5rem]"];
const STAGGER = "lg:[&>*:nth-child(3n+2)]:mt-14";
const thumb = (f, cls = "") => `<div class="relative overflow-hidden bg-gradient-to-br from-teh to-langit ${cls}"><img src="assets/img/${f}" alt="" class="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" onerror="this.remove()"></div>`;
const badges = p => p.kategori.map(k => `<span class="rounded-full bg-kabut px-3 py-1 text-xs font-semibold text-hutan">${KATEGORI[k]}</span>`).join("");
const kartu = (p, i = 0) => `<a href="detail.html?id=${p.id}" class="group block">${thumb(p.img, "aspect-[4/5] " + SHAPE[i % 3])}
  <div class="px-2 pt-5"><div class="flex flex-wrap gap-1.5">${badges(p)}</div><h3 class="mt-3 font-display text-2xl font-bold leading-tight">${p.nama}</h3>
  <p class="mt-1 text-sm" data-rating="${p.id}"></p><p class="mt-1 text-arang/70">${p.ringkas}</p><p class="mt-3 font-semibold text-hutan">Tiket ${rp(p.tiket)} per orang, ${p.hari} hari</p>
  <p class="text-sm text-arang/60">${p.wilayah}, sekitar ${rute(p).km} km pulang pergi</p></div></a>`;

function layout() {
  document.head.insertAdjacentHTML("beforeend", '<link rel="icon" type="image/svg+xml" href="assets/logo.svg">');
  const cur = document.body.dataset.page;
  const menu = [["index", "Beranda"], ["katalog", "Paket"], ["rekomendasi", "Rekomendasi"], ["armada", "Armada"], ["pesan", "Pesan"], ["pesanan", "Pesanan"]];
  const lk = ([f, t]) => `<a href="${f}.html" class="rounded-full px-4 py-2 text-sm font-semibold transition ${f === cur ? "bg-hutan text-krem" : "text-arang hover:bg-hutan/10"}">${t}</a>`;
  $("#nav").className = "fixed inset-x-0 top-3 z-50 px-3 sm:px-6";
  $("#nav").innerHTML = `<div class="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-krem/90 py-2 pl-4 pr-2 shadow-lg shadow-rimba/10 ring-1 ring-hutan/10 backdrop-blur-md">
    <a class="flex items-center gap-2 font-display text-lg font-extrabold text-hutan" href="index.html"><img src="assets/logo.svg" alt="" width="32" height="32">Jelajah<span class="text-senja">Bandung</span></a>
    <nav class="hidden items-center gap-1 lg:flex">${menu.map(lk).join("")}</nav>
    <div class="flex items-center gap-2"><div class="akun-slot flex items-center gap-2"></div>
    <button id="burger" aria-label="Buka menu" class="grid size-10 place-items-center rounded-full bg-hutan text-krem lg:hidden"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h14M3 10h14M3 14h14"/></svg></button></div></div>
    <nav id="mmenu" class="mx-auto mt-2 hidden max-w-6xl flex-col gap-1 rounded-3xl bg-krem p-3 shadow-lg lg:hidden">${menu.map(lk).join("")}</nav>`;
  $("#burger").onclick = () => { const m = $("#mmenu"); m.classList.toggle("hidden"); m.classList.toggle("flex"); };
  $("#foot").className = "bg-rimba text-krem";
  $("#foot").innerHTML = `<div class="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 sm:flex-row sm:items-end sm:justify-between"><div>
    <p class="font-display text-3xl font-extrabold">Jelajah<span class="text-senja">Bandung</span></p>
    <p class="mt-2 max-w-md text-sm text-krem/70">Dari hiruk-pikuk kota hingga kabut pegunungan, kami antar perjalanan berkesanmu di Bandung.</p></div>
    <div class="flex flex-col gap-4 sm:items-end"><nav class="flex flex-wrap gap-x-6 gap-y-2 text-sm">${menu.map(([f, t]) => `<a class="hover:text-senja" href="${f}.html">${t}</a>`).join("")}</nav>
    <a href="https://www.instagram.com/fdllaaintn" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-full bg-krem/10 px-4 py-2 text-sm font-semibold transition hover:bg-senja hover:text-white" aria-label="Instagram Owner Jelajah Bandung (@Fdllaaintn)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>@Fdllaaintn</a></div></div>`;
}

function index() {
  $("#populer").innerHTML = PAKET.slice(0, 3).map((p, i) => kartu(p, i)).join("");
  $("#wilayah").innerHTML = WILAYAH.map(x => `<a href="katalog.html?w=${encodeURIComponent(x)}" class="group flex items-center justify-between gap-4 border-b border-krem/20 py-5 transition-all hover:pl-4 lg:py-8">
    <span class="font-display text-3xl font-bold sm:text-5xl lg:text-6xl">${x}</span>
    <span class="shrink-0 rounded-full bg-krem/10 px-4 py-1.5 text-sm transition group-hover:bg-senja">${PAKET.filter(p => p.area.includes(x)).length} paket</span></a>`).join("");
  const j = $("#jenis"), pn = $("#jpanel");
  j.innerHTML = JENIS.map((x, i) => `<button type="button" role="tab" data-i="${i}">${x.nama}</button>`).join("");
  const show = i => {
    const x = JENIS[i];
    j.querySelectorAll("button").forEach((b, k) => {
      b.className = "rounded-full px-6 py-3 text-left text-lg font-semibold transition " + (k === i ? "bg-hutan text-krem" : "bg-white text-arang hover:bg-hutan/10");
      b.setAttribute("aria-selected", k === i);
    });
    pn.innerHTML = `<h3 class="font-display text-4xl font-extrabold lg:text-5xl">${x.nama}</h3><p class="mt-4 max-w-md text-lg text-krem/85">${x.ket}</p>
      <dl class="mt-8 grid grid-cols-2 gap-6"><div><dt class="text-sm text-krem/60">Jumlah peserta</dt><dd class="font-display text-2xl font-bold">${x.min} sampai ${x.max} orang</dd></div>
      <div><dt class="text-sm text-krem/60">Potongan harga</dt><dd class="font-display text-2xl font-bold">${x.diskon ? Math.round(x.diskon * 100) + "%" : "Tidak ada"}</dd></div></dl>
      <a class="btn mt-10" href="katalog.html">Lihat paket</a>`;
  };
  j.querySelectorAll("button").forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  isiRating();
}

function katalog() {
  const q = $("#q"), k = $("#kat"), w = $("#wil"), d = $("#dur"), s = $("#urut");
  k.innerHTML = `<option value="">Semua kategori</option>` + Object.entries(KATEGORI).map(([i, t]) => `<option value="${i}">${t}</option>`).join("");
  w.innerHTML = `<option value="">Semua wilayah</option>` + WILAYAH.map(x => `<option value="${x}">${x}</option>`).join("");
  q.value = qs.get("q") || ""; if (qs.get("w")) w.value = qs.get("w"); if (qs.get("k")) k.value = qs.get("k");
  const draw = () => {
    const kata = q.value.toLowerCase().trim();
    const r = PAKET.filter(p => (!kata || (p.nama + " " + p.wilayah + " " + p.stops.map(s => s[1]).join(" ")).toLowerCase().includes(kata))
      && (!k.value || p.kategori.includes(k.value)) && (!w.value || p.area.includes(w.value)) && (!d.value || p.hari == d.value));
    if (s.value) r.sort((a, b) => (a.tiket - b.tiket) * (s.value === "asc" ? 1 : -1));
    $("#hasil").innerHTML = r.length ? r.map((p, i) => kartu(p, i)).join("") : `<p class="col-span-full text-lg">Belum ada paket yang cocok. Coba ubah filter.</p>`;
    isiRating();
  };
  [q, k, w, d, s].forEach(e => e.oninput = draw);
  draw();
}

function detail() {
  const p = PAKET.find(x => x.id === qs.get("id")) || PAKET[0], r = rute(p);
  $("#detail").innerHTML = `<div class="grid gap-12 lg:grid-cols-12"><div class="lg:col-span-7">
    ${thumb(p.img, "aspect-[16/10] " + SHAPE[1])}
    <div class="mt-8 flex flex-wrap gap-1.5">${badges(p)}</div>
    <h1 class="mt-3 font-display text-5xl font-extrabold leading-none lg:text-6xl">${p.nama}</h1>
    <p class="mt-4 max-w-xl text-lg text-arang/75">${p.ringkas}</p>
    <div class="mt-8 rounded-[2rem] bg-kabut p-6"><p class="font-display text-lg font-bold text-hutan">Urutan rute</p><p class="mt-1">${p.stops.slice(1).map(s => s[1]).join(" lalu ")}</p>
    <p class="mt-3 text-sm text-arang/70">Total sekitar ${r.km} km dan ${dur(r.mn)} di jalan (pulang pergi). Jarak dan waktu hanya perkiraan tanpa macet, dari pusat kota Bandung. Cek ulang lewat peta sebelum berangkat.</p></div>
    <h2 class="mt-12 font-display text-3xl font-bold">Itinerary</h2>
    <ol class="ml-2 mt-6 border-l-2 border-teh pl-8">${p.stops.map(([j, t, k, km, mn]) => `<li class="relative pb-8 before:absolute before:-left-[2.55rem] before:top-1.5 before:size-4 before:rounded-full before:bg-senja before:ring-4 before:ring-krem">
      <b class="text-hutan">${j}</b> <span class="font-semibold">${t}</span><p class="text-arang/70">${k}</p>${km ? `<p class="text-sm text-hutan">${km} km, sekitar ${dur(mn)} dari titik sebelumnya</p>` : ""}</li>`).join("")}</ol></div>
    <aside class="lg:col-span-5"><div class="sticky top-28 rounded-[2rem] bg-white p-7 shadow-xl shadow-hutan/10"><h3 class="font-display text-2xl font-bold">Hitung biaya</h3>
    <label class="lbl" for="jns">Jenis perjalanan</label><select id="jns" class="fld">${opsiJenis}</select><small id="jket" class="mt-1 block text-arang/60"></small>
    <label class="lbl" for="veh">Kendaraan</label><select id="veh" class="fld">${opsiArmada}</select>
    <label class="lbl" for="org">Jumlah orang</label><input id="org" class="fld" type="number" min="1" max="100" value="${+qs.get("n") || 4}">
    <label class="lbl" for="mjp">Titik jemput</label><select id="mjp" class="fld">${opsiJemput}</select>
    <div id="total" class="mt-6 border-t border-dashed border-hutan/25 pt-5"></div><a id="pesan" class="btn mt-5 w-full text-center">Pesan paket ini</a></div></aside></div>
    <section id="ulasan" class="mt-20 border-t border-hutan/15 pt-12"></section>`;
  const jn = $("#jns"), v = $("#veh"), n = $("#org"), m = $("#mjp"), out = $("#total"), go = $("#pesan"), off = ["opacity-40", "pointer-events-none"];
  if (qs.get("j")) jn.value = qs.get("j");
  if (qs.get("m")) m.value = qs.get("m");
  const hitung = () => {
    const J = jenisDari(jn.value), o = +n.value;
    $("#jket").textContent = J.ket; v.disabled = J.id === "open";
    if (!(o >= J.min && o <= J.max)) { out.innerHTML = `<p class="text-[#b3261e]">${J.nama} untuk ${J.min} sampai ${J.max} orang.</p>`; go.classList.add(...off); return; }
    const b = biaya(p, o, v.value, J.id, m.value);
    out.innerHTML = `<p class="font-semibold">${b.teks}</p><p class="mt-1 text-sm text-arang/65">Sewa ${rp(b.sewa)}, tiket ${rp(b.tiket)}${b.jemput ? ", biaya jemput " + rp(b.jemput) : ""}${b.pot ? ", potongan " + rp(b.pot) : ""}</p>
      <p class="mt-3 font-display text-4xl font-extrabold text-hutan">${rp(b.total)}</p><p class="text-sm text-arang/65">sekitar ${rp(b.total / o)} per orang</p>`;
    go.classList.remove(...off);
    go.href = `pesan.html?id=${p.id}&j=${J.id}&v=${v.value}&n=${o}&m=${m.value}`;
  };
  [jn, v, n, m].forEach(e => e.oninput = hitung);
  hitung();
  ulasan(p);
}

function armada() {
  $("#daftar").innerHTML = ARMADA.map((a, i) => `<article class="grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}">
    ${thumb(a.img, "aspect-[16/10] " + SHAPE[(i + 1) % 3])}
    <div><h2 class="font-display text-4xl font-extrabold lg:text-5xl">${a.nama}</h2><p class="mt-3 text-lg text-arang/75">${a.ket}</p>
    <p class="mt-6 font-display text-3xl font-bold text-hutan">${rp(a.tarif)} <span class="font-sans text-base font-medium text-arang/60">per hari</span></p>
    <p class="mt-1 text-arang/70">Maksimal ${a.kapasitas} orang per unit</p></div></article>`).join("");
  $("#jemput").className = "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3";
  $("#jemput").innerHTML = JEMPUT.map((m, i) => `<article class="group overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-hutan/10">
    ${thumb(m.img, "aspect-[16/10]")}
    <div class="p-6">
      <h3 class="font-display text-xl font-bold text-arang">${m.nama}</h3>
      <p class="mt-1 text-sm font-semibold text-hutan">${m.tambah ? "+" + rp(m.tambah) + " per pesanan" : "Tanpa biaya tambahan"}</p>
    </div>
  </article>`).join("");
}

function rekomendasi() {
  const b = $("#budget"), n = $("#orang"), jn = $("#jenis"), out = $("#hasil");
  jn.innerHTML = opsiJenis;
  b.value = qs.get("b") || ""; n.value = qs.get("n") || ""; if (qs.get("j")) jn.value = qs.get("j");
  const draw = () => {
    const bud = +b.value, o = +n.value, J = jenisDari(jn.value);
    if (!(bud > 0 && o >= 1)) { out.innerHTML = `<p class="text-lg text-arang/70">Isi budget total dan jumlah orang, hasilnya muncul di sini.</p>`; return; }
    if (o < J.min || o > J.max) { out.innerHTML = `<p class="text-lg text-[#b3261e]">${J.nama} untuk ${J.min} sampai ${J.max} orang.</p>`; return; }
    const r = PAKET.map(p => ({ p, b: biaya(p, o, "auto", J.id, "stasiun") })).sort((x, y) => y.b.total - x.b.total);
    const ok = r.filter(x => x.b.total <= bud), dekat = r.filter(x => x.b.total > bud && x.b.total <= bud * 1.2).reverse();
    const kr = (x, tag, i) => `<a href="detail.html?id=${x.p.id}&n=${o}&j=${J.id}" class="group block">${thumb(x.p.img, "aspect-[4/5] " + SHAPE[i % 3])}<div class="px-2 pt-5">
      ${tag ? `<span class="rounded-full bg-senja px-3 py-1 text-xs font-bold text-white">${tag}</span>` : ""}<h3 class="mt-2 font-display text-2xl font-bold">${x.p.nama}</h3><p class="text-sm" data-rating="${x.p.id}"></p><p class="text-arang/70">${x.b.teks}</p>
      <p class="mt-2 font-display text-3xl font-extrabold text-hutan">${rp(x.b.total)}</p>
      <p class="text-sm text-arang/65">sekitar ${rp(x.b.total / o)} per orang, ${x.b.total <= bud ? "sisa budget " + rp(bud - x.b.total) : "kurang " + rp(x.b.total - bud)}</p></div></a>`;
    const gr = "mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 " + STAGGER;
    let h = "";
    if (ok.length) h += `<h2 class="font-display text-3xl font-bold">Masuk budget</h2><div class="${gr}">${ok.map((x, i) => kr(x, i === 0 ? "Paling lengkap" : "", i)).join("")}</div>`;
    else h += `<p class="text-lg text-[#b3261e]">Belum ada paket yang masuk budget ${rp(bud)} untuk ${o} orang (${J.nama}). Paket termurah butuh ${rp(r[r.length - 1].b.total)}.</p>`;
    if (dekat.length) h += `<h2 class="mt-16 font-display text-3xl font-bold">Sedikit di atas budget</h2><div class="${gr}">${dekat.map((x, i) => kr(x, "Hampir", i)).join("")}</div>`;
    out.innerHTML = h;
    isiRating();
  };
  [b, n, jn].forEach(e => e.oninput = draw);
  draw();
}

function pesan() {
  const f = $("#form"), box = $("#hasil");
  f.paket.innerHTML = PAKET.map(p => `<option value="${p.id}">${p.nama}</option>`).join("");
  f.jenis.innerHTML = opsiJenis; f.veh.innerHTML = opsiArmada; f.titik.innerHTML = opsiJemput;
  [["id", "paket"], ["j", "jenis"], ["v", "veh"], ["m", "titik"]].forEach(([k, nm]) => { if (qs.get(k)) f[nm].value = qs.get(k); });
  f.orang.value = qs.get("n") || "";
  f.tanggal.min = new Date().toISOString().slice(0, 10);
  const ubah = () => {
    const J = jenisDari(f.jenis.value);
    $("#jket").textContent = J.ket; f.veh.disabled = J.id === "open"; $("#walamat").hidden = f.titik.value !== "lain";
  };
  f.jenis.onchange = f.titik.onchange = ubah; ubah();
  const isiAkun = () => { if (user) { if (!f.nama.value) f.nama.value = user.displayName || ""; if (!f.email.value) f.email.value = user.email || ""; } };
  const galat = t => { box.dataset.mode = "hasil"; box.innerHTML = `<div class="rounded-[2rem] bg-[#fbe9e7] p-6 text-[#b3261e]">${t}</div>`; };

  // Login dibutuhkan saat memesan yang bikin akun atau login
  onAuth(u => {
    if (u) { isiAkun(); if (box.dataset.mode === "gerbang") { box.innerHTML = ""; box.dataset.mode = ""; } }
    else if (box.dataset.mode !== "hasil") { box.dataset.mode = "gerbang"; box.innerHTML = gerbang("Masuk untuk memesan", "Pesanan dan pembayaranmu tersimpan di akun, jadi bisa dilihat lagi kapan saja. Masuk dengan Google atau email."); }
  });

  // Ringkasan pesanan + langkah pembayaran
  const tampil = (d) => {
    const lunas = d.status === LUNAS;
    box.dataset.mode = "hasil";
    box.innerHTML = `<div class="rounded-[2rem] bg-hutan p-7 text-krem"><h3 class="font-display text-2xl font-bold">${lunas ? "Pembayaran berhasil" : "Pesanan dibuat, tinggal bayar"}</h3>
      <p class="mt-2">Kode booking</p><p class="font-display text-3xl font-extrabold tracking-widest text-senja">${esc(d.kode)}</p>
      <p class="mt-4 leading-relaxed text-krem/90">Paket: ${esc(d.paket)} (${esc(d.jenis)})<br>Kendaraan: ${esc(d.unit)}<br>Tanggal: ${esc(d.tanggal)}<br>Peserta: ${+d.orang} orang<br>Pemesan: ${esc(d.nama)} (${esc(d.hp)})<br>Titik jemput: ${esc(d.jemput)}<br>Status: <b>${esc(d.status)}</b>${d.metode ? " (" + esc(d.metode) + ")" : ""}</p>
      <p class="mt-4 font-display text-4xl font-extrabold">${rp(+d.total)}</p>
      <div class="mt-6 flex flex-wrap gap-3">${lunas ? "" : `<button type="button" class="btn" id="bayarbaru">Bayar sekarang</button>`}
      <button type="button" class="rounded-full border-2 border-krem/60 px-6 py-3 font-bold hover:bg-krem/10" id="cetakbaru">Cetak bukti pesanan</button>
      <a class="rounded-full border-2 border-krem/60 px-6 py-3 font-bold hover:bg-krem/10" href="pesanan.html">Lihat pesanan saya</a></div>
      <p class="mt-4 text-sm text-krem/65">Pembayaran memakai mode sandbox (simulasi). Pesanan tersimpan di akunmu.</p></div>`;
    $("#cetakbaru").onclick = () => cetak(d);
    const bb = $("#bayarbaru"); if (bb) bb.onclick = () => bayar(d, () => tampil(d));
  };

  f.onsubmit = async e => {
    e.preventDefault();
    if (!user) { bukaLogin("Masuk dulu untuk mengirim pesanan. Isian formulirmu tidak hilang."); return; }
    const p = PAKET.find(x => x.id === f.paket.value), J = jenisDari(f.jenis.value), M = JEMPUT.find(x => x.id === f.titik.value);
    const o = +f.orang.value, err = [];
    if (f.nama.value.trim().length < 3) err.push("Nama minimal 3 huruf.");
    if (!/^(08|\+62)\d{8,12}$/.test(f.hp.value.trim())) err.push("Nomor telepon tidak valid. Contoh: 081234567890.");
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) err.push("Format email tidak valid.");
    if (!f.tanggal.value || f.tanggal.value < f.tanggal.min) err.push("Pilih tanggal berangkat mulai hari ini.");
    if (!(o >= J.min && o <= J.max)) err.push(`${J.nama} untuk ${J.min} sampai ${J.max} orang.`);
    if (M.id === "lain" && !f.alamat.value.trim()) err.push("Alamat jemput wajib diisi untuk lokasi pilihan sendiri.");
    if (err.length) { galat(`<p class="font-bold">Periksa lagi isian berikut</p><ul class="mt-2 list-disc pl-5">${err.map(x => `<li>${x}</li>`).join("")}</ul>`); return; }
    const b = biaya(p, o, f.veh.value, J.id, M.id);
    const d = { id: Date.now(), uid: user.uid, paketId: p.id, paket: p.nama, jenis: J.nama, tanggal: f.tanggal.value, orang: o, unit: b.teks, total: b.total,
      nama: f.nama.value.trim(), hp: f.hp.value.trim(), email: f.email.value.trim(), jemput: M.id === "lain" ? f.alamat.value.trim() : M.nama,
      catatan: f.catatan.value.trim().slice(0, 500), status: BELUM, metode: "", dibuat: Date.now() };
    d.kode = kodeDari(d);
    const btn = f.querySelector("button.btn"); btn.disabled = true; btn.textContent = "Menyimpan...";
    try { await simpanPesanan(d); } catch (er) { galat(gagalDb(er)); btn.disabled = false; btn.textContent = "Kirim pesanan"; return; }
    btn.disabled = false; btn.textContent = "Kirim pesanan";
    tampil(d); f.reset(); ubah(); isiAkun();
    bayar(d, () => tampil(d));
  };
}

function pesanan() {
  const box = $("#isi");
  const draw = async () => {
    if (!user) { box.innerHTML = gerbang("Masuk untuk melihat pesanan", "Pesananmu tersimpan di akun. Masuk dengan Google atau email untuk melihatnya."); return; }
    box.innerHTML = `<p class="text-lg text-arang/70">Memuat pesanan...</p>`;
    let l;
    try { l = await muatPesanan(); } catch (e) { box.innerHTML = `<p class="text-lg text-[#b3261e]">${gagalDb(e)}</p>`; return; }
    if (!user) return;
    box.innerHTML = l.length ? `<div class="space-y-6">` + l.map(o => { const lunas = o.status === LUNAS; return `<article class="flex flex-col overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-hutan/5 sm:flex-row">
      <div class="flex-1 p-7"><div class="flex flex-wrap items-center gap-2"><span class="rounded-full ${lunas ? "bg-teh" : "bg-senja"} px-3 py-1 text-xs font-bold text-white">${esc(o.status)}</span>
      <span class="rounded-full bg-kabut px-3 py-1 text-xs font-semibold text-hutan">${esc(o.jenis || "Private trip")}</span><small class="text-arang/60">${esc(kodeDari(o))}</small></div>
      <h3 class="mt-3 font-display text-2xl font-bold">${esc(o.paket)}</h3>
      <p class="mt-2 leading-relaxed text-arang/75">${esc(o.tanggal)}, ${+o.orang} orang<br>${esc(o.unit)}<br>Pemesan: ${esc(o.nama)} (${esc(o.hp)})<br>Jemput: ${esc(o.jemput)}${o.metode ? `<br>Dibayar lewat ${esc(o.metode)}` : ""}</p></div>
      <div class="flex flex-col justify-between gap-5 border-t-2 border-dashed border-hutan/25 bg-kabut p-7 sm:w-64 sm:border-l-2 sm:border-t-0">
      <p class="font-display text-3xl font-extrabold text-hutan">${rp(+o.total)}</p>
      <div class="flex flex-wrap gap-2">${lunas ? "" : `<button class="by rounded-full bg-senja px-4 py-2 text-sm font-bold text-white hover:brightness-95" data-id="${+o.id}">Bayar</button>`}
      <button class="cp rounded-full bg-hutan px-4 py-2 text-sm font-bold text-krem hover:brightness-110" data-id="${+o.id}">Cetak</button>
      ${lunas ? "" : `<button class="bt rounded-full border-2 border-[#b3261e] px-4 py-2 text-sm font-bold text-[#b3261e] hover:bg-[#b3261e] hover:text-white" data-id="${+o.id}">Batalkan</button>`}</div></div></article>`; }).join("") + `</div>`
      : `<p class="text-lg">Belum ada pesanan. <a class="font-semibold text-hutan underline" href="katalog.html">Pilih paket dulu</a>.</p>`;
    box.querySelectorAll("button.cp").forEach(bt => bt.onclick = () => cetak(l.find(x => x.id == bt.dataset.id)));
    box.querySelectorAll("button.by").forEach(bt => bt.onclick = () => bayar(l.find(x => x.id == bt.dataset.id), draw));
    box.querySelectorAll("button.bt").forEach(bt => bt.onclick = async () => {
      if (!confirm("Batalkan pesanan ini?")) return;
      try { await hapusPesanan(bt.dataset.id); draw(); } catch (e) { alert(gagalDb(e)); }
    });
  };
  onAuth(draw);
}

document.addEventListener("DOMContentLoaded", () => {
  layout();
  ({ index, katalog, detail, armada, rekomendasi, pesan, pesanan })[document.body.dataset.page]();
  mulaiAuth();
});
