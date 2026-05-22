// =============================
// DATA GLOBAL
// =============================
let dataBooking = [];
let userRole = "";
let currentUser = "";
let editingIndex = -1;
let indexPembayaranAktif = -1;

// =============================
// REGISTRASI & LOGIN
// =============================
function tampilkanRegistrasi() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("registerPage").classList.remove("hidden");
  document.body.classList.remove("login-active");
  document.body.classList.add("register-active");
}
function tampilkanLogin() {
  document.getElementById("registerPage").classList.add("hidden");
  document.getElementById("loginPage").style.display = "flex";
  document.body.classList.remove("register-active");
  document.body.classList.add("login-active");
}
function registerCustomer() {
  const user = document.getElementById("regUsername").value;
  const pass = document.getElementById("regPassword").value;
  const nama = document.getElementById("regNama").value;
  const nohp = document.getElementById("regNoHp").value;
  if (user && pass && nama && nohp) {
    localStorage.setItem("customerUser", user);
    localStorage.setItem("customerPass", pass);
    localStorage.setItem("customerNama", nama);
    localStorage.setItem("customerNoHp", nohp);
    alert("Registrasi berhasil! Silakan login.");
    tampilkanLogin();
  } else alert("Harap isi semua data!");
}
function login() {
  const user = document.getElementById("loginUsername").value;
  const pass = document.getElementById("loginPassword").value;
  const savedUser = localStorage.getItem("customerUser");
  const savedPass = localStorage.getItem("customerPass");

  if (user === "admin" && pass === "admin") {
    currentUser = "admin";
    startApp("admin");
    return;
  }
  if (user === "customer" && pass === "customer") {
    currentUser = "customer";
    startApp("customer");
    return;
  }
  if (user === savedUser && pass === savedPass) {
    currentUser = user;
    startApp("customer");
    return;
  }
  alert("Login gagal! Username atau password salah.");
}

// =============================
// STORAGE
// =============================
function simpanKeStorage() {
  localStorage.setItem("dataBooking", JSON.stringify(dataBooking));
}
function muatDariStorage() {
  const data = localStorage.getItem("dataBooking");
  dataBooking = data ? JSON.parse(data) : [];
  dataBooking = dataBooking.map((b) => ({
    nama: b.nama || "",
    nohp: b.nohp || "",
    tanggal: b.tanggal || "",
    jam: b.jam || "",
    durasi: Number(b.durasi) || 1,
    lapangan: b.lapangan || "Futsal",
    status: b.status || "Belum",
    total: Number(b.total) || 0,
    createdBy: b.createdBy || "admin",
  }));
}

// =============================
// DASHBOARD INTERAKTIF
// =============================
function updateDashboard() {
  const statsArea = document.getElementById("statsArea");
  const greetingDiv = document.getElementById("dynamicGreeting");
  if (!statsArea || !greetingDiv) return;

  const now = new Date();
  const hour = now.getHours();
  let salam = "Selamat Datang";
  if (hour < 11) salam = "🌅 Selamat Pagi";
  else if (hour < 15) salam = "☀️ Selamat Siang";
  else if (hour < 19) salam = "🌇 Selamat Sore";
  else salam = "🌙 Selamat Malam";

  let userDisplayName =
    currentUser === "admin"
      ? "Admin SiReLa"
      : localStorage.getItem("customerNama") || currentUser;
  if (
    userRole !== "admin" &&
    currentUser !== "admin" &&
    userDisplayName === currentUser
  ) {
    const storedNama = localStorage.getItem("customerNama");
    if (storedNama) userDisplayName = storedNama;
  }

  greetingDiv.innerHTML = `
    <div class="greeting-card">
      <div class="greeting-text">
        <h3>${salam}, ${userDisplayName}!</h3>
        <p>${
          userRole === "admin"
            ? "Kelola lapangan dan pantau pendapatan dengan mudah"
            : "Booking lapangan favoritmu sekarang juga"
        }</p>
      </div>
      <div class="greeting-badge">
        ${userRole === "admin" ? "👑 ADMIN" : "🏸 CUSTOMER"}
      </div>
    </div>
  `;

  if (userRole === "admin") {
    const totalBooking = dataBooking.length;
    const totalPendapatan = dataBooking.reduce(
      (sum, b) => sum + (b.total || 0),
      0,
    );
    const bookingHariIni = dataBooking.filter(
      (b) => b.tanggal === new Date().toISOString().slice(0, 10),
    ).length;
    const pendingPayments = dataBooking.filter(
      (b) => b.status !== "Lunas",
    ).length;
    statsArea.innerHTML = `
      <div class="stat-card"><div class="stat-icon">📋</div><div class="stat-value">${totalBooking}</div><div class="stat-label">Total Booking</div></div>
      <div class="stat-card"><div class="stat-icon">💰</div><div class="stat-value">Rp ${totalPendapatan.toLocaleString()}</div><div class="stat-label">Total Pendapatan</div></div>
      <div class="stat-card"><div class="stat-icon">📅</div><div class="stat-value">${bookingHariIni}</div><div class="stat-label">Booking Hari Ini</div></div>
      <div class="stat-card"><div class="stat-icon">⏳</div><div class="stat-value">${pendingPayments}</div><div class="stat-label">Pending Payment</div><div class="stat-sub">Belum Lunas / QRIS</div></div>
    `;
  } else if (userRole === "customer") {
    const myBookings = dataBooking.filter((b) => b.createdBy === currentUser);
    const totalBookingSaya = myBookings.length;
    const totalBayarSaya = myBookings.reduce(
      (sum, b) => sum + (b.total || 0),
      0,
    );
    const bookingLunas = myBookings.filter((b) => b.status === "Lunas").length;
    const bookingPending = myBookings.filter(
      (b) => b.status !== "Lunas",
    ).length;
    statsArea.innerHTML = `
      <div class="stat-card"><div class="stat-icon">🏸</div><div class="stat-value">${totalBookingSaya}</div><div class="stat-label">Total Booking Saya</div></div>
      <div class="stat-card"><div class="stat-icon">💳</div><div class="stat-value">Rp ${totalBayarSaya.toLocaleString()}</div><div class="stat-label">Total Pembayaran</div></div>
      <div class="stat-card"><div class="stat-icon">✅</div><div class="stat-value">${bookingLunas}</div><div class="stat-label">Lunas</div></div>
      <div class="stat-card"><div class="stat-icon">🕒</div><div class="stat-value">${bookingPending}</div><div class="stat-label">Menunggu Bayar</div></div>
    `;
  }
}

// =============================
// START APP
// =============================
function startApp(role) {
  userRole = role;
  muatDariStorage();
  renderData();
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("registerPage").classList.add("hidden");
  document.getElementById("header").classList.remove("hidden");
  document.getElementById("navbar").classList.remove("hidden");
  document.getElementById("mainContent").classList.remove("hidden");
  document.body.classList.remove("login-active", "register-active");

  const isAdmin = role === "admin";
  document.getElementById("admin-only-1").classList.toggle("hidden", !isAdmin);
  document.getElementById("admin-only-2").classList.toggle("hidden", !isAdmin);
  document.getElementById("admin-only-3").classList.toggle("hidden", !isAdmin);
  document
    .getElementById("customer-only-1")
    .classList.toggle("hidden", isAdmin);

  const btnBatal = document.getElementById("btnBatal");
  if (btnBatal) btnBatal.style.display = "none";

  showPage("beranda");
  updateDashboard();
}
function logout() {
  location.reload();
}
function showPage(id) {
  document
    .querySelectorAll("section")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  const navMenu = document.getElementById("navMenu");
  if (navMenu.classList.contains("active")) navMenu.classList.remove("active");
  if (id === "beranda") updateDashboard();
}

// =============================
// TAMBAH / EDIT BOOKING
// =============================
function tambahBooking(e) {
  e.preventDefault();
  const nama = document.getElementById("nama").value;
  const nohp = document.getElementById("nohp").value;
  const tanggal = document.getElementById("tanggal").value;
  const jam = document.getElementById("jam").value;
  const durasi = parseInt(document.getElementById("durasi").value);
  const lapangan = document.getElementById("lapangan").value;
  const status = document.getElementById("status").value;
  const hargaMap = {
    Futsal: 200000,
    Bola: 500000,
    Badminton: 75000,
    Basket: 300000,
    Padel: 500000,
    Voli: 250000,
  };
  const total = durasi * hargaMap[lapangan];
  const conflict = dataBooking.some(
    (b) => b.lapangan === lapangan && b.tanggal === tanggal && b.jam === jam,
  );
  if (conflict) {
    alert("Lapangan sudah dipesan pada tanggal dan jam tersebut!");
    return;
  }
  const booking = {
    nama,
    nohp,
    tanggal,
    jam,
    durasi,
    lapangan,
    status,
    total,
    createdBy: currentUser,
  };
  if (editingIndex >= 0) {
    dataBooking[editingIndex] = booking;
    editingIndex = -1;
  } else {
    dataBooking.push(booking);
  }
  renderData();
  simpanKeStorage();
  alert("Booking berhasil!");
  e.target.reset();
  const btnBatal = document.getElementById("btnBatal");
  if (btnBatal) btnBatal.style.display = "none";
  if (userRole === "customer") showPage("bookingSaya");
  else showPage("booking");
}
function editBooking(index) {
  const b = dataBooking[index];
  document.getElementById("nama").value = b.nama;
  document.getElementById("nohp").value = b.nohp;
  document.getElementById("tanggal").value = b.tanggal;
  document.getElementById("jam").value = b.jam;
  document.getElementById("durasi").value = b.durasi;
  document.getElementById("lapangan").value = b.lapangan;
  document.getElementById("status").value = b.status;
  editingIndex = index;
  showPage("reservasi");
  const btnBatal = document.getElementById("btnBatal");
  if (btnBatal) btnBatal.style.display = "block";
}
function cancelEdit() {
  document.getElementById("nama").value = "";
  document.getElementById("nohp").value = "";
  document.getElementById("tanggal").value = "";
  document.getElementById("jam").value = "";
  document.getElementById("durasi").value = "";
  document.getElementById("lapangan").value = "Futsal";
  document.getElementById("status").value = "Belum";
  editingIndex = -1;
  const btnBatal = document.getElementById("btnBatal");
  if (btnBatal) btnBatal.style.display = "none";
  if (userRole === "admin") showPage("booking");
  else showPage("bookingSaya");
}

// =============================
// QRIS POPUP
// =============================
function bukaQris(index) {
  indexPembayaranAktif = index;
  document.getElementById("qrisPopup").classList.remove("hidden");
}
function tutupQris() {
  document.getElementById("qrisPopup").classList.add("hidden");
}
function validasiQris() {
  if (indexPembayaranAktif >= 0) {
    dataBooking[indexPembayaranAktif].status = "Lunas";
    simpanKeStorage();
    renderData();
    alert("Pembayaran QRIS berhasil divalidasi!");
  }
  tutupQris();
}

// =============================
// RENDER DATA
// =============================
function renderData() {
  const tb = document.getElementById("tabelBooking");
  const tp = document.getElementById("tabelPembayaran");
  const tl = document.getElementById("tabelLaporan");
  const tbs = document.getElementById("tabelBookingSaya");
  tb.innerHTML = `</table><th>No</th><th>Nama</th><th>No HP</th><th>Tanggal</th><th>Jam</th><th>Durasi</th><th>Lapangan</th><th>Status</th><th>Dibuat oleh</th><th>Aksi</th></tr>`;
  tp.innerHTML = `<tr><th>No</th><th>Nama</th><th>Lapangan</th><th>Status</th><th>Aksi</th></tr>`;
  tl.innerHTML = `<table><th>No</th><th>Nama</th><th>Lapangan</th><th>Durasi</th><th>Total</th><th>Tanggal</th></tr>`;
  if (tbs)
    tbs.innerHTML = `<tr><th>No</th><th>Lapangan</th><th>Tanggal</th><th>Jam</th><th>Durasi</th><th>Status</th><th>Aksi</th></tr>`;

  dataBooking.forEach((b, i) => {
    const aksiAdmin =
      userRole === "admin"
        ? `<div class="aksi-vertikal"><button class="edit-btn" onclick="editBooking(${i})">Edit</button><button class="delete-btn" onclick="hapusBooking(${i})">Hapus</button></div>`
        : "-";
    tb.innerHTML += `<tr>
        <td>${i + 1}</td>
        <td>${b.nama}</td>
        <td>${b.nohp}</td>
        <td>${b.tanggal}</td>
        <td>${b.jam}</td>
        <td>${b.durasi}</td>
        <td>${b.lapangan}</td>
        <td>${b.status}</td>
        <td>${b.createdBy || "-"}</td>
        <td>${aksiAdmin}</td>
      </tr>`;

    let buttonBayar = "";
    if (b.status === "Qris")
      buttonBayar = `<button class="btn-qris" onclick="bukaQris(${i})">Bayar QRIS</button>`;
    else if (b.status === "Belum")
      buttonBayar = `<button class="btn-lunas" onclick="ubahStatus(${i})">Tandai Lunas</button>`;
    else if (b.status === "Lunas")
      buttonBayar = `<button class="btn-cetak" onclick="cetakStruk(${i})">Cetak Struk</button>`;

    tp.innerHTML += `<tr>
        <td>${i + 1}</td>
        <td>${b.nama}</td>
        <td>${b.lapangan}</td>
        <td>${b.status}</td>
        <td>${buttonBayar}</td>
      </tr>`;
    tl.innerHTML += `<tr>
        <td>${i + 1}</td>
        <td>${b.nama}</td>
        <td>${b.lapangan}</td>
        <td>${b.durasi}</td>
        <td>Rp ${(b.total || 0).toLocaleString()}</td>
        <td>${b.tanggal}</td>
      </tr>`;

    if (userRole === "customer" && b.createdBy === currentUser) {
      let customerAksi = "";
      if (b.status === "Qris")
        customerAksi = `<button class="btn-qris" onclick="bukaQris(${i})">Bayar QRIS</button>`;
      else if (b.status === "Belum")
        customerAksi = `<button class="btn-lunas" onclick="ubahStatus(${i})">Bayar Langsung</button>`;
      else if (b.status === "Lunas")
        customerAksi = `<button class="btn-cetak" onclick="cetakStruk(${i})">Cetak Struk</button>`;
      tbs.innerHTML += `<tr>
          <td>${i + 1}</td>
          <td>${b.lapangan}</td>
          <td>${b.tanggal}</td>
          <td>${b.jam}</td>
          <td>${b.durasi}</td>
          <td>${b.status}</td>
          <td>${customerAksi}</td>
        </tr>`;
    }
  });
  hitungLaporan();
  if (document.getElementById("beranda").classList.contains("active"))
    updateDashboard();
}

function ubahStatus(index) {
  dataBooking[index].status = "Lunas";
  simpanKeStorage();
  renderData();
  alert("Status berhasil diubah menjadi Lunas");
}

// ========== CETAK STRUK ==========
function cetakStruk(index) {
  const b = dataBooking[index];
  document.getElementById("receiptId").innerText =
    "#" + Math.floor(10000 + Math.random() * 90000);
  document.getElementById("receiptDate").innerText = new Date().toLocaleString(
    "id-ID",
  );
  document.getElementById("receiptName").innerText = b.nama;
  document.getElementById("receiptPhone").innerText = b.nohp;
  document.getElementById("receiptField").innerText = b.lapangan;
  document.getElementById("receiptPlayDate").innerText = b.tanggal;
  document.getElementById("receiptTime").innerText = b.jam;
  document.getElementById("receiptDuration").innerText = b.durasi + " Jam";
  document.getElementById("receiptTotal").innerText =
    "Rp " + (b.total || 0).toLocaleString();

  const printDiv = document.getElementById("printReceipt");
  printDiv.style.display = "block";
  document.body.classList.add("printing-receipt");
  window.print();
  document.body.classList.remove("printing-receipt");
  printDiv.style.display = "none";
}

// ========== CETAK LAPORAN (DIPERBAIKI) ==========
function cetakLaporan() {
  const bulanSelect = document.getElementById("bulanLaporan");
  const bulan = bulanSelect.value;
  const bulanNama = bulanSelect.options[bulanSelect.selectedIndex].text;

  // Filter data berdasarkan bulan
  let filtered = [];
  if (bulan === "all") {
    filtered = [...dataBooking];
  } else {
    filtered = dataBooking.filter((b) => {
      if (!b.tanggal) return false;
      const date = new Date(b.tanggal);
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      return month === bulan;
    });
  }

  // Hitung total
  const total = filtered.reduce((sum, b) => sum + (b.total || 0), 0);

  // Bangun HTML laporan dengan style inline agar rapi saat print
  let html = `
    <style>
      #printReport table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      #printReport th, #printReport td {
        border: 1px solid #000;
        padding: 8px;
        text-align: left;
        vertical-align: top;
      }
      #printReport th {
        background-color: #f2f2f2;
        font-weight: bold;
      }
      #printReport h2 {
        text-align: center;
        margin-bottom: 10px;
      }
      #printReport .periode {
        text-align: center;
        margin-bottom: 20px;
      }
      #printReport .total {
        text-align: right;
        margin-top: 20px;
        font-size: 16px;
        font-weight: bold;
      }
    </style>
    <h2>Laporan Pendapatan SiReLa</h2>
    <p class="periode">Periode: ${
      bulan === "all" ? "Semua Bulan" : bulanNama
    }</p>
    <table>
      <thead>
        <tr><th>No</th><th>Nama</th><th>Lapangan</th><th>Durasi (jam)</th><th>Total</th><th>Tanggal Main</th></tr>
      </thead>
      <tbody>
  `;

  filtered.forEach((b, i) => {
    html += `
      <tr>
        <td>${i + 1}</td>
        <td>${b.nama || "-"}</td>
        <td>${b.lapangan || "-"}</td>
        <td>${b.durasi || 0}</td>
        <td>Rp ${(b.total || 0).toLocaleString()}</td>
        <td>${b.tanggal || "-"}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
    <div class="total">Total Pendapatan: Rp ${total.toLocaleString()}</div>
  `;

  // Isi ke dalam elemen printReport
  const printDiv = document.getElementById("printReport");
  printDiv.innerHTML = html;
  printDiv.style.display = "block";

  // Cetak
  document.body.classList.add("printing-report");
  window.print();
  document.body.classList.remove("printing-report");
  printDiv.style.display = "none";
}

// ========== HAPUS BOOKING ==========
function hapusBooking(index) {
  if (confirm("Yakin ingin menghapus booking?")) {
    dataBooking.splice(index, 1);
    simpanKeStorage();
    renderData();
  }
}

// ========== HITUNG LAPORAN DI HALAMAN ==========
function hitungLaporan() {
  const bulan = document.getElementById("bulanLaporan").value;
  let filtered =
    bulan === "all"
      ? dataBooking
      : dataBooking.filter(
          (b) =>
            (new Date(b.tanggal).getMonth() + 1).toString().padStart(2, "0") ===
            bulan,
        );
  let total = filtered.reduce((sum, b) => sum + (b.total || 0), 0);
  document.getElementById("totalUang").innerText =
    "Rp " + total.toLocaleString();
}

// ========== POPUP LAPANGAN ==========
function bukaPopup(judul, gambar, isi) {
  const modal = document.getElementById("popupModal");
  document.getElementById("popupImg").src = gambar;
  document.getElementById("popupTitle").innerText = "Lapangan " + judul;
  document.getElementById("popupText").innerText = isi;
  modal.classList.add("active");
}
function tutupPopup() {
  document.getElementById("popupModal").classList.remove("active");
}
window.onclick = function (e) {
  const modal = document.getElementById("popupModal");
  if (e.target === modal) modal.classList.remove("active");
};

// ========== HAMBURGER MENU & INITIAL STATE ==========
document.addEventListener("DOMContentLoaded", function () {
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", (e) => {
      e.stopPropagation();
      navMenu.classList.toggle("active");
    });
    navMenu
      .querySelectorAll("a")
      .forEach((link) =>
        link.addEventListener("click", () =>
          navMenu.classList.remove("active"),
        ),
      );
    document.addEventListener("click", function (event) {
      if (!navMenu.contains(event.target) && !hamburger.contains(event.target))
        navMenu.classList.remove("active");
    });
  }
  document.body.classList.add("login-active");
});
