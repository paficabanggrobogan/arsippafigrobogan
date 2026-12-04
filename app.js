
/* =========================================
   ARSIP DIGITAL PAFI GROBOGAN
   INTEGRASI LOGIN DENGAN GOOGLE APPS SCRIPT
========================================= */

const API_URL = "https://script.google.com/macros/s/AKfycbxatnGXfV-qk6bFuSW4GtbEDvPIo8yyp22fVIHjIfXrssg1AAmVpNvx6KvMwBF3er182g/exec";

const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");
const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

const pageNames = {
  dashboard: "Dashboard",
  "surat-masuk": "Surat Masuk",
  "surat-keluar": "Surat Keluar",
  "surat-mandat": "Surat Mandat",
  "surat-tugas": "Surat Tugas",
  "surat-keterangan": "Surat Keterangan",
  "surat-keputusan": "Surat Keputusan",
  pengguna: "Manajemen Pengguna",
  log: "Log Aktivitas"
};

// =========================================
// TANGGAL HARI INI
// =========================================

document.getElementById("todayDate").textContent =
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());

// =========================================
// KOMUNIKASI API
// =========================================

async function panggilAPI(payload) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payload),
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error("Server API memberikan respons " + response.status);
  }

  return await response.json();
}

// =========================================
// TAMPILAN LOGIN DAN APLIKASI
// =========================================

function tampilkanAplikasi(pengguna) {
  loginPage.classList.add("hidden");
  appPage.classList.remove("hidden");

  loginMessage.textContent = "";

  bukaHalaman("dashboard");

  console.log("Pengguna berhasil masuk:", pengguna.nama);
}

function tampilkanLogin() {
  appPage.classList.add("hidden");
  loginPage.classList.remove("hidden");

  loginForm.reset();
  loginMessage.textContent = "";
}

// =========================================
// LOGIN
// =========================================

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = loginForm.querySelector(
    '[name="email"]'
  )?.value.trim();

  const password = loginForm.querySelector(
    '[name="password"]'
  )?.value;

  if (!email || !password) {
    loginMessage.textContent = "Email dan password wajib diisi.";
    loginMessage.style.color = "#dc2626";
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "MEMERIKSA...";
  loginMessage.textContent = "Menghubungkan ke server...";

  try {
    const hasil = await panggilAPI({
      action: "login",
      email: email,
      password: password
    });

    if (!hasil.sukses || !hasil.data?.berhasil) {
      throw new Error(
        hasil.pesan || "Email atau password tidak valid."
      );
    }

    const data = hasil.data;

    // Simpan token dan profil sesi
    sessionStorage.setItem("PAFI_TOKEN", data.token);
    sessionStorage.setItem(
      "PAFI_USER",
      JSON.stringify(data.pengguna)
    );

    tampilkanAplikasi(data.pengguna);

  } catch (error) {
    console.error("Kesalahan login:", error);

    loginMessage.textContent =
      error.message.includes("Failed to fetch")
        ? "Koneksi API gagal atau diblokir oleh kebijakan CORS. Perlu pemeriksaan jalur komunikasi server."
        : error.message;

    loginMessage.style.color = "#dc2626";

  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "MASUK";
  }
});

// =========================================
// NAVIGASI ANTARMODUL
// =========================================


function bukaHalaman(page) {
  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const dashboard = document.getElementById("page-dashboard");
  const suratMasuk = document.getElementById("page-surat-masuk");
  const generic = document.getElementById("page-generic");

  dashboard.classList.add("hidden");
  suratMasuk.classList.add("hidden");
  generic.classList.add("hidden");

  if (page === "dashboard") {
    dashboard.classList.remove("hidden");
  } else if (page === "surat-masuk") {
    suratMasuk.classList.remove("hidden");
    muatSuratMasuk();
  } else {
    generic.classList.remove("hidden");

    document.getElementById("genericTitle").textContent =
      pageNames[page] || "Modul Arsip";

    document.getElementById("genericDescription").textContent =
      "Pengelolaan " + (pageNames[page] || "arsip") +
      " PAFI Grobogan.";
  }

  document.getElementById("pageTitle").textContent =
    pageNames[page] || "Dashboard";

  document.getElementById("sidebar").classList.remove("open");
}

// =========================================
// MENU MOBILE
// =========================================

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// =========================================
// LOGOUT
// =========================================

document.getElementById("logoutButton").addEventListener(
  "click",
  async () => {
    const token = sessionStorage.getItem("PAFI_TOKEN");

    try {
      if (token) {
        await panggilAPI({
          action: "logout",
          token: token
        });
      }
    } catch (error) {
      console.error("Logout server gagal:", error);
    } finally {
      sessionStorage.removeItem("PAFI_TOKEN");
      sessionStorage.removeItem("PAFI_USER");
      tampilkanLogin();
      bukaHalaman("dashboard");
    }
  }
);

// =========================================
// PEMULIHAN TAMPILAN SESI
// =========================================

(function pulihkanTampilanSesi() {
  const token = sessionStorage.getItem("PAFI_TOKEN");
  const pengguna = sessionStorage.getItem("PAFI_USER");

  if (token && pengguna) {
    try {
      tampilkanAplikasi(JSON.parse(pengguna));
    } catch (error) {
      sessionStorage.removeItem("PAFI_TOKEN");
      sessionStorage.removeItem("PAFI_USER");
      tampilkanLogin();
    }
  } else {
    tampilkanLogin();
  }
})();
