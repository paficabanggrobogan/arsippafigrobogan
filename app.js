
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

// Tanggal hari ini
document.getElementById("todayDate").textContent =
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());

// Navigasi antarmodul
function bukaHalaman(page) {
  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const dashboard = document.getElementById("page-dashboard");
  const generic = document.getElementById("page-generic");

  if (page === "dashboard") {
    dashboard.classList.remove("hidden");
    generic.classList.add("hidden");
  } else {
    dashboard.classList.add("hidden");
    generic.classList.remove("hidden");
    document.getElementById("genericTitle").textContent = pageNames[page] || "Modul Arsip";
    document.getElementById("genericDescription").textContent =
      "Pengelolaan " + (pageNames[page] || "arsip") + " PAFI Grobogan.";
  }

  document.getElementById("pageTitle").textContent = pageNames[page] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => bukaHalaman(button.dataset.page));
});

// Tombol menu pada perangkat mobile
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// Tahap awal: login belum dihubungkan ke backend.
// Integrasi autentikasi akan dilakukan pada tahap berikutnya.
loginForm.addEventListener("submit", event => {
  event.preventDefault();

  loginMessage.textContent =
    "Koneksi backend belum dipasang. Tahap berikutnya adalah menghubungkan login ke Apps Script.";
  loginMessage.style.color = "#b45309";
});

document.getElementById("logoutButton").addEventListener("click", () => {
  appPage.classList.add("hidden");
  loginPage.classList.remove("hidden");
  loginForm.reset();
  loginMessage.textContent = "";
  bukaHalaman("dashboard");
});
