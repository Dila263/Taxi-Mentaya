"use strict";

/* ====== Pengaturan (ubah sesuai kebutuhan) ====== */
const TARIF_REGULER = 5000;      // Rp per orang (sesuai SKPL)
const MIN_PENUMPANG = 3;         // minimal penumpang reguler
const NOMOR_ADMIN_WA = "628000000000"; // GANTI dengan nomor WhatsApp pengurus (format 62...)

const rupiah = n => "Rp " + n.toLocaleString("id-ID");

/* ====== Menu mobile ====== */
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
menu.addEventListener("click", e => {
  if (e.target.tagName === "A") { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); }
});

/* ====== Hitung total ====== */
let pilih = null; // klotok yang dipilih dari antrean
const $ = id => document.getElementById(id);
const layanan = $("layanan-pilih"), jumlah = $("jumlah"), total = $("total");

function hitung() {
  const n = parseInt(jumlah.value, 10) || 0;
  if (layanan.value === "reguler") {
    total.textContent = rupiah(n * TARIF_REGULER);
  } else {
    total.textContent = "Dikonfirmasi pengurus";
  }
}
function atur() {
  const reguler = layanan.value === "reguler";
  jumlah.min = reguler ? MIN_PENUMPANG : 1;
  if (reguler && +jumlah.value < MIN_PENUMPANG) jumlah.value = MIN_PENUMPANG;
  hitung();
}
layanan.addEventListener("change", atur);
jumlah.addEventListener("input", hitung);
atur();

/* ====== Kirim pesanan (simulasi front-end) ====== */
const form = $("pesan"), err = $("err"), done = $("done");
form.addEventListener("submit", e => {
  e.preventDefault();
  const n = parseInt(jumlah.value, 10);
  const wa = $("wa").value.replace(/\D/g, "");
  const reguler = layanan.value === "reguler";
  let msg = "";
  if (!$("nama").value.trim()) msg = "Nama pemesan wajib diisi.";
  else if (wa.length < 9) msg = "Nomor WhatsApp belum valid.";
  else if (!n || n < 1) msg = "Jumlah penumpang wajib diisi.";
  else if (reguler && n < MIN_PENUMPANG) msg = "Layanan reguler minimal " + MIN_PENUMPANG + " penumpang.";
  err.hidden = !msg;
  err.textContent = msg;
  if (msg) return;

  const tiket = "TM-" + Date.now().toString(36).toUpperCase().slice(-6);
  const nama = layanan.options[layanan.selectedIndex].text;
  const teks = [
    "Halo Taxi Mentaya, saya mau pesan klotok.",
    "Tiket: " + tiket,
    "Layanan: " + nama,
    "Nama: " + $("nama").value.trim(),
    pilih ? "Klotok pilihan: " + pilih.lambung + " (" + pilih.nama + ")" : "Klotok: sesuai giliran",
    "Penumpang: " + n,
    "Jam: " + $("jam").value,
    "Bayar: " + $("bayar").value,
    "Total: " + total.textContent
  ].join("\n");

  done.hidden = false;
  done.textContent = "";
  const b = document.createElement("b");
  b.textContent = "Pesanan terkirim. Nomor tiket: " + tiket;
  const p = document.createElement("p");
  p.textContent = "Simpan nomor tiket ini. Kirim bukti pesanan ke pengurus lewat WhatsApp.";
  const a = document.createElement("a");
  a.href = "https://wa.me/" + NOMOR_ADMIN_WA + "?text=" + encodeURIComponent(teks);
  a.target = "_blank"; a.rel = "noopener";
  a.textContent = "Kirim ke WhatsApp";
  done.append(b, p, a);
});

/* ====== Antrean giliran (data contoh) ====== */
const status = ["Siap jalan", "Menunggu", "Berlayar", "Istirahat"];
const armada = Array.from({ length: 16 }, (_, i) => ({
  urut: i + 1,
  lambung: "TM-" + String(i + 1).padStart(2, "0"),
  nama: "Klotok Mentaya " + (i + 1),
  pengemudi: "Pengemudi " + String.fromCharCode(65 + i),
  kapasitas: 8 + (i % 3) * 2,
  status: status[(i * 3 + (i >> 2)) % 4]
}));

const daftar = $("daftar"), cari = $("cari"), filter = $("filter");

function tampil() {
  const q = cari.value.trim().toLowerCase(), f = filter.value;
  const hasil = armada.filter(k =>
    (!f || k.status === f) && (!q || (k.lambung + " " + k.nama).toLowerCase().includes(q)));
  daftar.textContent = "";
  if (!hasil.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "Klotok tidak ditemukan. Ubah kata kunci atau filter status.";
    daftar.append(p);
    return;
  }
  hasil.forEach(k => {
    const art = document.createElement("article");
    art.className = "card klotok s-" + k.status.split(" ")[0].toLowerCase();
    const baris = [["Giliran", "ke-" + k.urut], ["Pengemudi", k.pengemudi], ["Kapasitas", k.kapasitas + " orang"]];
    const no = document.createElement("div"); no.className = "no"; no.textContent = k.lambung;
    const h = document.createElement("h3"); h.textContent = k.nama;
    const st = document.createElement("span"); st.className = "st"; st.textContent = k.status;
    const dl = document.createElement("dl");
    baris.forEach(([t, v]) => {
      const dt = document.createElement("dt"); dt.textContent = t;
      const dd = document.createElement("dd"); dd.textContent = v;
      dl.append(dt, dd);
    });
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn small";
    btn.textContent = "Lihat detail";
    btn.setAttribute("aria-label", "Lihat detail " + k.nama);
    art.append(no, h, st, dl, btn);
    art.addEventListener("click", () => bukaDetail(k));
    daftar.append(art);
  });
}
cari.addEventListener("input", tampil);
filter.addEventListener("change", tampil);
tampil();

/* ====== Detail klotok ====== */
const dlg = $("detail"), dIsi = $("detail-isi"), dPesan = $("detail-pesan");
let aktif = null;

function bukaDetail(k) {
  aktif = k;
  $("detail-judul").textContent = k.nama + " (" + k.lambung + ")";
  const baris = [
    ["Status", k.status], ["Giliran", "ke-" + k.urut + " dari " + armada.length + " (contoh)"],
    ["Pengemudi", k.pengemudi], ["Kapasitas", k.kapasitas + " penumpang"],
    ["Pelampung", k.kapasitas + " buah"]
  ];
  dIsi.textContent = "";
  const dl = document.createElement("dl");
  baris.forEach(([t, v]) => {
    const dt = document.createElement("dt"); dt.textContent = t;
    const dd = document.createElement("dd"); dd.textContent = v;
    dl.append(dt, dd);
  });
  dIsi.append(dl);
  const ada = k.status === "Siap jalan" || k.status === "Menunggu";
  dPesan.disabled = !ada;
  $("detail-info").textContent = ada
    ? "Klotok ini bisa dipesan sesuai giliran."
    : (k.status === "Berlayar" ? "Klotok sedang berlayar, belum bisa dipesan." : "Klotok sedang istirahat, belum bisa dipesan.");
  dlg.showModal();
}
const tutup = () => dlg.close();
$("detail-tutup").addEventListener("click", tutup);
$("detail-batal").addEventListener("click", tutup);
dlg.addEventListener("click", e => { if (e.target === dlg) tutup(); });

function ke_form() {
  $("pesan").scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => $("nama").focus({ preventScroll: true }), 400);
}
function tampilPilihan() {
  $("pilih").hidden = !pilih;
  if (pilih) $("pilih-teks").textContent = "Klotok pilihan: " + pilih.lambung + " – " + pilih.nama;
}
dPesan.addEventListener("click", () => { pilih = aktif; tampilPilihan(); tutup(); ke_form(); });
$("hapus-pilih").addEventListener("click", () => { pilih = null; tampilPilihan(); });

/* Tombol "Pesan layanan ini" di kartu layanan */
document.querySelectorAll("[data-pesan]").forEach(b => b.addEventListener("click", () => {
  layanan.value = b.dataset.pesan; atur(); ke_form();
}));
