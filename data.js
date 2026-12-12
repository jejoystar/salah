// ===== DATA MENU (array of object) =====
const MENU = [
  { id: 1, nama: "Ayam Goreng Original", kategori: "ayam", harga: 18000, img: "images/ayam-goreng.svg", desc: "Paha atas bumbu kuning, digoreng garing.", best: true },
  { id: 2, nama: "Ayam Geprek Sambal Bawang", kategori: "ayam", harga: 20000, img: "images/ayam-geprek.svg", desc: "Ayam crispy digeprek, level pedas 1–5.", best: true },
  { id: 3, nama: "Ayam Bakar Madu", kategori: "ayam", harga: 22000, img: "images/ayam-bakar.svg", desc: "Dibakar arang, olesan madu dan kecap." },
  { id: 4, nama: "Sayap Pedas Manis", kategori: "ayam", harga: 16000, img: "images/sayap-pedas.svg", desc: "Isi 4 sayap, saus pedas manis." },
  { id: 5, nama: "Paket Hemat 1", kategori: "paket", harga: 25000, img: "images/paket-hemat.svg", desc: "Ayam original + nasi + es teh.", best: true },
  { id: 6, nama: "Paket Geprek Kenyang", kategori: "paket", harga: 30000, img: "images/paket-geprek.svg", desc: "Geprek + nasi + tahu tempe + es jeruk." },
  { id: 7, nama: "Paket Keluarga", kategori: "paket", harga: 95000, img: "images/paket-keluarga.svg", desc: "6 potong ayam + 4 nasi + 4 minuman." },
  { id: 8, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, img: "images/es-teh.svg", desc: "Teh melati dingin." },
  { id: 9, nama: "Es Jeruk Peras", kategori: "minuman", harga: 8000, img: "images/es-jeruk.svg", desc: "Jeruk segar diperas langsung." }
];

const ATURAN = { pajak: 0.10, diskon: 0.10, minDiskon: 100000, ongkir: 10000 };

// ===== Helper LocalStorage =====
const Storage = {
  get(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch (e) { return def; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
};

function rupiah(n) { return "Rp " + n.toLocaleString("id-ID"); }
function cariMenu(id) { return MENU.find(m => m.id === id); }
