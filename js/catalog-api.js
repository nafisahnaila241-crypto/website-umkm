// P13 - Katalog produk: data dari JSON, diambil dengan Fetch API
const DATA_URL = "data/products.json";
const STOK_MENIPIS = 5;

const wadahProduk = document.querySelector("#produk-dinamis");
const teksStatus = document.querySelector("#produk-status");
const tombolFilter = document.querySelectorAll("[data-filter]");
const teksRingkasan = document.querySelector("#ringkasan-produk");
const teksRekomendasi = document.querySelector("#rekomendasi-produk");

// state aplikasi: data hasil fetch dan kategori yang sedang aktif
let semuaProduk = [];
let kategoriAktif = "semua";

function formatRupiah(nilai) {
  return `Rp${nilai.toLocaleString("id-ID")}`;
}

function statusStok(stok) {
  if (stok === 0) {
    return { label: "Habis", kelas: "habis" };
  } else if (stok <= STOK_MENIPIS) {
    return { label: `Stok terbatas (${stok})`, kelas: "terbatas" };
  }
  return { label: `Tersedia (${stok})`, kelas: "tersedia" };
}

function buatElemenProduk(produk) {
  const status = statusStok(produk.stok);

  const kartu = document.createElement("article");
  kartu.classList.add("product-card");

  const kategori = document.createElement("p");
  kategori.classList.add("meta");
  kategori.textContent = produk.kategori;

  const nama = document.createElement("h3");
  nama.textContent = produk.nama;

  const badges = document.createElement("p");
  badges.classList.add("badges");
  if (produk.unggulan) {
    const labelUnggulan = document.createElement("span");
    labelUnggulan.classList.add("badge", "badge--unggulan");
    labelUnggulan.textContent = "Bestseller";
    badges.append(labelUnggulan);
  }
  const labelStok = document.createElement("span");
  labelStok.classList.add("badge", `badge--${status.kelas}`);
  labelStok.textContent = status.label;
  badges.append(labelStok);

  const deskripsi = document.createElement("p");
  deskripsi.textContent = produk.deskripsi;

  const harga = document.createElement("p");
  harga.classList.add("price");
  harga.textContent = formatRupiah(produk.harga);

  kartu.append(kategori, nama, badges, deskripsi, harga);
  return kartu;
}

function filterKategori(daftar, kategori) {
  if (kategori === "semua") {
    return daftar;
  }
  return daftar.filter((produk) => produk.kategori === kategori);
}

function aturFilter(aktif) {
  tombolFilter.forEach((tombol) => {
    tombol.disabled = !aktif;
  });
}

function tandaiTombolAktif(kategori) {
  tombolFilter.forEach((tombol) => {
    const aktif = tombol.dataset.filter === kategori;
    tombol.classList.toggle("is-active", aktif);
    tombol.setAttribute("aria-pressed", String(aktif));
  });
}

/* ---------- UI state: loading, error, empty, success ---------- */

function tampilkanLoading() {
  const loading = document.createElement("p");
  loading.classList.add("loading-state");
  loading.setAttribute("role", "status");
  loading.textContent = "Memuat produk...";
  wadahProduk.replaceChildren(loading);
  teksStatus.textContent = "Sedang memuat data produk.";
  teksRingkasan.textContent = "";
  teksRekomendasi.textContent = "";
  aturFilter(false);
}

function tampilkanError(pesan) {
  const kotak = document.createElement("div");
  kotak.classList.add("error-state");
  kotak.setAttribute("role", "alert");

  const teks = document.createElement("p");
  teks.textContent = `Gagal memuat data produk. ${pesan}`;

  const tombolUlang = document.createElement("button");
  tombolUlang.type = "button";
  tombolUlang.textContent = "Coba lagi";
  tombolUlang.addEventListener("click", muatKatalog);

  kotak.append(teks, tombolUlang);
  wadahProduk.replaceChildren(kotak);
  teksStatus.textContent = "Data produk tidak dapat ditampilkan.";
  aturFilter(false);
}

function buatEmptyState(kategori) {
  const kosong = document.createElement("p");
  kosong.classList.add("empty-state");
  kosong.textContent = `Belum ada produk untuk kategori ${kategori}.`;
  return kosong;
}

function renderProducts(daftar, kategori) {
  const hasil = filterKategori(daftar, kategori);
  wadahProduk.replaceChildren();

  if (hasil.length === 0) {
    // empty state: fetch berhasil, tetapi kategori ini tidak punya produk
    wadahProduk.append(buatEmptyState(kategori));
  } else {
    // success state
    wadahProduk.append(...hasil.map(buatElemenProduk));
  }

  const namaKategori = kategori === "semua" ? "semua kategori" : `kategori ${kategori}`;
  teksStatus.textContent = `Menampilkan ${hasil.length} produk (${namaKategori}).`;
}

function renderRingkasan(daftar) {
  const tersedia = daftar.filter((produk) => produk.stok > 0);
  const rekomendasi = daftar.find((produk) => produk.unggulan && produk.stok > 0);

  teksRingkasan.textContent = `${daftar.length} produk: ${tersedia.length} tersedia, ${daftar.length - tersedia.length} habis.`;
  teksRekomendasi.textContent = rekomendasi
    ? `Rekomendasi hari ini: ${rekomendasi.nama} (${formatRupiah(rekomendasi.harga)}).`
    : "";
}

/* ---------- Fetch API ---------- */

async function loadProducts() {
  const response = await fetch(DATA_URL);

  // fetch tidak melempar error untuk 404/500, jadi status dicek manual
  if (!response.ok) {
    const keterangan = response.statusText ? ` ${response.statusText}` : "";
    throw new Error(`Server membalas HTTP ${response.status}${keterangan}.`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Format data tidak sesuai: JSON harus berupa array produk.");
  }
  return data;
}

function pesanDariError(error) {
  if (error.name === "SyntaxError") {
    return "File JSON tidak valid (periksa tanda koma atau kurung).";
  }
  if (error.name === "TypeError") {
    return "Permintaan gagal dikirim. Periksa koneksi atau jalankan lewat server lokal.";
  }
  return error.message;
}

async function muatKatalog() {
  tampilkanLoading();
  try {
    semuaProduk = await loadProducts();
    aturFilter(true);
    renderRingkasan(semuaProduk);
    renderProducts(semuaProduk, kategoriAktif);
  } catch (error) {
    console.error("loadProducts gagal:", error);
    tampilkanError(pesanDariError(error));
  }
}

/* ---------- Filter kategori pada data hasil fetch ---------- */

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", (event) => {
    kategoriAktif = event.currentTarget.dataset.filter;
    tandaiTombolAktif(kategoriAktif);
    renderProducts(semuaProduk, kategoriAktif);
  });
});

if (wadahProduk && teksStatus) {
  muatKatalog();
}