// Akun (Firebase Auth), penyimpanan (Firestore), pembayaran simulasi, dan ulasan.
// Fungsi pembantu ($, esc, rp, kodeDari, ...) berasal dari main.js dan dipanggil saat runtime.
let user = null;
const authCbs = [];
const onAuth = f => authCbs.push(f);
function mulaiAuth() {
  if (!auth) { renderAkun(); authCbs.forEach(f => f(null)); return; }
  auth.onAuthStateChanged(u => { user = u; renderAkun(); authCbs.forEach(f => f(u)); });
}
const namaUser = u => (u && (u.displayName || (u.email || "").split("@")[0])) || "Pengguna";

// masuk atau keluar
function renderAkun() {
  const nm = namaUser(user);
  document.querySelectorAll(".akun-slot").forEach(s => {
    s.innerHTML = user
      ? `<span class="hidden items-center gap-2 text-sm font-semibold text-hutan sm:flex"><span class="grid size-8 place-items-center rounded-full bg-hutan text-krem">${esc(nm[0].toUpperCase())}</span><span class="max-w-[8rem] truncate">${esc(nm)}</span></span>
         <button type="button" data-aksi="keluar" class="rounded-full border-2 border-hutan/30 px-4 py-1.5 text-sm font-bold text-hutan transition hover:bg-hutan hover:text-krem">Keluar</button>`
      : `<button type="button" data-aksi="masuk" class="btn !px-5 !py-2 text-sm">Masuk</button>`;
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-aksi]");
  if (!b) return;
  if (b.dataset.aksi === "masuk") bukaLogin();
  if (b.dataset.aksi === "keluar" && auth) auth.signOut();
});

const gerbang = (judul, teks) => `<div class="rounded-[2rem] bg-white p-7 shadow-xl shadow-hutan/5"><h3 class="font-display text-2xl font-bold text-hutan">${judul}</h3>
  <p class="mt-2 text-arang/75">${teks}</p><button type="button" class="btn mt-5" data-aksi="masuk">Masuk atau daftar</button></div>`;

//buat login
const DLG = "m-auto max-h-[92vh] w-[min(92vw,30rem)] rounded-[2rem] bg-white p-0 text-arang shadow-2xl backdrop:bg-rimba/60 backdrop:backdrop-blur-sm";
function dlg(id) {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement("dialog"); d.id = id; d.className = DLG; document.body.appendChild(d);
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-tutup]")) d.close(); });
  }
  return d;
}
const GOOGLE_SVG = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>`;
function pesanGalat(e) {
  const m = {
    "auth/invalid-credential": "Email atau kata sandi salah.", "auth/wrong-password": "Email atau kata sandi salah.", "auth/user-not-found": "Email atau kata sandi salah.",
    "auth/email-already-in-use": "Email sudah terdaftar. Silakan masuk.", "auth/weak-password": "Kata sandi minimal 6 karakter.", "auth/invalid-email": "Format email tidak valid.",
    "auth/popup-closed-by-user": "Jendela login Google ditutup sebelum selesai.", "auth/cancelled-popup-request": "Jendela login Google ditutup sebelum selesai.",
    "auth/popup-blocked": "Pop-up diblokir browser. Izinkan pop-up lalu coba lagi.", "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
    "auth/network-request-failed": "Koneksi internet bermasalah.", "auth/operation-not-allowed": "Metode login ini belum diaktifkan di Firebase Console.",
    "auth/unauthorized-domain": "Domain ini belum diizinkan. Tambahkan di Authentication > Settings > Authorized domains."
  };
  return m[e && e.code] || "Gagal masuk" + (e && e.code ? " (" + e.code + ")" : "") + ".";
}
function bukaLogin(info = "") {
  const d = dlg("dlglogin");
  let mode = "masuk";
  const draw = () => {
    const masuk = mode === "masuk";
    d.innerHTML = `<div class="p-7"><div class="flex items-start justify-between gap-4"><h2 class="font-display text-3xl font-extrabold text-hutan">${masuk ? "Masuk" : "Daftar akun"}</h2>
      <button type="button" data-tutup aria-label="Tutup" class="grid size-9 shrink-0 place-items-center rounded-full bg-kabut text-xl text-hutan hover:bg-hutan hover:text-krem">&times;</button></div>
      ${!FB_SIAP ? `<p class="mt-4 rounded-2xl bg-[#fff3e0] p-4 text-sm text-[#8a4b00]">Firebase belum dikonfigurasi. Isi js/firebase-config.js terlebih dahulu.</p>` : ""}
      ${info ? `<p class="mt-3 text-arang/75">${esc(info)}</p>` : ""}
      <button type="button" data-g class="mt-6 flex w-full items-center justify-center gap-3 rounded-full border-2 border-hutan/20 bg-white px-6 py-3 font-bold transition hover:bg-kabut">${GOOGLE_SVG}Lanjut dengan Google</button>
      <p class="my-5 text-center text-sm text-arang/50">atau dengan email</p>
      <form novalidate>
        ${masuk ? "" : `<label class="lbl !mt-0" for="l-nama">Nama lengkap</label><input id="l-nama" name="nama" autocomplete="name" class="fld">`}
        <label class="lbl ${masuk ? "!mt-0" : ""}" for="l-email">Email</label><input id="l-email" name="email" type="email" autocomplete="email" class="fld">
        <label class="lbl" for="l-pw">Kata sandi</label><input id="l-pw" name="pw" type="password" autocomplete="${masuk ? "current-password" : "new-password"}" class="fld">
        <p id="l-err" role="alert" class="mt-3 hidden rounded-2xl bg-[#fbe9e7] p-3 text-sm text-[#b3261e]"></p>
        <p id="l-ok" role="status" class="mt-3 hidden rounded-2xl bg-kabut p-3 text-sm text-hutan"></p>
        <button class="btn mt-5 w-full text-center">${masuk ? "Masuk" : "Daftar"}</button>
      </form>
      <div class="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" data-ganti class="font-semibold text-hutan underline">${masuk ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}</button>
        ${masuk ? `<button type="button" data-lupa class="text-arang/60 underline">Lupa kata sandi?</button>` : ""}</div></div>`;
    const err = t => { const x = d.querySelector("#l-err"), o = d.querySelector("#l-ok"); o.classList.add("hidden"); x.textContent = t; x.classList.toggle("hidden", !t); };
    const ok = t => { const x = d.querySelector("#l-ok"); d.querySelector("#l-err").classList.add("hidden"); x.textContent = t; x.classList.remove("hidden"); };
    const f = d.querySelector("form");
    d.querySelector("[data-ganti]").onclick = () => { mode = masuk ? "daftar" : "masuk"; draw(); };
    d.querySelector("[data-g]").onclick = async () => {
      if (!auth) return err("Firebase belum dikonfigurasi.");
      try { await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); d.close(); } catch (e) { err(pesanGalat(e)); }
    };
    const lupa = d.querySelector("[data-lupa]");
    if (lupa) lupa.onclick = async () => {
      if (!auth) return err("Firebase belum dikonfigurasi.");
      if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return err("Isi email dulu, lalu klik Lupa kata sandi.");
      try { await auth.sendPasswordResetEmail(f.email.value.trim()); ok("Tautan reset kata sandi dikirim ke email kamu."); } catch (e) { err(pesanGalat(e)); }
    };
    f.onsubmit = async e => {
      e.preventDefault();
      if (!auth) return err("Firebase belum dikonfigurasi.");
      const em = f.email.value.trim(), pw = f.pw.value;
      if (!masuk && f.nama.value.trim().length < 3) return err("Nama minimal 3 huruf.");
      if (!/^\S+@\S+\.\S+$/.test(em)) return err("Format email tidak valid.");
      if (pw.length < 6) return err("Kata sandi minimal 6 karakter.");
      const btn = f.querySelector("button.btn"); btn.disabled = true;
      try {
        if (masuk) await auth.signInWithEmailAndPassword(em, pw);
        else { const c = await auth.createUserWithEmailAndPassword(em, pw); await c.user.updateProfile({ displayName: f.nama.value.trim() }); user = auth.currentUser; renderAkun(); authCbs.forEach(fn => fn(user)); }
        d.close();
      } catch (e2) { err(pesanGalat(e2)); btn.disabled = false; }
    };
  };
  draw();
  if (!d.open) d.showModal();
}

// pesanan ke firebase
const gagalDb = e => { console.error(e); return e && e.code === "permission-denied" ? "Akses ditolak. Periksa aturan keamanan Firestore." : (!db ? "Firebase belum dikonfigurasi." : "Gagal terhubung ke database."); };
async function muatPesanan() {
  const s = await db.collection("pesanan").where("uid", "==", user.uid).get();
  return s.docs.map(x => x.data()).sort((a, b) => b.id - a.id);
}
const simpanPesanan = d => db.collection("pesanan").doc(String(d.id)).set(d);
const hapusPesanan = id => db.collection("pesanan").doc(String(id)).delete();
const BELUM = "Menunggu pembayaran", LUNAS = "Dibayar";

// buatbayar
const METODE = [
  { g: "QRIS", m: [{ id: "qris", nama: "QRIS", tipe: "qr" }] },
  { g: "Virtual Account", m: [{ id: "bca", nama: "BCA Virtual Account", tipe: "va", pre: "39581" }, { id: "mandiri", nama: "Mandiri Virtual Account", tipe: "va", pre: "88608" }, { id: "bni", nama: "BNI Virtual Account", tipe: "va", pre: "8277" }] },
  { g: "E-wallet", m: [{ id: "gopay", nama: "GoPay", tipe: "ew" }, { id: "ovo", nama: "OVO", tipe: "ew" }, { id: "dana", nama: "DANA", tipe: "ew" }] }
];
function qrSim(seed) {
  const n = 25; let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  const fin = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  let r = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8)) continue;
    if (rnd() > .5) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" class="mx-auto size-48 rounded-2xl bg-white p-2 ring-1 ring-hutan/15" role="img" aria-label="QR simulasi" shape-rendering="crispEdges"><g fill="#000">${r}${fin(0, 0)}${fin(n - 7, 0)}${fin(0, n - 7)}</g></svg>`;
}
function bayar(d, selesai) {
  const dl = dlg("dlgbayar");
  const kepala = (judul) => `<div class="flex items-start justify-between gap-4"><h2 class="font-display text-3xl font-extrabold text-hutan">${judul}</h2>
    <button type="button" data-tutup aria-label="Tutup" class="grid size-9 shrink-0 place-items-center rounded-full bg-kabut text-xl text-hutan hover:bg-hutan hover:text-krem">&times;</button></div>`;
  const ringkas = `<div class="mt-4 rounded-2xl bg-kabut p-4"><p class="text-sm text-arang/65">${esc(d.paket)} &middot; ${esc(d.kode)}</p><p class="font-display text-3xl font-extrabold text-hutan">${rp(+d.total)}</p></div>`;
  const sandbox = `<p class="mt-4 text-xs text-arang/55">Mode sandbox (simulasi). Tidak ada uang yang dipindahkan.</p>`;
  const pilih = () => {
    dl.innerHTML = `<div class="p-7">${kepala("Pilih pembayaran")}${ringkas}
      <form id="fb">${METODE.map(g => `<fieldset class="mt-5"><legend class="text-sm font-bold text-arang/60">${g.g}</legend>
        ${g.m.map(m => `<label class="mt-2 flex cursor-pointer items-center gap-3 rounded-2xl border border-hutan/20 px-4 py-3 has-[:checked]:border-hutan has-[:checked]:bg-kabut"><input type="radio" name="m" value="${m.id}" class="accent-[#1F5D50]"><span class="font-semibold">${m.nama}</span></label>`).join("")}</fieldset>`).join("")}
        <p id="fb-err" role="alert" class="mt-3 hidden text-sm text-[#b3261e]">Pilih salah satu metode pembayaran.</p>
        <div class="mt-6 flex flex-wrap gap-3"><button class="btn">Lanjut</button><button type="button" data-tutup class="rounded-full border-2 border-hutan/30 px-6 py-3 font-bold text-hutan hover:bg-kabut">Bayar nanti</button></div></form>${sandbox}</div>`;
    dl.querySelector("#fb").onsubmit = e => {
      e.preventDefault();
      const v = e.target.m.value, m = METODE.flatMap(g => g.m).find(x => x.id === v);
      if (!m) return dl.querySelector("#fb-err").classList.remove("hidden");
      instruksi(m);
    };
  };
  const instruksi = m => {
    const isi = m.tipe === "qr" ? `<p class="mt-5 text-center text-arang/75">Scan kode berikut dengan aplikasi e-wallet atau m-banking.</p><div class="mt-3">${qrSim(d.kode)}</div>`
      : m.tipe === "va" ? `<p class="mt-5 text-arang/75">Transfer ke nomor virtual account berikut.</p><p class="mt-2 break-all font-mono text-2xl font-bold tracking-widest text-hutan">${m.pre}${String(d.id).slice(-10)}</p>`
      : `<p class="mt-5 text-arang/75">Permintaan pembayaran dikirim ke aplikasi ${m.nama} nomor ${esc(d.hp)}. Buka aplikasi dan setujui pembayaran.</p>`;
    dl.innerHTML = `<div class="p-7">${kepala(m.nama)}${ringkas}${isi}
      <p id="fb-err" role="alert" class="mt-3 hidden text-sm text-[#b3261e]"></p>
      <div class="mt-6 flex flex-wrap gap-3"><button type="button" id="fb-ok" class="btn">Status Pembayaran</button><button type="button" id="fb-ganti" class="rounded-full border-2 border-hutan/30 px-6 py-3 font-bold text-hutan hover:bg-kabut">Ganti metode</button></div>${sandbox}</div>`;
    dl.querySelector("#fb-ganti").onclick = pilih;
    dl.querySelector("#fb-ok").onclick = async ev => {
      ev.target.disabled = true; ev.target.textContent = "Memproses...";
      try {
        const up = { status: LUNAS, metode: m.nama, dibayarPada: Date.now() };
        await db.collection("pesanan").doc(String(d.id)).update(up);
        Object.assign(d, up);
        dl.innerHTML = `<div class="p-7 text-center"><span class="mx-auto grid size-16 place-items-center rounded-full bg-teh text-3xl text-white">&check;</span>
          <h2 class="mt-4 font-display text-3xl font-extrabold text-hutan">Pembayaran berhasil</h2><p class="mt-2 text-arang/75">${rp(+d.total)} dibayar lewat ${esc(m.nama)}.</p>
          <button type="button" data-tutup class="btn mt-6">Selesai</button></div>`;
        if (selesai) selesai();
      } catch (er) {
        const x = dl.querySelector("#fb-err"); x.textContent = gagalDb(er); x.classList.remove("hidden");
        ev.target.disabled = false; ev.target.textContent = "Simulasikan pembayaran berhasil";
      }
    };
  };
  pilih();
  dl.showModal();
}

//review ini
const bintang = v => [1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(v) ? "text-senja" : "text-arang/20"}" aria-hidden="true">&#9733;</span>`).join("");
let _rating = null;
async function muatRating(paksa) {
  if (!db) return {};
  if (_rating && !paksa) return _rating;
  try {
    const s = await db.collection("ulasan").get(), m = {};
    s.forEach(x => { const u = x.data(), r = m[u.paketId] || (m[u.paketId] = { jml: 0, tot: 0 }); r.jml++; r.tot += u.rating; });
    Object.values(m).forEach(r => { r.avg = r.tot / r.jml; });
    _rating = m;
  } catch (e) { console.error(e); _rating = {}; }
  return _rating;
}
function isiRating() {
  muatRating().then(m => document.querySelectorAll("[data-rating]").forEach(el => {
    const r = m[el.dataset.rating];
    el.innerHTML = r ? `${bintang(r.avg)} <span class="font-semibold text-arang/80">${r.avg.toFixed(1)}</span> <span class="text-arang/55">(${r.jml} ulasan)</span>` : `<span class="text-arang/50">Belum ada ulasan</span>`;
  }));
}
function ulasan(p) {
  const box = $("#ulasan"); let daftar = [], nilai = 0, sudahDiisi = false;
  const muat = async () => {
    if (!db) { box.innerHTML = `<h2 class="font-display text-3xl font-bold">Ulasan</h2><p class="mt-4 text-arang/70">Ulasan belum aktif karena Firebase belum dikonfigurasi.</p>`; return; }
    try {
      const s = await db.collection("ulasan").where("paketId", "==", p.id).get();
      daftar = s.docs.map(x => x.data()).sort((a, b) => b.waktu - a.waktu);
    } catch (e) { console.error(e); daftar = null; }
    draw();
  };
  const draw = () => {
    if (!daftar) { box.innerHTML = `<h2 class="font-display text-3xl font-bold">Ulasan</h2><p class="mt-4 text-[#b3261e]">Ulasan belum dapat dimuat. Periksa aturan Firestore.</p>`; return; }
    const mine = user && daftar.find(x => x.uid === user.uid);
    if (mine && !sudahDiisi) { nilai = mine.rating; sudahDiisi = true; }
    const avg = daftar.length ? daftar.reduce((s, x) => s + x.rating, 0) / daftar.length : 0;
    const tgl = t => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    box.innerHTML = `<div class="grid gap-12 lg:grid-cols-12"><div class="lg:col-span-5">
      <h2 class="font-display text-3xl font-bold">Ulasan</h2>
      <p class="mt-2 text-lg">${daftar.length ? `${bintang(avg)} <b>${avg.toFixed(1)}</b> <span class="text-arang/60">dari ${daftar.length} ulasan</span>` : `<span class="text-arang/60">Belum ada ulasan. Jadilah yang pertama.</span>`}</p>
      ${user ? `<form id="fu" class="mt-6 rounded-[2rem] bg-white p-6 shadow-xl shadow-hutan/5" novalidate>
        <p class="font-display text-xl font-bold">${mine ? "Ulasanmu" : "Tulis ulasan"}</p>
        <div id="fu-star" role="radiogroup" aria-label="Rating" class="mt-3 flex gap-1 text-4xl">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" data-v="${i}" aria-label="${i} bintang" class="leading-none transition hover:scale-110">&#9733;</button>`).join("")}</div>
        <label class="lbl" for="fu-k">Komentar (opsional)</label><textarea id="fu-k" rows="4" maxlength="500" class="fld">${mine ? esc(mine.komentar) : ""}</textarea>
        <p id="fu-err" role="alert" class="mt-2 hidden text-sm text-[#b3261e]"></p>
        <div class="mt-4 flex flex-wrap gap-3"><button class="btn">${mine ? "Perbarui ulasan" : "Kirim ulasan"}</button>
        ${mine ? `<button type="button" id="fu-del" class="rounded-full border-2 border-[#b3261e] px-6 py-3 font-bold text-[#b3261e] hover:bg-[#b3261e] hover:text-white">Hapus</button>` : ""}</div></form>`
        : gerbang("Masuk untuk menulis ulasan", "Hanya pengguna yang sudah masuk yang bisa memberi rating dan komentar.")}</div>
      <div class="space-y-5 lg:col-span-7">${daftar.map(x => `<article class="rounded-[2rem] bg-white p-6 ring-1 ring-hutan/10"><div class="flex items-center justify-between gap-3"><b>${esc(x.nama)}</b><small class="text-arang/55">${tgl(x.waktu)}</small></div>
        <p class="mt-1 text-lg">${bintang(x.rating)}</p>${x.komentar ? `<p class="mt-2 whitespace-pre-line text-arang/80">${esc(x.komentar)}</p>` : ""}</article>`).join("")}</div></div>`;
    if (!user) return;
    const cat = () => box.querySelectorAll("#fu-star button").forEach(b => { const on = +b.dataset.v <= nilai; b.className = "leading-none transition hover:scale-110 " + (on ? "text-senja" : "text-arang/20"); b.setAttribute("aria-checked", +b.dataset.v === nilai); });
    box.querySelectorAll("#fu-star button").forEach(b => b.onclick = () => { nilai = +b.dataset.v; cat(); });
    cat();
    const err = t => { const x = $("#fu-err"); x.textContent = t; x.classList.toggle("hidden", !t); };
    $("#fu").onsubmit = async e => {
      e.preventDefault();
      if (!nilai) return err("Pilih rating 1 sampai 5 bintang.");
      const btn = e.target.querySelector("button.btn"); btn.disabled = true;
      try {
        await db.collection("ulasan").doc(p.id + "_" + user.uid).set({ paketId: p.id, uid: user.uid, nama: namaUser(user), rating: nilai, komentar: $("#fu-k").value.trim().slice(0, 500), waktu: Date.now() });
        _rating = null; await muat();
      } catch (er) { err(gagalDb(er)); btn.disabled = false; }
    };
    const del = $("#fu-del");
    if (del) del.onclick = async () => {
      if (!confirm("Hapus ulasanmu?")) return;
      try { await db.collection("ulasan").doc(p.id + "_" + user.uid).delete(); nilai = 0; sudahDiisi = false; _rating = null; await muat(); } catch (er) { err(gagalDb(er)); }
    };
  };
  onAuth(() => { sudahDiisi = false; if (!user) nilai = 0; muat(); });
}
