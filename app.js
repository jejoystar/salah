/* ===== D' Fried Chicken — logika aplikasi ===== */

// ---------- Keranjang (object + function) ----------
function getCart() { return Storage.get("cart", []); }
function saveCart(cart) { Storage.set("cart", cart); updateBadge(); }

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(c => c.id === id);
  if (item) item.qty++;                 // selection
  else cart.push({ id: id, qty: 1 });
  saveCart(cart);
  showToast(cariMenu(id).nama + " ditambahkan ke pesanan");
}

function ubahQty(id, delta) {
  let cart = getCart();
  for (let i = 0; i < cart.length; i++) {        // looping
    if (cart[i].id === id) {
      cart[i].qty += delta;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      break;
    }
  }
  saveCart(cart);
}

function hapusItem(id) { saveCart(getCart().filter(c => c.id !== id)); }

function hitungTotal(cart, tipe) {
  let subtotal = 0;
  cart.forEach(c => { subtotal += cariMenu(c.id).harga * c.qty; });
  const diskon = subtotal >= ATURAN.minDiskon ? subtotal * ATURAN.diskon : 0;
  const ongkir = (tipe === "delivery" && subtotal > 0) ? ATURAN.ongkir : 0;
  const pajak = Math.round((subtotal - diskon) * ATURAN.pajak);
  return { subtotal, diskon, ongkir, pajak, total: subtotal - diskon + ongkir + pajak };
}

function updateBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  let jumlah = 0;
  for (const c of getCart()) jumlah += c.qty;
  badge.textContent = jumlah;
}

function showToast(pesan) {
  // jQuery: animasi notifikasi
  $("#toast").stop(true).text(pesan).fadeIn(200).delay(1600).fadeOut(300);
}

// ---------- Animasi: gambar menu "terbang" ke ikon pesanan ----------
function terbang(btn) {
  const gambar = btn.closest(".menu-card").querySelector("img");
  let target = document.getElementById("cartBadge");
  if (!target || target.getBoundingClientRect().width === 0) target = document.getElementById("navToggle");
  btn.classList.add("added"); btn.textContent = "Ditambah";
  setTimeout(() => { btn.classList.remove("added"); btn.textContent = "Tambah"; }, 900);
  const a = gambar.getBoundingClientRect(), b = target.getBoundingClientRect();
  const klon = gambar.cloneNode();
  Object.assign(klon.style, { position: "fixed", left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", zIndex: 30, pointerEvents: "none" });
  document.body.appendChild(klon);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  klon.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: .3 }],
    { duration: 750, easing: "cubic-bezier(.6,-.2,.8,.6)" }).onfinish = () => {
    klon.remove(); target.classList.remove("pop"); void target.offsetWidth; target.classList.add("pop");
  };
}

// ---------- Kartu menu ----------
function kartuMenu(m, i = 0) {
  return `<article class="menu-card" style="--i:${i}" data-kategori="${m.kategori}" data-nama="${m.nama.toLowerCase()}">
      <img class="menu-img" src="${m.img}" alt="${m.nama}">
      <h3>${m.nama}</h3>
      <p>${m.desc}</p>
      <div class="menu-foot">
        <strong>${rupiah(m.harga)}</strong>
        <button class="btn btn-primary btn-add" data-id="${m.id}">Tambah</button>
      </div>
    </article>`;
}

// Event delegation untuk tombol "Tambah" (DOM + EventListener)
document.addEventListener("click", function (e) {
  const btn = e.target.closest(".btn-add");
  if (btn) { terbang(btn); addToCart(Number(btn.dataset.id)); }
});

// ---------- Halaman Beranda ----------
function initHome() {
  document.getElementById("bestSeller").innerHTML =
    MENU.filter(m => m.best).map(kartuMenu).join("");
}

// ---------- Halaman Menu (filter & cari pakai jQuery) ----------
function initMenu() {
  const list = document.getElementById("menuList");
  let html = "";
  for (let i = 0; i < MENU.length; i++) html += kartuMenu(MENU[i], i);
  list.innerHTML = html;

  let kategoriAktif = "semua";

  function terapkanFilter() {
    const kata = $("#searchMenu").val().toLowerCase().trim();
    let tampil = 0;
    $(".menu-card").each(function () {
      const cocokKat = kategoriAktif === "semua" || $(this).data("kategori") === kategoriAktif;
      const cocokKata = $(this).data("nama").includes(kata);
      $(this).toggleClass("sembunyi", !(cocokKat && cocokKata));
      if (cocokKat && cocokKata) tampil++;
    });
    $("#menuEmpty").prop("hidden", tampil > 0);
  }

  $(".chip").on("click", function () {
    $(".chip").removeClass("active");
    $(this).addClass("active");
    kategoriAktif = $(this).data("kategori");
    terapkanFilter();
  });
  $("#searchMenu").on("input", terapkanFilter);
}

// ---------- Halaman Pesanan ----------
function initCart() {
  const body = document.getElementById("cartBody");
  const tipeSelect = document.getElementById("tipe");

  function render() {
    const cart = getCart();
    body.innerHTML = "";
    cart.forEach(c => {
      const m = cariMenu(c.id);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><img class="cart-thumb" src="${m.img}" alt=""> ${m.nama}</td><td>${rupiah(m.harga)}</td>
        <td><div class="qty">
          <button data-act="min" data-id="${c.id}" aria-label="Kurangi">−</button>
          <span>${c.qty}</span>
          <button data-act="plus" data-id="${c.id}" aria-label="Tambah">+</button></div></td>
        <td>${rupiah(m.harga * c.qty)}</td>
        <td><button class="link-del" data-act="del" data-id="${c.id}">Hapus</button></td>`;
      body.appendChild(tr);
    });
    document.getElementById("cartEmpty").hidden = cart.length > 0;
    const t = hitungTotal(cart, tipeSelect.value);
    document.getElementById("sumSubtotal").textContent = rupiah(t.subtotal);
    document.getElementById("sumDiskon").textContent = "- " + rupiah(t.diskon);
    document.getElementById("sumOngkir").textContent = rupiah(t.ongkir);
    document.getElementById("sumPajak").textContent = rupiah(t.pajak);
    const elTotal = document.getElementById("sumTotal");
    elTotal.textContent = rupiah(t.total);
    elTotal.classList.remove("bump"); void elTotal.offsetWidth; elTotal.classList.add("bump");
  }

  body.addEventListener("click", function (e) {
    const b = e.target.closest("button");
    if (!b) return;
    const id = Number(b.dataset.id);
    switch (b.dataset.act) {               // selection: switch
      case "plus": ubahQty(id, 1); break;
      case "min": ubahQty(id, -1); break;
      case "del": hapusItem(id); break;
    }
    render();
  });

  tipeSelect.addEventListener("change", function () {
    document.getElementById("alamatGroup").hidden = this.value !== "delivery";
    render();
  });

  // ----- Validasi form -----
  const form = document.getElementById("checkoutForm");
  function setError(field, msg) {
    document.querySelector(`.error[data-for="${field}"]`).textContent = msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = {
      nama: form.nama.value.trim(),
      hp: form.hp.value.trim(),
      tipe: form.tipe.value,
      alamat: form.alamat.value.trim(),
      bayar: (form.querySelector('input[name="bayar"]:checked') || {}).value
    };
    let valid = true;
    ["nama", "hp", "tipe", "alamat", "bayar"].forEach(f => setError(f, ""));

    if (getCart().length === 0) { showToast("Pesanan masih kosong"); return; }
    if (data.nama.length < 3) { setError("nama", "Nama minimal 3 huruf."); valid = false; }
    if (!/^08\d{8,11}$/.test(data.hp)) { setError("hp", "Nomor HP diawali 08, 10–13 digit."); valid = false; }
    if (!data.tipe) { setError("tipe", "Pilih tipe pesanan."); valid = false; }
    if (data.tipe === "delivery" && data.alamat.length < 10) { setError("alamat", "Tulis alamat lengkap (min. 10 karakter)."); valid = false; }
    if (!data.bayar) { setError("bayar", "Pilih metode bayar."); valid = false; }
    if (!valid) return;

    // Catat transaksi ke LocalStorage
    const cart = getCart();
    const trx = {
      kode: "TRX" + Date.now().toString().slice(-6),
      waktu: new Date().toLocaleString("id-ID"),
      pelanggan: data,
      items: cart.map(c => ({ nama: cariMenu(c.id).nama, harga: cariMenu(c.id).harga, qty: c.qty })),
      ...hitungTotal(cart, data.tipe)
    };
    const riwayat = Storage.get("riwayat", []);
    riwayat.unshift(trx);
    Storage.set("riwayat", riwayat);
    saveCart([]);
    form.reset();
    document.getElementById("alamatGroup").hidden = true;
    render();

    document.getElementById("strukIsi").innerHTML = `<h2>Pembayaran berhasil</h2>
      <p>Kode <strong>${trx.kode}</strong> · ${trx.waktu}</p>
      <p>${trx.items.map(i => `${i.qty}× ${i.nama}`).join("<br>")}</p>
      <p class="struk-total">Total ${rupiah(trx.total)} (${data.bayar})</p>`;
    document.getElementById("struk").showModal();
  });

  document.getElementById("tutupStruk").addEventListener("click", () => {
    document.getElementById("struk").close();
    location.href = "riwayat.html";
  });

  render();
}

// ---------- Halaman Riwayat ----------
function initHistory() {
  function render() {
    const riwayat = Storage.get("riwayat", []);
    let omzet = 0;
    let html = "";
    for (const t of riwayat) {
      omzet += t.total;
      html += `<article class="trx">
        <button class="trx-head">
          <span><strong>${t.kode}</strong> — ${t.pelanggan.nama}</span>
          <span>${rupiah(t.total)}</span>
        </button>
        <div class="trx-detail">
          <p>${t.waktu} · ${t.pelanggan.tipe} · ${t.pelanggan.bayar}</p>
          <ul>${t.items.map(i => `<li>${i.qty}× ${i.nama} — ${rupiah(i.harga * i.qty)}</li>`).join("")}</ul>
          <p>Subtotal ${rupiah(t.subtotal)}, diskon ${rupiah(t.diskon)}, ongkir ${rupiah(t.ongkir)}, pajak ${rupiah(t.pajak)}</p>
        </div>
      </article>`;
    }
    $("#historyList").html(html);
    $("#statJumlah").text(riwayat.length);
    $("#statOmzet").text(rupiah(omzet));
    $("#historyEmpty").prop("hidden", riwayat.length > 0);
  }

  // jQuery: buka/tutup detail transaksi
  $("#historyList").on("click", ".trx-head", function () {
    $(this).next(".trx-detail").slideToggle(200);
  });

  $("#hapusRiwayat").on("click", function () {
    if (confirm("Hapus semua riwayat transaksi?")) { Storage.set("riwayat", []); render(); }
  });
  render();
}

// ---------- Inisialisasi ----------
document.addEventListener("DOMContentLoaded", function () {
  updateBadge();
  // Animasi muncul saat di-scroll (IntersectionObserver)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".steps li, .section > h1, .section > h2, .stats").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  document.getElementById("navToggle").addEventListener("click", () => {
    document.getElementById("mainNav").classList.toggle("open");
  });

  switch (document.body.dataset.page) {
    case "home": initHome(); break;
    case "menu": initMenu(); break;
    case "cart": initCart(); break;
    case "hist": initHistory(); break;
  }
});
