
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

let penggunaAktif = null;

const pageNames = {
  dashboard: "Dashboard",
  "surat-masuk": "Surat Masuk",
  "surat-keluar": "Surat Keluar",
  "surat-mandat": "Surat Mandat",
  "surat-tugas": "Surat Tugas",
  "surat-keterangan": "Surat Keterangan",
  "surat-keputusan": "Surat Keputusan",
  "peraturan-organisasi": "Peraturan Organisasi",
  "perjanjian-kerjasama": "Perjanjian Kerja Sama",
  "berita-acara": "Berita Acara",
  pengguna: "Manajemen Pengguna",
  log: "Log Aktivitas",
  "akun-saya": "Akun Saya"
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

  penggunaAktif = pengguna;

  sessionStorage.setItem(
    "PAFI_USER",
    JSON.stringify(pengguna)
  );

  document.getElementById("userName").textContent =
    pengguna.nama || "Pengguna";

  document.getElementById("userRole").textContent =
    pengguna.role || "VIEWER";

  terapkanHakAksesRole();

  bukaHalaman("dashboard");

  console.log(
    "Pengguna berhasil masuk:",
    pengguna.nama,
    pengguna.role
  );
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
  const role = String(
    penggunaAktif?.role || ""
  ).toUpperCase();

  // Manajemen Pengguna hanya untuk SUPERADMIN.
  if (page === "pengguna" && role !== "SUPERADMIN") {
    alert("Manajemen Pengguna hanya dapat diakses SUPERADMIN.");
    page = "dashboard";
  }

  // Sembunyikan seluruh halaman.
  document.querySelectorAll(".page-section").forEach(el => {
    el.classList.add("hidden");
  });

  // Tampilkan halaman yang dipilih.
  const halaman = document.getElementById("page-" + page);
  const generic = document.getElementById("page-generic");

  if (halaman) {
    halaman.classList.remove("hidden");
  } else {
    generic?.classList.remove("hidden");
  }

  // Judul halaman.
  const judul = pageNames[page] || "Modul Arsip";
  document.getElementById("pageTitle").textContent = judul;

  if (!halaman) {
    document.getElementById("genericTitle").textContent = judul;
    document.getElementById("genericDescription").textContent =
      "Halaman pengelolaan " + judul + " PAFI Grobogan.";
  }

  // Menu aktif.
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  // Muat data sesuai halaman.
  if (page === "dashboard") muatDashboard();
  if (page === "surat-masuk") muatSuratMasuk();
  if (page === "surat-keluar") muatSuratKeluar();
  if (page === "surat-mandat") muatSuratMandat();
  if (page === "surat-tugas") muatSuratTugas();
  if (page === "surat-keterangan") muatSuratKeterangan();
  if (page === "surat-keputusan") muatSuratKeputusan();
  if (page === "peraturan-organisasi") muatPeraturanOrganisasi();
  if (page === "perjanjian-kerjasama") muatPKS();
  if (page === "berita-acara") muatBeritaAcara();
  if (page === "akun-saya") muatDaftarResetPassword();

  if (page === "pengguna") {
    muatDaftarPengguna();
  }

  // Tutup sidebar pada tampilan HP.
  document.getElementById("sidebar")?.classList.remove("open");
}

// =========================================
// EVENT KLIK MENU SIDEBAR
// =========================================

document.querySelectorAll(".nav-link").forEach(menu => {
  menu.addEventListener("click", event => {
    event.preventDefault();

    const halaman = menu.dataset.page;

    if (halaman) {
      bukaHalaman(halaman);
    }
  });
});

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


/* =========================================
   MODUL SURAT MASUK
========================================= */

let daftarSuratMasuk = [];

function tokenAktif() {
  return sessionStorage.getItem("PAFI_TOKEN");
}

async function panggilAPIAutentikasi(payload) {
  const token = tokenAktif();

  if (!token) {
    throw new Error("Sesi berakhir. Silakan login kembali.");
  }

  const hasil = await panggilAPI({
    ...payload,
    token: token
  });

  if (!hasil.sukses) {
    throw new Error(hasil.pesan || "Permintaan gagal.");
  }

  return hasil.data;
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

function escapeHTML(nilai) {
  return String(nilai ?? "").replace(/[&<>"']/g, karakter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[karakter]);
}

async function muatSuratMasuk() {
  const tbody = document.getElementById("tabelSuratMasuk");
  const status = document.getElementById("statusSuratMasuk");

  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="8" class="empty-cell">Memuat data surat...</td></tr>';

  try {
    const filter = {
      keyword: document.getElementById("cariSuratMasuk").value.trim(),
      tahun: document.getElementById("filterTahunSurat").value,
      bulan: document.getElementById("filterBulanSurat").value
    };

    const hasil = await panggilAPIAutentikasi({
      action: "getSuratMasuk",
      filter: filter
    });

    daftarSuratMasuk = Array.isArray(hasil) ? hasil : [];

    tampilkanTabelSuratMasuk();
    isiFilterTahun();

    status.textContent =
      "Ditemukan " + daftarSuratMasuk.length + " arsip surat masuk.";

  } catch (error) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="empty-cell">' +
      escapeHTML(error.message) +
      '</td></tr>';

    status.textContent = "Gagal mengambil data surat.";
  }
}

function tampilkanTabelSuratMasuk() {
  const tbody = document.getElementById("tabelSuratMasuk");
  const tahunIni = String(new Date().getFullYear());

  document.getElementById("jumlahSuratMasuk").textContent =
    daftarSuratMasuk.length;

  document.getElementById("jumlahSuratTahunIni").textContent =
    daftarSuratMasuk.filter(item =>
      String(item.tanggalDiterima || "").startsWith(tahunIni)
    ).length;

  if (!daftarSuratMasuk.length) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="empty-cell">Belum ada arsip surat masuk.</td></tr>';
    return;
  }

  tbody.innerHTML = daftarSuratMasuk.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td><strong>${escapeHTML(item.noAgenda)}</strong></td>
      <td>${escapeHTML(item.nomorSurat)}</td>
      <td>${escapeHTML(item.tanggalDiterima)}</td>
      <td>${escapeHTML(item.pengirim)}</td>
      <td>${escapeHTML(item.perihal)}</td>
      <td><span class="status-surat">${escapeHTML(item.status)}</span></td>
      <td>
        <div class="aksi-surat">
          <button data-aksi="detail" data-id="${escapeHTML(item.idSurat)}">Detail</button>
          <button data-aksi="edit" data-id="${escapeHTML(item.idSurat)}">Edit</button>
          <button class="hapus" data-aksi="hapus" data-id="${escapeHTML(item.idSurat)}">Arsipkan</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function isiFilterTahun() {
  const select = document.getElementById("filterTahunSurat");
  const nilaiLama = select.value;

  const tahun = [...new Set(
    daftarSuratMasuk
      .map(item => String(item.tanggalDiterima || "").substring(0, 4))
      .filter(Boolean)
  )].sort().reverse();

  select.innerHTML =
    '<option value="">Semua Tahun</option>' +
    tahun.map(item =>
      `<option value="${escapeHTML(item)}">${escapeHTML(item)}</option>`
    ).join("");

  select.value = nilaiLama;
}

function bukaFormSurat() {
  document.getElementById("formSuratMasuk").reset();
  document.getElementById("idSuratEdit").value = "";
  document.getElementById("judulFormSurat").textContent = "Tambah Surat Masuk";
  document.getElementById("pesanFormSurat").textContent = "";
  document.getElementById("smInfoFile").textContent =
    "Pilih file PDF surat asli.";
  document.getElementById("smFile").required = true;
  document.getElementById("modalSuratMasuk").classList.remove("hidden");
}

function tutupFormSurat() {
  document.getElementById("modalSuratMasuk").classList.add("hidden");
}

async function fileKeBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const hasil = String(reader.result);
      resolve(hasil.substring(hasil.indexOf(",") + 1));
    };

    reader.onerror = () => reject(new Error("Gagal membaca file PDF."));
    reader.readAsDataURL(file);
  });
}

async function simpanFormSurat(event) {
  event.preventDefault();

  const tombol = document.getElementById("simpanSurat");
  const pesan = document.getElementById("pesanFormSurat");
  const file = document.getElementById("smFile").files[0];
  const idSurat = document.getElementById("idSuratEdit").value;

  if (!idSurat && !file) {
    pesan.textContent = "Pilih dokumen PDF terlebih dahulu.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (file) {
    if (file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")) {
      pesan.textContent = "Dokumen harus berformat PDF.";
      pesan.style.color = "#dc2626";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      pesan.textContent = "Ukuran PDF maksimal 10 MB.";
      pesan.style.color = "#dc2626";
      return;
    }
  }

  tombol.disabled = true;
  tombol.textContent = "Menyimpan...";
  pesan.textContent = "Sedang mengirim data dan dokumen...";
  pesan.style.color = "#1769aa";

  try {
    const data = {
      idSurat: idSurat,
      nomorSurat: document.getElementById("smNomorSurat").value.trim(),
      tanggalSurat: document.getElementById("smTanggalSurat").value,
      tanggalDiterima: document.getElementById("smTanggalDiterima").value,
      pengirim: document.getElementById("smPengirim").value.trim(),
      perihal: document.getElementById("smPerihal").value.trim(),
      keterangan: document.getElementById("smKeterangan").value.trim()
    };

    if (file) {
      data.file = {
        name: file.name,
        mimeType: file.type || "application/pdf",
        base64: await fileKeBase64(file)
      };
    }

    const hasil = await panggilAPIAutentikasi({
      action: idSurat ? "updateSuratMasuk" : "saveSuratMasuk",
      data: data
    });

    pesan.textContent = hasil.pesan || "Berhasil disimpan.";
    pesan.style.color = "#15803d";

    await muatSuratMasuk();

    setTimeout(tutupFormSurat, 700);

  } catch (error) {
    pesan.textContent = error.message;
    pesan.style.color = "#dc2626";

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Simpan Surat";
  }
}

async function editSuratMasuk(id) {
  try {
    const item = await panggilAPIAutentikasi({
      action: "getDetailSuratMasuk",
      idSurat: id
    });

    document.getElementById("idSuratEdit").value = item.idSurat;
    document.getElementById("smNomorSurat").value = item.nomorSurat || "";
    document.getElementById("smTanggalSurat").value = item.tanggalSurat || "";
    document.getElementById("smTanggalDiterima").value = item.tanggalDiterima || "";
    document.getElementById("smPengirim").value = item.pengirim || "";
    document.getElementById("smPerihal").value = item.perihal || "";
    document.getElementById("smKeterangan").value = item.keterangan || "";

    document.getElementById("judulFormSurat").textContent = "Edit Surat Masuk";
    document.getElementById("smFile").required = false;
    document.getElementById("smInfoFile").textContent =
      "Kosongkan jika ingin mempertahankan PDF lama.";

    document.getElementById("pesanFormSurat").textContent = "";
    document.getElementById("modalSuratMasuk").classList.remove("hidden");

  } catch (error) {
    alert("Gagal mengambil detail surat: " + error.message);
  }
}

async function detailSuratMasuk(id) {
  try {
    const item = await panggilAPIAutentikasi({
      action: "getDetailSuratMasuk",
      idSurat: id
    });

    const pilihan = confirm(
      "Nomor Agenda: " + item.noAgenda +
      "\nNomor Surat: " + item.nomorSurat +
      "\nTanggal Surat: " + item.tanggalSurat +
      "\nTanggal Diterima: " + item.tanggalDiterima +
      "\nPengirim: " + item.pengirim +
      "\nPerihal: " + item.perihal +
      "\nKeterangan: " + (item.keterangan || "-") +
      "\n\nTekan OK untuk membuka dokumen PDF."
    );

    if (pilihan && item.fileId) {
      await bukaPdfArsipTerproteksi(
  "SURAT_MASUK",
  item.idSurat,
  item.fileId
);
    }
  } catch (error) {
    alert("Gagal membuka surat: " + error.message);
  }
}

async function arsipkanSuratMasuk(id) {
  if (!confirm("Apakah Anda yakin ingin mengarsipkan surat ini?")) return;

  try {
    const hasil = await panggilAPIAutentikasi({
      action: "deleteSuratMasuk",
      idSurat: id
    });

    alert(hasil.pesan || "Surat berhasil diarsipkan.");
    await muatSuratMasuk();

  } catch (error) {
    alert("Gagal mengarsipkan surat: " + error.message);
  }
}

// =========================================
// EVENT HALAMAN SURAT MASUK
// =========================================

document.getElementById("btnTambahSurat")
  .addEventListener("click", bukaFormSurat);

document.getElementById("tutupModalSurat")
  .addEventListener("click", tutupFormSurat);

document.getElementById("batalSurat")
  .addEventListener("click", tutupFormSurat);

document.getElementById("formSuratMasuk")
  .addEventListener("submit", simpanFormSurat);

document.getElementById("btnRefreshSurat")
  .addEventListener("click", muatSuratMasuk);

document.getElementById("cariSuratMasuk")
  .addEventListener("input", muatSuratMasuk);

document.getElementById("filterTahunSurat")
  .addEventListener("change", muatSuratMasuk);

document.getElementById("filterBulanSurat")
  .addEventListener("change", muatSuratMasuk);

document.getElementById("tabelSuratMasuk")
  .addEventListener("click", event => {
    const tombol = event.target.closest("button[data-aksi]");
    if (!tombol) return;

    const id = tombol.dataset.id;
    const aksi = tombol.dataset.aksi;

    if (aksi === "detail") detailSuratMasuk(id);
    if (aksi === "edit") editSuratMasuk(id);
    if (aksi === "hapus") arsipkanSuratMasuk(id);
  });


/* =========================================
   DASHBOARD DINAMIS - FRONTEND
========================================= */


async function muatDashboard() {
  const status = document.getElementById("statusDashboard");
  const pilihTahun = document.getElementById("pilihTahunGrafik");

  if (status) {
    status.textContent = "Memperbarui data dashboard...";
  }

  try {
    const tahunDipilih = pilihTahun
      ? pilihTahun.value
      : "";

    const data = await panggilAPIAutentikasi({
      action: "getDashboardData",
      tahun: tahunDipilih
    });

    // Isi pilihan tahun dari data yang tersedia
    if (pilihTahun) {
      const tahunLama = String(data.tahun);

      const daftarTahun = data.tahunTersedia || [data.tahun];

      pilihTahun.innerHTML = daftarTahun.map(tahun => `
        <option value="${tahun}">${tahun}</option>
      `).join("");

      pilihTahun.value = tahunLama;
    }

    tampilkanStatistikDashboard(data);
    tampilkanGrafikDashboard(data);
    tampilkanArsipTerbaru(data.arsipTerbaru || []);
    tampilkanAktivitasTerbaru(data.aktivitasTerbaru || []);

    if (status) {
      status.textContent = "Data dashboard berhasil diperbarui.";
    }

  } catch (error) {
    console.error("Gagal memuat dashboard:", error);

    if (status) {
      status.textContent = "Gagal memuat dashboard: " + error.message;
    }
  }
}

// -----------------------------------------
// KARTU STATISTIK
// -----------------------------------------


function tampilkanStatistikDashboard(data) {
  const statistik = data.statistik || {};

  document.getElementById("totalArsip").textContent =
    statistik.totalArsip ?? 0;

  document.getElementById("totalArsipTahunIni").textContent =
    statistik.arsipTahunIni ?? 0;

  document.getElementById("totalJenisArsip").textContent =
    statistik.jenisArsip ?? 0;

  document.getElementById("totalPengguna").textContent =
    statistik.pengguna ?? 0;

  // Tampilkan rekap setiap jenis arsip.
  const tbody = document.getElementById(
    "tabelRekapJenisArsip"
  );

  const daftar = data.rekapJenis || [];

  if (!tbody) return;

  if (!daftar.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="empty-cell">
          Belum ada data rekap arsip.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = daftar.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nama)}</td>
      <td><strong>${Number(item.jumlah || 0)}</strong></td>
    </tr>
  `).join("");
}


// -----------------------------------------
// GRAFIK SURAT PER BULAN
// -----------------------------------------

function tampilkanGrafikDashboard(data) {
  const grafik = data.grafik || {};
  const container = document.getElementById(
    "grafikSuratDashboard"
  );

  const label = grafik.label || [];
  const masuk = grafik.suratMasuk || [];
  const keluar = grafik.suratKeluar || [];

  const nilaiTertinggi = Math.max(
    1,
    ...masuk,
    ...keluar
  );

  container.innerHTML = label.map((bulan, index) => {
    const nilaiMasuk = Number(masuk[index] || 0);
    const nilaiKeluar = Number(keluar[index] || 0);

    const tinggiMasuk = nilaiMasuk
      ? Math.max(3, nilaiMasuk / nilaiTertinggi * 145)
      : 0;

    const tinggiKeluar = nilaiKeluar
      ? Math.max(3, nilaiKeluar / nilaiTertinggi * 145)
      : 0;

    return `
      <div class="grafik-bulan">
        <div class="grafik-kolom">
          <div
            class="grafik-bar masuk"
            style="height:${tinggiMasuk}px"
            title="Surat Masuk: ${nilaiMasuk}">
          </div>

          <div
            class="grafik-bar keluar"
            style="height:${tinggiKeluar}px"
            title="Surat Keluar: ${nilaiKeluar}">
          </div>
        </div>

        <span class="grafik-label">
          ${escapeHTML(bulan)}
        </span>
      </div>
    `;
  }).join("");
}


// -----------------------------------------
// ARSIP SURAT TERBARU
// -----------------------------------------
function tampilkanArsipTerbaru(data) {
  const container = document.getElementById(
    "daftarArsipTerbaru"
  );

  if (!data.length) {
    container.innerHTML = `
      <div class="dashboard-empty">
        Belum ada arsip yang tercatat.
      </div>
    `;
    return;
  }

  container.innerHTML = data.map(item => `
    <div class="dashboard-list-item">
      <div class="dashboard-list-icon">▤</div>

      <div class="dashboard-list-content">
        <strong>
          ${escapeHTML(item.perihal || item.jenis || "Dokumen")}
        </strong>

        <small>
          ${escapeHTML(item.jenis || "-")}
          · ${escapeHTML(item.nomorSurat || "-")}
        </small>

        <small>
          ${escapeHTML(item.pengirim || "-")}
          · ${escapeHTML(item.tanggalDiterima || "-")}
        </small>
      </div>
    </div>
  `).join("");
}


// -----------------------------------------
// AKTIVITAS TERBARU
// -----------------------------------------

function tampilkanAktivitasTerbaru(data) {
  const container = document.getElementById(
    "daftarAktivitasTerbaru"
  );

  if (!data.length) {
    container.innerHTML = `
      <div class="dashboard-empty">
        Belum ada aktivitas tercatat.
      </div>
    `;
    return;
  }

  container.innerHTML = data.map(item => `
    <div class="dashboard-list-item">
      <div class="dashboard-list-icon">◷</div>

      <div class="dashboard-list-content">
        <strong>
          ${escapeHTML(item.nama || "Pengguna")}
          · ${escapeHTML(item.aksi || "-")}
        </strong>

        <small>
          Modul: ${escapeHTML(item.modul || "-")}
        </small>

        <small>
          ${escapeHTML(item.waktu || "-")}
        </small>
      </div>
    </div>
  `).join("");
}

// =========================================
// EVENT LISTENER TOMBOL PERBARUI DASHBOARD
// =========================================

function pasangEventDashboard() {
  const tombol = document.getElementById("btnRefreshDashboard");

  if (!tombol) {
    console.warn("Tombol Perbarui Dashboard tidak ditemukan.");
    return;
  }

  // Mencegah pemasangan event listener berulang
  if (tombol.dataset.listenerTerpasang === "true") {
    return;
  }

  tombol.dataset.listenerTerpasang = "true";

  tombol.addEventListener("click", async function () {
    console.log("Tombol Perbarui Dashboard diklik.");

    const teksAwal = tombol.innerHTML;

    tombol.disabled = true;
    tombol.innerHTML = "⏳ Memperbarui...";

    try {
      await muatDashboard();
      console.log("Proses pembaruan Dashboard selesai.");
    } catch (error) {
      console.error("Pembaruan Dashboard gagal:", error);
    } finally {
      tombol.disabled = false;
      tombol.innerHTML = teksAwal;
    }
  });

  console.log("Event listener Dashboard berhasil dipasang.");
}

// Pastikan elemen HTML sudah tersedia
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", pasangEventDashboard);
} else {
  pasangEventDashboard();
}


// -----------------------------------------
// TOMBOL LIHAT SEMUA DARI DASHBOARD
// -----------------------------------------

document.querySelectorAll("[data-dashboard-page]")
  .forEach(tombol => {
    tombol.addEventListener("click", () => {
      bukaHalaman(tombol.dataset.dashboardPage);
    });
  });

document.getElementById("pilihTahunGrafik")
  .addEventListener("change", muatDashboard);

/* =========================================
   FRONTEND MODUL SURAT KELUAR
========================================= */

let daftarSuratKeluar = [];
let daftarKodeSuratKeluar = [];

/**
 * Memanggil API dan memeriksa respons backend.
 */
async function apiSuratKeluar(payload) {
  const hasil = await panggilAPI({
    ...payload,
    token: sessionStorage.getItem("PAFI_TOKEN")
  });

  if (!hasil || hasil.sukses !== true) {
    throw new Error(
      hasil?.pesan || "Terjadi kesalahan saat menghubungi server."
    );
  }

  return hasil.data;
}

/**
 * Mengubah file Word menjadi Base64.
 */
function fileWordKeBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const hasil = String(reader.result);
      resolve(hasil.split(",")[1]);
    };

    reader.onerror = () => {
      reject(new Error("Gagal membaca file Word."));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Memuat daftar kode surat aktif.
 */
async function muatKodeSuratKeluar() {
  const select = document.getElementById("skKodeSurat");

  try {
    const data = await apiSuratKeluar({
      action: "getDaftarKodeSurat"
    });

    daftarKodeSuratKeluar = Array.isArray(data) ? data : [];

    select.innerHTML = '<option value="">Pilih Kode Surat</option>';

    daftarKodeSuratKeluar.forEach(item => {
      const option = document.createElement("option");
      option.value = item.kodeSurat;
      option.textContent =
        item.kodeSurat + " - " + item.keterangan;
      select.appendChild(option);
    });

    const filter = document.getElementById("filterKodeKeluar");
    if (filter) {
      const pilihan = filter.value;

      filter.innerHTML =
        '<option value="">Semua Kode Surat</option>';

      daftarKodeSuratKeluar.forEach(item => {
        const option = document.createElement("option");
        option.value = item.kodeSurat;
        option.textContent = item.kodeSurat;
        filter.appendChild(option);
      });

      filter.value = pilihan;
    }

  } catch (error) {
    console.error(error);
    select.innerHTML =
      '<option value="">Gagal memuat kode surat</option>';
    alert(error.message);
  }
}

/**
 * Memuat arsip surat keluar.
 */
async function muatSuratKeluar() {
  const tbody = document.getElementById("tabelSuratKeluar");

  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="text-center">Memuat data...</td>
    </tr>
  `;

  try {
    const hasil = await apiSuratKeluar({
      action: "getSuratKeluar",
      filter: {}
    });

    daftarSuratKeluar = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunKeluar();
    await muatKodeSuratKeluar();
    tampilkanTabelSuratKeluar();

  } catch (error) {
    console.error(error);

    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center">
          Gagal memuat data: ${escapeHTML(error.message)}
        </td>
      </tr>
    `;
  }
}

/**
 * Mengisi filter tahun berdasarkan data arsip.
 */
function isiFilterTahunKeluar() {
  const select = document.getElementById("filterTahunKeluar");
  const pilihan = select.value;

  const tahun = [
    ...new Set(
      daftarSuratKeluar.map(item => {
        const nilai = item.tanggalSurat;
        if (!nilai) return "";

        const tanggal = new Date(nilai);
        return isNaN(tanggal.getTime())
          ? ""
          : String(tanggal.getFullYear());
      }).filter(Boolean)
    )
  ].sort((a, b) => Number(b) - Number(a));

  select.innerHTML = '<option value="">Semua Tahun</option>';

  tahun.forEach(item => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    select.appendChild(option);
  });

  if (tahun.includes(pilihan)) {
    select.value = pilihan;
  }
}

/**
 * Menampilkan tabel arsip.
 */
function tampilkanTabelSuratKeluar() {
  const tbody = document.getElementById("tabelSuratKeluar");
  const keyword = document
    .getElementById("cariSuratKeluar")
    .value.toLowerCase()
    .trim();

  const filterTahun = document.getElementById(
    "filterTahunKeluar"
  ).value;

  const filterKode = document.getElementById(
    "filterKodeKeluar"
  ).value;

  const data = daftarSuratKeluar.filter(item => {
    const nomor = String(item.nomorSurat || "");
    const tujuan = String(item.tujuan || "");
    const perihal = String(item.perihal || "");

    const cocokKeyword =
      nomor.toLowerCase().includes(keyword) ||
      tujuan.toLowerCase().includes(keyword) ||
      perihal.toLowerCase().includes(keyword);

    const tanggal = item.tanggalSurat
      ? new Date(item.tanggalSurat)
      : null;

    const tahun = tanggal && !isNaN(tanggal.getTime())
      ? String(tanggal.getFullYear())
      : "";

    const cocokTahun = !filterTahun || tahun === filterTahun;

    const cocokKode =
      !filterKode || nomor.includes(filterKode);

    return cocokKeyword && cocokTahun && cocokKode;
  });

  const tahunSekarang = String(new Date().getFullYear());

  document.getElementById("jumlahSuratKeluar").textContent =
    daftarSuratKeluar.length;

  document.getElementById("jumlahSuratKeluarTahun").textContent =
    daftarSuratKeluar.filter(item => {
      const tanggal = new Date(item.tanggalSurat);
      return !isNaN(tanggal.getTime()) &&
        String(tanggal.getFullYear()) === tahunSekarang;
    }).length;

  if (!data.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center">
          Belum ada data surat keluar.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = data.map((item, index) => {
    const tanggal = item.tanggalSurat
      ? new Date(item.tanggalSurat).toLocaleDateString("id-ID")
      : "-";

    const kode = String(item.nomorSurat || "")
      .match(/S-(?:INT|EKS)\.\d{2}/)?.[0] || "-";

    return `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHTML(item.nomorSurat || "-")}</td>
        <td>${tanggal}</td>
        <td>${escapeHTML(kode)}</td>
        <td>${escapeHTML(item.tujuan || "-")}</td>
        <td>${escapeHTML(item.perihal || "-")}</td>
        <td>
          ${
            item.linkFile
              ? `<a href="${escapeHTML(item.linkFile)}"
                   target="_blank" rel="noopener">Lihat PDF</a>`
              : "-"
          }
        </td>
        <td>
  <div class="aksi-surat">
    <button class="btn btn-sm btn-primary"
      onclick="revisiPdfSuratKeluar('${escapeHTML(item.idSurat)}')">
      Revisi PDF
    </button>

    <button class="btn btn-sm btn-secondary"
      onclick="lihatRiwayatRevisiSuratKeluar('${escapeHTML(item.idSurat)}')">
      Riwayat
    </button>

    <button class="btn btn-sm btn-danger"
      onclick="arsipkanSuratKeluar('${escapeHTML(item.idSurat)}')">
      Arsipkan
    </button>
  </div>
</td>
      </tr>
    `;
  }).join("");
}

/**
 * Membuka modal pembuatan surat.
 */
function bukaModalSuratKeluar() {
  document.getElementById("formSuratKeluar").reset();

  const hariIni = new Date();
  const tanggal = [
    hariIni.getFullYear(),
    String(hariIni.getMonth() + 1).padStart(2, "0"),
    String(hariIni.getDate()).padStart(2, "0")
  ].join("-");

  document.getElementById("skTanggalSurat").value = tanggal;
  document.getElementById("skTanggalDikirim").value = tanggal;

  document.getElementById("modalSuratKeluar")
    .classList.remove("hidden");

  muatKodeSuratKeluar();
}

/**
 * Menutup modal.
 */
function tutupModalSuratKeluar() {
  document.getElementById("modalSuratKeluar")
    .classList.add("hidden");
}

/**
 * Proses generate nomor dan PDF.
 */
async function prosesGenerateSuratKeluar(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnProsesSuratKeluar");
  const linkGoogleDocs = document
    .getElementById("skLinkGoogleDocs")
    .value.trim();

  // Validasi link Google Docs
  const cocok = linkGoogleDocs.match(
    /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/
  );

  if (!cocok) {
    alert("Link tidak valid. Masukkan link Google Docs yang benar.");
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Sedang memproses...";

  try {
    const data = {
      kodeSurat: document.getElementById("skKodeSurat").value,
      tanggalSurat: document.getElementById("skTanggalSurat").value,
      tanggalDikirim: document.getElementById("skTanggalDikirim").value,
      tujuan: document.getElementById("skTujuan").value.trim(),
      perihal: document.getElementById("skPerihal").value.trim(),
      keterangan: document.getElementById("skKeterangan").value.trim(),
      linkGoogleDocs: linkGoogleDocs,
      diinputOleh: sessionStorage.getItem("PAFI_USER") || ""
    };

    const hasil = await apiSuratKeluar({
      action: "saveSuratKeluar",
      data: data
    });

    alert(
      "Surat berhasil dibuat!\n\nNomor Surat:\n" +
      hasil.nomorSurat
    );

    tutupModalSuratKeluar();
    await muatSuratKeluar();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank");
    }

  } catch (error) {
    console.error(error);
    alert("Gagal membuat surat:\n" + error.message);

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Generate Nomor & PDF";
  }
}

/**
 * Mengarsipkan surat keluar.
 */
async function arsipkanSuratKeluar(idSurat) {
  if (!confirm("Apakah surat ini akan diarsipkan?")) {
    return;
  }

  try {
    await apiSuratKeluar({
      action: "deleteSuratKeluar",
      idSurat: idSurat
    });

    alert("Surat berhasil diarsipkan.");
    await muatSuratKeluar();

  } catch (error) {
    alert("Gagal mengarsipkan surat:\n" + error.message);
  }
}

/**
 * Event listener modul Surat Keluar.
 */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnTambahSuratKeluar")
    ?.addEventListener("click", bukaModalSuratKeluar);

  document.getElementById("tutupModalKeluar")
    ?.addEventListener("click", tutupModalSuratKeluar);

  document.getElementById("batalSuratKeluar")
    ?.addEventListener("click", tutupModalSuratKeluar);

  document.getElementById("formSuratKeluar")
    ?.addEventListener("submit", prosesGenerateSuratKeluar);

  document.getElementById("cariSuratKeluar")
    ?.addEventListener("input", tampilkanTabelSuratKeluar);

  document.getElementById("filterTahunKeluar")
    ?.addEventListener("change", tampilkanTabelSuratKeluar);

  document.getElementById("filterKodeKeluar")
    ?.addEventListener("change", tampilkanTabelSuratKeluar);
});


/**
 * Memproses revisi PDF surat keluar.
 */
async function revisiPdfSuratKeluar(idSurat) {
  const surat = daftarSuratKeluar.find(
    item => String(item.idSurat) === String(idSurat)
  );

  if (!surat) {
    alert("Data surat tidak ditemukan.");
    return;
  }

  const konfirmasi = confirm(
    "Anda akan merevisi PDF surat berikut:\n\n" +
    "Nomor: " + surat.nomorSurat +
    "\nTujuan: " + surat.tujuan +
    "\nPerihal: " + surat.perihal +
    "\n\nPastikan Google Docs sumber sudah diperbarui.\n" +
    "Nomor surat tidak akan berubah.\n\n" +
    "Lanjutkan revisi PDF?"
  );

  if (!konfirmasi) return;

  const catatan = prompt(
    "Masukkan catatan revisi:",
    "Perbaikan isi surat"
  );

  if (catatan === null) return;

  try {
    const hasil = await apiSuratKeluar({
      action: "revisiSuratKeluar",
      idSurat: idSurat,
      catatan: catatan.trim()
    });

    alert(
      "PDF berhasil direvisi!\n\n" +
      "Nomor Surat: " + hasil.nomorSurat +
      "\nVersi: " + hasil.versi
    );

    await muatSuratKeluar();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    console.error("Gagal revisi PDF:", error);
    alert("Gagal melakukan revisi PDF:\n" + error.message);
  }
}


/**
 * Menampilkan riwayat seluruh versi PDF surat keluar.
 */
async function lihatRiwayatRevisiSuratKeluar(idSurat) {
  try {
    const riwayat = await apiSuratKeluar({
      action: "getRiwayatRevisiSuratKeluar",
      idSurat: idSurat
    });

    if (!Array.isArray(riwayat) || riwayat.length === 0) {
      alert("Belum ada riwayat revisi untuk surat ini.");
      return;
    }

    const daftarVersi = riwayat.map(item => {
      return (
        "Versi " + item.versi +
        " [" + item.status + "]\n" +
        "Tanggal: " + item.tanggalRevisi +
        "\nCatatan: " + (item.catatan || "-") +
        "\nOleh: " + (item.direvisiOleh || "-")
      );
    });

    const pilihan = prompt(
      "RIWAYAT REVISI SURAT KELUAR\n\n" +
      daftarVersi.join("\n\n--------------------\n\n") +
      "\n\nMasukkan nomor versi yang ingin dibuka (contoh: 1 atau 2).\n" +
      "Kosongkan atau tekan Batal untuk menutup."
    );

    if (pilihan === null || pilihan.trim() === "") return;

    const versiDipilih = riwayat.find(
      item => String(item.versi) === pilihan.trim()
    );

    if (!versiDipilih) {
      alert("Nomor versi tidak ditemukan.");
      return;
    }

    if (!versiDipilih.linkPdf) {
      alert("Link PDF versi tersebut tidak tersedia.");
      return;
    }

    window.open(versiDipilih.linkPdf, "_blank", "noopener");

  } catch (error) {
    console.error("Gagal mengambil riwayat revisi:", error);
    alert("Gagal mengambil riwayat revisi:\n" + error.message);
  }
}


/* =========================================
   FRONTEND MODUL SURAT MANDAT
   PAFI KABUPATEN GROBOGAN
========================================= */

let daftarSuratMandat = [];

/**
 * Komunikasi API Surat Mandat.
 */
async function apiSuratMandat(payload) {
  const hasil = await panggilAPI({
    ...payload,
    token: sessionStorage.getItem("PAFI_TOKEN")
  });

  if (!hasil || hasil.sukses !== true) {
    throw new Error(
      hasil?.pesan || "Terjadi kesalahan saat menghubungi server."
    );
  }

  return hasil.data;
}

/**
 * Format tanggal ISO agar tidak bergeser karena timezone.
 */
function formatTanggalMandat(nilai) {
  if (!nilai) return "-";

  const bagian = String(nilai).split("-");
  if (bagian.length !== 3) return nilai;

  return bagian[2] + "-" + bagian[1] + "-" + bagian[0];
}

/**
 * Memuat data Surat Mandat.
 */
async function muatSuratMandat() {
  const tbody = document.getElementById("tabelSuratMandat");

  tbody.innerHTML = `
    <tr>
      <td colspan="7" class="text-center">Memuat data...</td>
    </tr>
  `;

  try {
    const hasil = await apiSuratMandat({
      action: "getSuratMandat",
      filter: {}
    });

    daftarSuratMandat = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunMandat();
    tampilkanTabelSuratMandat();

    document.getElementById("jumlahSuratMandat").textContent =
      daftarSuratMandat.length;

    const tahunIni = String(new Date().getFullYear());

    document.getElementById("jumlahSuratMandatTahun").textContent =
      daftarSuratMandat.filter(item =>
        String(item.tanggalSurat || "").startsWith(tahunIni)
      ).length;

  } catch (error) {
    console.error("Gagal memuat Surat Mandat:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">
          Gagal memuat data: ${escapeHTML(error.message)}
        </td>
      </tr>
    `;
  }
}

/**
 * Mengisi pilihan filter tahun.
 */
function isiFilterTahunMandat() {
  const select = document.getElementById("filterTahunMandat");
  const pilihan = select.value;

  const tahun = [
    ...new Set(
      daftarSuratMandat.map(item =>
        String(item.tanggalSurat || "").substring(0, 4)
      ).filter(Boolean)
    )
  ].sort((a, b) => Number(b) - Number(a));

  select.innerHTML = '<option value="">Semua Tahun</option>';

  tahun.forEach(item => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    select.appendChild(option);
  });

  select.value = pilihan;
}

/**
 * Menampilkan tabel Surat Mandat.
 */
function tampilkanTabelSuratMandat() {
  const tbody = document.getElementById("tabelSuratMandat");

  const keyword = document
    .getElementById("cariSuratMandat")
    .value.trim().toLowerCase();

  const tahun = document.getElementById("filterTahunMandat").value;

  const hasil = daftarSuratMandat.filter(item => {
    const cocokTahun = !tahun ||
      String(item.tanggalSurat || "").startsWith(tahun);

    const teks = [
      item.nomorSurat,
      item.tujuan,
      item.mandat,
      item.keterangan
    ].join(" ").toLowerCase();

    return cocokTahun && teks.includes(keyword);
  });

  if (hasil.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">
          Tidak ada data Surat Mandat.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = hasil.map((item, index) => {
    const tanggal = formatTanggalMandat(item.tanggalSurat);

    return `
      <tr>
        <td>${index + 1}</td>

        <td>${escapeHTML(item.nomorSurat || "-")}</td>

        <td>${escapeHTML(tanggal)}</td>

        <td>${escapeHTML(item.tujuan || "-")}</td>

        <td>${escapeHTML(item.mandat || "-")}</td>

        <td>
          ${
            item.linkFile
              ? `<a href="${escapeHTML(item.linkFile)}"
                   target="_blank" rel="noopener">Lihat PDF</a>`
              : "-"
          }
        </td>

        <td>
          <div class="aksi-surat">

            <button
              class="btn btn-sm btn-primary"
              onclick="revisiPdfSuratMandat('${escapeHTML(item.idSurat)}')"
            >
              Revisi PDF
            </button>

            <button
              class="btn btn-sm btn-secondary"
              onclick="lihatRiwayatRevisiSuratMandat('${escapeHTML(item.idSurat)}')"
            >
              Riwayat
            </button>

            <button
              class="btn btn-sm btn-danger"
              onclick="arsipkanSuratMandat('${escapeHTML(item.idSurat)}')"
            >
              Arsipkan
            </button>

          </div>
        </td>
      </tr>
    `;
  }).join("");
}

/**
 * Membuka modal Surat Mandat.
 */
function bukaModalSuratMandat() {
  document.getElementById("formSuratMandat").reset();

  const hariIni = new Date();

  const tanggal = [
    hariIni.getFullYear(),
    String(hariIni.getMonth() + 1).padStart(2, "0"),
    String(hariIni.getDate()).padStart(2, "0")
  ].join("-");

  document.getElementById("smTanggalSurat").value = tanggal;

  document.getElementById("modalSuratMandat")
    .classList.remove("hidden");
}

/**
 * Menutup modal Surat Mandat.
 */
function tutupModalSuratMandat() {
  document.getElementById("modalSuratMandat")
    .classList.add("hidden");
}

/**
 * Membuat nomor dan PDF Surat Mandat.
 */
async function prosesGenerateSuratMandat(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnProsesSuratMandat");

  const linkGoogleDocs = document
    .getElementById("smLinkGoogleDocs")
    .value.trim();

  const cocok = linkGoogleDocs.match(
    /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/
  );

  if (!cocok) {
    alert("Link Google Docs tidak valid.");
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Sedang memproses...";

  try {
    const pengguna = JSON.parse(
      sessionStorage.getItem("PAFI_USER") || "{}"
    );

    const data = {
      tanggalSurat: document.getElementById("smTanggalSurat").value,
      tujuan: document.getElementById("smTujuan").value.trim(),
      mandat: document.getElementById("smMandat").value.trim(),
      keterangan: document.getElementById("smKeteranganMandat").value.trim(),
      linkGoogleDocs: linkGoogleDocs,
      diinputOleh: pengguna.nama || pengguna.email || "Pengguna aplikasi"
    };

    const hasil = await apiSuratMandat({
      action: "saveSuratMandat",
      data: data
    });

    alert(
      "Surat Mandat berhasil dibuat!\n\n" +
      "Nomor Surat:\n" + hasil.nomorSurat
    );

    tutupModalSuratMandat();

    await muatSuratMandat();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    console.error("Gagal membuat Surat Mandat:", error);
    alert("Gagal membuat Surat Mandat:\n" + error.message);

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Generate Nomor & PDF";
  }
}

/**
 * Mengarsipkan Surat Mandat.
 */
async function arsipkanSuratMandat(idSurat) {
  if (!confirm("Apakah Surat Mandat ini akan diarsipkan?")) {
    return;
  }

  try {
    await apiSuratMandat({
      action: "deleteSuratMandat",
      idSurat: idSurat
    });

    alert("Surat Mandat berhasil diarsipkan.");

    await muatSuratMandat();

  } catch (error) {
    console.error(error);
    alert("Gagal mengarsipkan Surat Mandat:\n" + error.message);
  }
}

/**
 * Membuat PDF revisi dengan nomor surat yang sama.
 */
async function revisiPdfSuratMandat(idSurat) {
  const surat = daftarSuratMandat.find(
    item => String(item.idSurat) === String(idSurat)
  );

  if (!surat) {
    alert("Data Surat Mandat tidak ditemukan.");
    return;
  }

  const konfirmasi = confirm(
    "Anda akan merevisi PDF Surat Mandat berikut:\n\n" +
    "Nomor: " + surat.nomorSurat +
    "\nTujuan: " + surat.tujuan +
    "\n\nPastikan Google Docs sumber sudah diperbarui.\n" +
    "Nomor surat tidak akan berubah.\n\n" +
    "Lanjutkan revisi PDF?"
  );

  if (!konfirmasi) return;

  const catatan = prompt(
    "Masukkan catatan revisi:",
    "Perbaikan isi Surat Mandat"
  );

  if (catatan === null) return;

  try {
    const hasil = await apiSuratMandat({
      action: "revisiSuratMandat",
      idSurat: idSurat,
      catatan: catatan.trim()
    });

    alert(
      "PDF Surat Mandat berhasil direvisi!\n\n" +
      "Nomor Surat: " + hasil.nomorSurat +
      "\nVersi: " + hasil.versi
    );

    await muatSuratMandat();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    console.error("Gagal revisi Surat Mandat:", error);
    alert("Gagal melakukan revisi PDF:\n" + error.message);
  }
}

/**
 * Melihat riwayat revisi Surat Mandat.
 */
async function lihatRiwayatRevisiSuratMandat(idSurat) {
  try {
    const riwayat = await apiSuratMandat({
      action: "getRiwayatRevisiSuratMandat",
      idSurat: idSurat
    });

    if (!Array.isArray(riwayat) || riwayat.length === 0) {
      alert("Belum ada riwayat revisi Surat Mandat.");
      return;
    }

    const daftarVersi = riwayat.map(item => {
      return (
        "Versi " + item.versi +
        " [" + item.status + "]\n" +
        "Tanggal: " + (item.tanggalRevisi || "-") +
        "\nCatatan: " + (item.catatan || "-") +
        "\nOleh: " + (item.direvisiOleh || "-")
      );
    });

    const pilihan = prompt(
      "RIWAYAT REVISI SURAT MANDAT\n\n" +
      daftarVersi.join("\n\n--------------------\n\n") +
      "\n\nMasukkan nomor versi yang ingin dibuka.\n" +
      "Kosongkan atau tekan Batal untuk menutup."
    );

    if (pilihan === null || pilihan.trim() === "") return;

    const versiDipilih = riwayat.find(
      item => String(item.versi) === pilihan.trim()
    );

    if (!versiDipilih) {
      alert("Nomor versi tidak ditemukan.");
      return;
    }

    if (!versiDipilih.linkPdf) {
      alert("Link PDF versi tersebut tidak tersedia.");
      return;
    }

    window.open(versiDipilih.linkPdf, "_blank", "noopener");

  } catch (error) {
    console.error("Gagal mengambil riwayat revisi:", error);
    alert("Gagal mengambil riwayat revisi:\n" + error.message);
  }
}

/**
 * Event listener modul Surat Mandat.
 */
document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("btnTambahSuratMandat")
    ?.addEventListener("click", bukaModalSuratMandat);

  document.getElementById("tutupModalMandat")
    ?.addEventListener("click", tutupModalSuratMandat);

  document.getElementById("batalSuratMandat")
    ?.addEventListener("click", tutupModalSuratMandat);

  document.getElementById("formSuratMandat")
    ?.addEventListener("submit", prosesGenerateSuratMandat);

  document.getElementById("cariSuratMandat")
    ?.addEventListener("input", tampilkanTabelSuratMandat);

  document.getElementById("filterTahunMandat")
    ?.addEventListener("change", tampilkanTabelSuratMandat);

});


/* =========================================
   FRONTEND MODUL SURAT TUGAS
   PAFI KABUPATEN GROBOGAN
========================================= */

let daftarSuratTugas = [];

/**
 * Komunikasi API Surat Tugas.
 */
async function apiSuratTugas(payload) {
  const hasil = await panggilAPI({
    ...payload,
    token: sessionStorage.getItem("PAFI_TOKEN")
  });

  if (!hasil || hasil.sukses !== true) {
    throw new Error(
      hasil?.pesan || "Terjadi kesalahan saat menghubungi server."
    );
  }

  return hasil.data;
}

/**
 * Format tanggal tanpa pergeseran timezone.
 */
function formatTanggalTugas(nilai) {
  if (!nilai) return "-";

  const bagian = String(nilai).split("-");
  if (bagian.length !== 3) return nilai;

  return bagian[2] + "-" + bagian[1] + "-" + bagian[0];
}

/**
 * Memuat daftar Surat Tugas.
 */
async function muatSuratTugas() {
  const tbody = document.getElementById("tabelSuratTugas");
  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="7" class="text-center">Memuat data...</td></tr>';

  try {
    const hasil = await apiSuratTugas({
      action: "getSuratTugas",
      filter: {}
    });

    daftarSuratTugas = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunTugas();
    tampilkanTabelSuratTugas();

    const tahunIni = String(new Date().getFullYear());

    document.getElementById("jumlahSuratTugas").textContent =
      daftarSuratTugas.length;

    document.getElementById("jumlahSuratTugasTahun").textContent =
      daftarSuratTugas.filter(item =>
        String(item.tanggalSurat || "").startsWith(tahunIni)
      ).length;

  } catch (error) {
    console.error("Gagal memuat Surat Tugas:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">
          Gagal memuat data: ${escapeHTML(error.message)}
        </td>
      </tr>
    `;
  }
}

/**
 * Mengisi filter tahun.
 */
function isiFilterTahunTugas() {
  const select = document.getElementById("filterTahunTugas");
  const pilihan = select.value;

  const tahun = [
    ...new Set(
      daftarSuratTugas.map(item =>
        String(item.tanggalSurat || "").substring(0, 4)
      ).filter(Boolean)
    )
  ].sort((a, b) => Number(b) - Number(a));

  select.innerHTML = '<option value="">Semua Tahun</option>';

  tahun.forEach(item => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    select.appendChild(option);
  });

  select.value = pilihan;
}

/**
 * Menampilkan tabel Surat Tugas.
 */
function tampilkanTabelSuratTugas() {
  const tbody = document.getElementById("tabelSuratTugas");
  if (!tbody) return;

  const keyword = document.getElementById("cariSuratTugas")
    .value.trim().toLowerCase();

  const tahun = document.getElementById("filterTahunTugas").value;

  const hasil = daftarSuratTugas.filter(item => {
    const cocokTahun = !tahun ||
      String(item.tanggalSurat || "").startsWith(tahun);

    const teks = [
      item.nomorSurat,
      item.tujuan,
      item.tugas,
      item.keterangan
    ].join(" ").toLowerCase();

    return cocokTahun && teks.includes(keyword);
  });

  if (!hasil.length) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="text-center">Tidak ada data Surat Tugas.</td></tr>';
    return;
  }

  tbody.innerHTML = hasil.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nomorSurat || "-")}</td>
      <td>${escapeHTML(formatTanggalTugas(item.tanggalSurat))}</td>
      <td>${escapeHTML(item.tujuan || "-")}</td>
      <td>${escapeHTML(item.tugas || "-")}</td>
      <td>
        ${
          item.linkFile
            ? `<a href="${escapeHTML(item.linkFile)}"
                 target="_blank" rel="noopener">Lihat PDF</a>`
            : "-"
        }
      </td>
      <td>
        <div class="aksi-surat">
          <button class="btn btn-sm btn-primary"
            onclick="revisiPdfSuratTugas('${escapeHTML(item.idSurat)}')">
            Revisi PDF
          </button>

          <button class="btn btn-sm btn-secondary"
            onclick="lihatRiwayatRevisiSuratTugas('${escapeHTML(item.idSurat)}')">
            Riwayat
          </button>

          <button class="btn btn-sm btn-danger"
            onclick="arsipkanSuratTugas('${escapeHTML(item.idSurat)}')">
            Arsipkan
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

/**
 * Membuka modal.
 */
function bukaModalSuratTugas() {
  document.getElementById("formSuratTugas").reset();

  document.getElementById("stTanggalSurat").value =
    tanggalHariIni();

  document.getElementById("modalSuratTugas")
    .classList.remove("hidden");
}

/**
 * Menutup modal.
 */
function tutupModalSuratTugas() {
  document.getElementById("modalSuratTugas")
    .classList.add("hidden");
}

/**
 * Generate nomor dan PDF Surat Tugas.
 */
async function prosesGenerateSuratTugas(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnProsesSuratTugas");

  const linkGoogleDocs = document
    .getElementById("stLinkGoogleDocs").value.trim();

  const cocok = linkGoogleDocs.match(
    /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/
  );

  if (!cocok) {
    alert("Link Google Docs tidak valid.");
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Sedang memproses...";

  try {
    const pengguna = JSON.parse(
      sessionStorage.getItem("PAFI_USER") || "{}"
    );

    const data = {
      tanggalSurat: document.getElementById("stTanggalSurat").value,
      tujuan: document.getElementById("stTujuan").value.trim(),
      tugas: document.getElementById("stTugas").value.trim(),
      keterangan: document.getElementById("stKeterangan").value.trim(),
      linkGoogleDocs: linkGoogleDocs,
      diinputOleh: pengguna.nama || pengguna.email || "Pengguna aplikasi"
    };

    const hasil = await apiSuratTugas({
      action: "saveSuratTugas",
      data: data
    });

    alert(
      "Surat Tugas berhasil dibuat!\n\nNomor Surat:\n" +
      hasil.nomorSurat
    );

    tutupModalSuratTugas();

    await muatSuratTugas();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    console.error("Gagal membuat Surat Tugas:", error);
    alert("Gagal membuat Surat Tugas:\n" + error.message);

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Generate Nomor & PDF";
  }
}

/**
 * Arsipkan Surat Tugas.
 */
async function arsipkanSuratTugas(idSurat) {
  if (!confirm("Apakah Surat Tugas ini akan diarsipkan?")) return;

  try {
    const hasil = await apiSuratTugas({
      action: "deleteSuratTugas",
      idSurat: idSurat
    });

    alert(hasil.pesan || "Surat Tugas berhasil diarsipkan.");

    await muatSuratTugas();

  } catch (error) {
    alert("Gagal mengarsipkan Surat Tugas:\n" + error.message);
  }
}

/**
 * Revisi PDF dengan nomor yang sama.
 */
async function revisiPdfSuratTugas(idSurat) {
  const surat = daftarSuratTugas.find(
    item => String(item.idSurat) === String(idSurat)
  );

  if (!surat) {
    alert("Data Surat Tugas tidak ditemukan.");
    return;
  }

  const konfirmasi = confirm(
    "Anda akan merevisi PDF Surat Tugas:\n\n" +
    "Nomor: " + surat.nomorSurat +
    "\nTujuan: " + surat.tujuan +
    "\n\nPastikan Google Docs sumber sudah diperbarui." +
    "\nNomor surat tidak akan berubah.\n\nLanjutkan?"
  );

  if (!konfirmasi) return;

  const catatan = prompt(
    "Masukkan catatan revisi:",
    "Perbaikan isi Surat Tugas"
  );

  if (catatan === null) return;

  try {
    const hasil = await apiSuratTugas({
      action: "revisiSuratTugas",
      idSurat: idSurat,
      catatan: catatan.trim()
    });

    alert(
      "PDF Surat Tugas berhasil direvisi!\n\n" +
      "Nomor: " + hasil.nomorSurat +
      "\nVersi: " + hasil.versi
    );

    await muatSuratTugas();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    alert("Gagal revisi PDF:\n" + error.message);
  }
}

/**
 * Melihat riwayat revisi.
 */
async function lihatRiwayatRevisiSuratTugas(idSurat) {
  try {
    const riwayat = await apiSuratTugas({
      action: "getRiwayatRevisiSuratTugas",
      idSurat: idSurat
    });

    if (!Array.isArray(riwayat) || !riwayat.length) {
      alert("Belum ada riwayat revisi Surat Tugas.");
      return;
    }

    const daftarVersi = riwayat.map(item =>
      "Versi " + item.versi +
      " [" + item.status + "]\n" +
      "Tanggal: " + (item.tanggalRevisi || "-") +
      "\nCatatan: " + (item.catatan || "-") +
      "\nOleh: " + (item.direvisiOleh || "-")
    );

    const pilihan = prompt(
      "RIWAYAT REVISI SURAT TUGAS\n\n" +
      daftarVersi.join("\n\n--------------------\n\n") +
      "\n\nMasukkan nomor versi yang ingin dibuka."
    );

    if (pilihan === null || pilihan.trim() === "") return;

    const versi = riwayat.find(
      item => String(item.versi) === pilihan.trim()
    );

    if (!versi) {
      alert("Nomor versi tidak ditemukan.");
      return;
    }

    if (!versi.linkPdf) {
      alert("Link PDF tidak tersedia.");
      return;
    }

    window.open(versi.linkPdf, "_blank", "noopener");

  } catch (error) {
    alert("Gagal mengambil riwayat revisi:\n" + error.message);
  }
}

/**
 * Event listener Surat Tugas.
 */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnTambahSuratTugas")
    ?.addEventListener("click", bukaModalSuratTugas);

  document.getElementById("tutupModalTugas")
    ?.addEventListener("click", tutupModalSuratTugas);

  document.getElementById("batalSuratTugas")
    ?.addEventListener("click", tutupModalSuratTugas);

  document.getElementById("formSuratTugas")
    ?.addEventListener("submit", prosesGenerateSuratTugas);

  document.getElementById("cariSuratTugas")
    ?.addEventListener("input", tampilkanTabelSuratTugas);

  document.getElementById("filterTahunTugas")
    ?.addEventListener("change", tampilkanTabelSuratTugas);
});

let daftarSuratKeterangan = [];

/**
 * Komunikasi API Surat Keterangan.
 */
async function apiSuratKeterangan(payload) {
  const hasil = await panggilAPI({
    ...payload,
    token: sessionStorage.getItem("PAFI_TOKEN")
  });

  if (!hasil || hasil.sukses !== true) {
    throw new Error(
      hasil?.pesan || "Terjadi kesalahan saat menghubungi server."
    );
  }

  return hasil.data;
}

/**
 * Format tanggal tanpa pergeseran timezone.
 */
function formatTanggalKeterangan(nilai) {
  if (!nilai) return "-";

  const bagian = String(nilai).split("-");
  if (bagian.length !== 3) return nilai;

  return bagian[2] + "-" + bagian[1] + "-" + bagian[0];
}

/**
 * Memuat daftar Surat Keterangan.
 */
async function muatSuratKeterangan() {
  const tbody = document.getElementById("tabelSuratKeterangan");
  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="7" class="text-center">Memuat data...</td></tr>';

  try {
    const hasil = await apiSuratKeterangan({
      action: "getSuratKeterangan",
      filter: {}
    });

    daftarSuratKeterangan = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunKeterangan();
    tampilkanTabelSuratKeterangan();

    const tahunIni = String(new Date().getFullYear());

    document.getElementById("jumlahSuratKeterangan").textContent =
      daftarSuratKeterangan.length;

    document.getElementById("jumlahSuratKeteranganTahun").textContent =
      daftarSuratKeterangan.filter(item =>
        String(item.tanggalSurat || "").startsWith(tahunIni)
      ).length;

  } catch (error) {
    console.error("Gagal memuat Surat Keterangan:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">
          Gagal memuat data: ${escapeHTML(error.message)}
        </td>
      </tr>
    `;
  }
}

/**
 * Mengisi filter tahun.
 */
function isiFilterTahunKeterangan() {
  const select = document.getElementById("filterTahunKeterangan");
  const pilihan = select.value;

  const tahun = [
    ...new Set(
      daftarSuratKeterangan.map(item =>
        String(item.tanggalSurat || "").substring(0, 4)
      ).filter(Boolean)
    )
  ].sort((a, b) => Number(b) - Number(a));

  select.innerHTML = '<option value="">Semua Tahun</option>';

  tahun.forEach(item => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    select.appendChild(option);
  });

  select.value = pilihan;
}

/**
 * Menampilkan tabel Surat Keterangan.
 */
function tampilkanTabelSuratKeterangan() {
  const tbody = document.getElementById("tabelSuratKeterangan");
  if (!tbody) return;

  const keyword = document.getElementById("cariSuratKeterangan")
    .value.trim().toLowerCase();

  const tahun = document.getElementById("filterTahunKeterangan").value;

  const hasil = daftarSuratKeterangan.filter(item => {
    const cocokTahun = !tahun ||
      String(item.tanggalSurat || "").startsWith(tahun);

    const teks = [
      item.nomorSurat,
      item.tujuan,
      item.uraianKeterangan,
      item.keterangan
    ].join(" ").toLowerCase();

    return cocokTahun && teks.includes(keyword);
  });

  if (!hasil.length) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="text-center">Tidak ada data Surat Keterangan.</td></tr>';
    return;
  }

  tbody.innerHTML = hasil.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nomorSurat || "-")}</td>
      <td>${escapeHTML(formatTanggalKeterangan(item.tanggalSurat))}</td>
      <td>${escapeHTML(item.tujuan || "-")}</td>
      <td>${escapeHTML(item.uraianKeterangan || "-")}</td>
      <td>
        ${
          item.linkFile
            ? `<a href="${escapeHTML(item.linkFile)}"
                 target="_blank" rel="noopener">Lihat PDF</a>`
            : "-"
        }
      </td>
      <td>
        <div class="aksi-surat">
          <button class="btn btn-sm btn-primary"
            onclick="revisiPdfSuratKeterangan('${escapeHTML(item.idSurat)}')">
            Revisi PDF
          </button>

          <button class="btn btn-sm btn-secondary"
            onclick="lihatRiwayatRevisiSuratKeterangan('${escapeHTML(item.idSurat)}')">
            Riwayat
          </button>

          <button class="btn btn-sm btn-danger"
            onclick="arsipkanSuratKeterangan('${escapeHTML(item.idSurat)}')">
            Arsipkan
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

/**
 * Membuka modal.
 */
function bukaModalSuratKeterangan() {
  document.getElementById("formSuratKeterangan").reset();

  document.getElementById("sketTanggalSurat").value =
    tanggalHariIni();

  document.getElementById("modalSuratKeterangan")
    .classList.remove("hidden");
}

/**
 * Menutup modal.
 */
function tutupModalSuratKeterangan() {
  document.getElementById("modalSuratKeterangan")
    .classList.add("hidden");
}

/**
 * Generate nomor dan PDF Surat Keterangan.
 */
async function prosesGenerateSuratKeterangan(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnProsesSuratKeterangan");

  const linkGoogleDocs = document
    .getElementById("sketLinkGoogleDocs").value.trim();

  const cocok = linkGoogleDocs.match(
    /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/
  );

  if (!cocok) {
    alert("Link Google Docs tidak valid.");
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Sedang memproses...";

  try {
    const pengguna = JSON.parse(
      sessionStorage.getItem("PAFI_USER") || "{}"
    );

    const data = {
      tanggalSurat: document.getElementById("sketTanggalSurat").value,
      tujuan: document.getElementById("sketNama").value.trim(),
      uraianKeterangan: document.getElementById("sketUraian").value.trim(),
      keterangan: document.getElementById("sketCatatan").value.trim(),
      linkGoogleDocs: linkGoogleDocs,
      diinputOleh: pengguna.nama || pengguna.email || "Pengguna aplikasi"
    };

    const hasil = await apiSuratKeterangan({
      action: "saveSuratKeterangan",
      data: data
    });

    alert(
      "Surat Keterangan berhasil dibuat!\n\nNomor Surat:\n" +
      hasil.nomorSurat
    );

    tutupModalSuratKeterangan();

    await muatSuratKeterangan();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    console.error("Gagal membuat Surat Keterangan:", error);
    alert("Gagal membuat Surat Keterangan:\n" + error.message);

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Generate Nomor & PDF";
  }
}

/**
 * Arsipkan Surat Keterangan.
 */
async function arsipkanSuratKeterangan(idSurat) {
  if (!confirm("Apakah Surat Keterangan ini akan diarsipkan?")) return;

  try {
    const hasil = await apiSuratKeterangan({
      action: "deleteSuratKeterangan",
      idSurat: idSurat
    });

    alert(hasil.pesan || "Surat Keterangan berhasil diarsipkan.");

    await muatSuratKeterangan();

  } catch (error) {
    alert("Gagal mengarsipkan Surat Keterangan:\n" + error.message);
  }
}

/**
 * Revisi PDF dengan nomor yang sama.
 */
async function revisiPdfSuratKeterangan(idSurat) {
  const surat = daftarSuratKeterangan.find(
    item => String(item.idSurat) === String(idSurat)
  );

  if (!surat) {
    alert("Data Surat Keterangan tidak ditemukan.");
    return;
  }

  const konfirmasi = confirm(
    "Anda akan merevisi PDF Surat Keterangan:\n\n" +
    "Nomor: " + surat.nomorSurat +
    "\nTujuan: " + surat.tujuan +
    "\n\nPastikan Google Docs sumber sudah diperbarui." +
    "\nNomor surat tidak akan berubah.\n\nLanjutkan?"
  );

  if (!konfirmasi) return;

  const catatan = prompt(
    "Masukkan catatan revisi:",
    "Perbaikan isi Surat Keterangan"
  );

  if (catatan === null) return;

  try {
    const hasil = await apiSuratKeterangan({
      action: "revisiSuratKeterangan",
      idSurat: idSurat,
      catatan: catatan.trim()
    });

    alert(
      "PDF Surat Keterangan berhasil direvisi!\n\n" +
      "Nomor: " + hasil.nomorSurat +
      "\nVersi: " + hasil.versi
    );

    await muatSuratKeterangan();

    if (hasil.linkFile) {
      window.open(hasil.linkFile, "_blank", "noopener");
    }

  } catch (error) {
    alert("Gagal revisi PDF:\n" + error.message);
  }
}

/**
 * Melihat riwayat revisi.
 */
async function lihatRiwayatRevisiSuratKeterangan(idSurat) {
  try {
    const riwayat = await apiSuratKeterangan({
      action: "getRiwayatRevisiSuratKeterangan",
      idSurat: idSurat
    });

    if (!Array.isArray(riwayat) || !riwayat.length) {
      alert("Belum ada riwayat revisi Surat Keterangan.");
      return;
    }

    const daftarVersi = riwayat.map(item =>
      "Versi " + item.versi +
      " [" + item.status + "]\n" +
      "Tanggal: " + (item.tanggalRevisi || "-") +
      "\nCatatan: " + (item.catatan || "-") +
      "\nOleh: " + (item.direvisiOleh || "-")
    );

    const pilihan = prompt(
      "RIWAYAT REVISI SURAT KETERANGAN\n\n" +
      daftarVersi.join("\n\n--------------------\n\n") +
      "\n\nMasukkan nomor versi yang ingin dibuka."
    );

    if (pilihan === null || pilihan.trim() === "") return;

    const versi = riwayat.find(
      item => String(item.versi) === pilihan.trim()
    );

    if (!versi) {
      alert("Nomor versi tidak ditemukan.");
      return;
    }

    if (!versi.linkPdf) {
      alert("Link PDF tidak tersedia.");
      return;
    }

    window.open(versi.linkPdf, "_blank", "noopener");

  } catch (error) {
    alert("Gagal mengambil riwayat revisi:\n" + error.message);
  }
}

/**
 * Event listener Surat Keterangan.
 */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnTambahSuratKeterangan")
    ?.addEventListener("click", bukaModalSuratKeterangan);

  document.getElementById("tutupModalKeterangan")
    ?.addEventListener("click", tutupModalSuratKeterangan);

  document.getElementById("batalSuratKeterangan")
    ?.addEventListener("click", tutupModalSuratKeterangan);

  document.getElementById("formSuratKeterangan")
    ?.addEventListener("submit", prosesGenerateSuratKeterangan);

  document.getElementById("cariSuratKeterangan")
    ?.addEventListener("input", tampilkanTabelSuratKeterangan);

  document.getElementById("filterTahunKeterangan")
    ?.addEventListener("change", tampilkanTabelSuratKeterangan);
});


/* =========================================
   MODUL FRONTEND ARSIP SURAT KEPUTUSAN
========================================= */

let daftarSK = [];

async function apiSuratKeputusan(payload) {
  return await panggilAPIAutentikasi(payload);
}

async function muatSuratKeputusan() {
  const tbody = document.getElementById("tabelSK");

  tbody.innerHTML =
    '<tr><td colspan="8">Memuat data...</td></tr>';

  try {
    const hasil = await apiSuratKeputusan({
      action: "getSuratKeputusan",
      filter: {
        keyword: document.getElementById("cariSK").value.trim(),
        tahun: document.getElementById("filterTahunSK").value
      }
    });

    daftarSK = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunSK();
    tampilkanTabelSK();

  } catch (error) {
    tbody.innerHTML =
      '<tr><td colspan="8">' +
      escapeHTML(error.message) +
      '</td></tr>';
  }
}

function isiFilterTahunSK() {
  const select = document.getElementById("filterTahunSK");
  const nilaiLama = select.value;

  const tahun = [...new Set(
    daftarSK.map(item => String(item.tahun || ""))
      .filter(Boolean)
  )].sort().reverse();

  select.innerHTML =
    '<option value="">Semua Tahun</option>' +
    tahun.map(t =>
      `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`
    ).join("");

  select.value = nilaiLama;
}

function tampilkanTabelSK() {
  const tbody = document.getElementById("tabelSK");
  const tahunIni = String(new Date().getFullYear());

  document.getElementById("jumlahSK").textContent =
    daftarSK.length;

  document.getElementById("jumlahSKTahunIni").textContent =
    daftarSK.filter(item => item.tahun === tahunIni).length;

  if (!daftarSK.length) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="text-center">Belum ada arsip Surat Keputusan.</td></tr>';
    return;
  }

  tbody.innerHTML = daftarSK.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nomorSK)}</td>
      <td>${escapeHTML(item.tanggalSK)}</td>
      <td>${escapeHTML(item.penerbit)}</td>
      <td>${escapeHTML(item.tentang)}</td>
      <td>${escapeHTML(item.keterangan || "-")}</td>
      <td>
        <button
  type="button"
  class="btn btn-secondary"
  onclick="bukaPdfArsipTerproteksi(
    'SURAT_KEPUTUSAN',
    '${escapeHTML(item.idSK)}',
    '${escapeHTML(item.fileId)}'
  )">
  Lihat PDF
</button>
      </td>
      <td>
        <div class="aksi-surat">
          <button class="btn-danger"
            data-aksi="arsipkan-sk"
            data-id="${escapeHTML(item.idSK)}">
            Arsipkan
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

function bukaModalSK() {
  document.getElementById("formSK").reset();
  document.getElementById("pesanFormSK").textContent = "";
  document.getElementById("skPenerbitLainnyaGroup").style.display = "none";
  document.getElementById("skPenerbitLainnya").required = false;

  document.getElementById("modalSK").classList.remove("hidden");
}

function tutupModalSK() {
  document.getElementById("modalSK").classList.add("hidden");
}

async function simpanArsipSK(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnSimpanSK");
  const pesan = document.getElementById("pesanFormSK");
  const file = document.getElementById("skFile").files[0];

  const pilihanPenerbit =
    document.getElementById("skPenerbit").value;

  const penerbit = pilihanPenerbit === "Lainnya"
    ? document.getElementById("skPenerbitLainnya").value.trim()
    : pilihanPenerbit;

  if (!file) {
    pesan.textContent = "Pilih dokumen PDF SK terlebih dahulu.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  ) {
    pesan.textContent = "Dokumen harus berformat PDF.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    pesan.textContent = "Ukuran PDF maksimal 10 MB.";
    pesan.style.color = "#dc2626";
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Menyimpan...";

  try {
    const base64 = await fileKeBase64(file);

    const data = {
      nomorSK: document.getElementById("skNomor").value.trim(),
      tanggalSK: document.getElementById("skTanggal").value,
      penerbit: penerbit,
      tentang: document.getElementById("skTentang").value.trim(),
      keterangan: document.getElementById("skKeterangan").value.trim(),
      file: {
        name: file.name,
        mimeType: file.type || "application/pdf",
        base64: base64
      }
    };

    const hasil = await apiSuratKeputusan({
      action: "saveSuratKeputusan",
      data: data
    });

    pesan.textContent = hasil.pesan || "Arsip SK berhasil disimpan.";
    pesan.style.color = "#15803d";

    await muatSuratKeputusan();

    setTimeout(tutupModalSK, 700);

  } catch (error) {
    pesan.textContent = error.message;
    pesan.style.color = "#dc2626";

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Simpan Arsip SK";
  }
}

async function arsipkanSK(idSK) {
  const item = daftarSK.find(
    x => String(x.idSK) === String(idSK)
  );

  if (!item) return;

  const yakin = confirm(
    "Arsipkan data Surat Keputusan berikut?\n\n" +
    item.nomorSK + "\n" +
    item.tentang +
    "\n\nFile PDF tetap tersimpan di Google Drive."
  );

  if (!yakin) return;

  try {
    const hasil = await apiSuratKeputusan({
      action: "deleteSuratKeputusan",
      idSK: idSK
    });

    alert(hasil.pesan || "Arsip SK berhasil diarsipkan.");
    await muatSuratKeputusan();

  } catch (error) {
    alert("Gagal mengarsipkan SK: " + error.message);
  }
}

/* Event listener modul SK */

document.getElementById("btnTambahSK")
  .addEventListener("click", bukaModalSK);

document.getElementById("tutupModalSK")
  .addEventListener("click", tutupModalSK);

document.getElementById("batalSK")
  .addEventListener("click", tutupModalSK);

document.getElementById("formSK")
  .addEventListener("submit", simpanArsipSK);

document.getElementById("cariSK")
  .addEventListener("input", muatSuratKeputusan);

document.getElementById("filterTahunSK")
  .addEventListener("change", muatSuratKeputusan);

document.getElementById("skPenerbit")
  .addEventListener("change", function () {
    const lainnya =
      document.getElementById("skPenerbitLainnyaGroup");

    const input =
      document.getElementById("skPenerbitLainnya");

    const aktif = this.value === "Lainnya";

    lainnya.style.display = aktif ? "block" : "none";
    input.required = aktif;

    if (!aktif) input.value = "";
  });

document.getElementById("tabelSK")
  .addEventListener("click", function(event) {
    const tombol = event.target.closest(
      '[data-aksi="arsipkan-sk"]'
    );

    if (!tombol) return;

    arsipkanSK(tombol.dataset.id);
  });


/* =========================================
   MODUL ARSIP PERATURAN ORGANISASI
========================================= */

let daftarPO = [];

async function apiPeraturanOrganisasi(payload) {
  return await panggilAPIAutentikasi(payload);
}

async function muatPeraturanOrganisasi() {
  const tbody = document.getElementById("tabelPO");
  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="8">Memuat data...</td></tr>';

  try {
    const hasil = await apiPeraturanOrganisasi({
      action: "getPeraturanOrganisasi",
      filter: {
        keyword: document.getElementById("cariPO").value.trim(),
        tahun: document.getElementById("filterTahunPO").value
      }
    });

    daftarPO = Array.isArray(hasil) ? hasil : [];
    isiFilterTahunPO();
    tampilkanTabelPO();

  } catch (error) {
    tbody.innerHTML =
      '<tr><td colspan="8">' +
      escapeHTML(error.message) +
      '</td></tr>';
  }
}

function isiFilterTahunPO() {
  const select = document.getElementById("filterTahunPO");
  const nilaiLama = select.value;

  const tahun = [...new Set(
    daftarPO.map(item => String(item.tahun || "")).filter(Boolean)
  )].sort().reverse();

  select.innerHTML =
    '<option value="">Semua Tahun</option>' +
    tahun.map(t =>
      `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`
    ).join("");

  select.value = nilaiLama;
}

function tampilkanTabelPO() {
  const tbody = document.getElementById("tabelPO");
  const tahunIni = String(new Date().getFullYear());

  document.getElementById("jumlahPO").textContent =
    daftarPO.length;

  document.getElementById("jumlahPOTahunIni").textContent =
    daftarPO.filter(item => String(item.tahun) === tahunIni).length;

  if (!daftarPO.length) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="text-center">Belum ada arsip Peraturan Organisasi.</td></tr>';
    return;
  }

  tbody.innerHTML = daftarPO.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nomorPO)}</td>
      <td>${escapeHTML(item.ditetapkanOleh)}</td>
      <td>${escapeHTML(item.tanggalPenetapan)}</td>
      <td>${escapeHTML(item.tentang)}</td>
      <td>${escapeHTML(item.keterangan || "-")}</td>
      <td>
        <button
  type="button"
  class="btn btn-secondary"
  onclick="bukaPdfArsipTerproteksi(
    'PERATURAN_ORGANISASI',
    '${escapeHTML(item.idPO)}',
    '${escapeHTML(item.fileId)}'
  )">
  Lihat PDF
</button>
      </td>
      <td>
        <div class="aksi-surat">
          <button class="btn-danger"
            data-aksi="arsipkan-po"
            data-id="${escapeHTML(item.idPO)}">
            Arsipkan
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

function bukaModalPO() {
  document.getElementById("formPO").reset();
  document.getElementById("pesanFormPO").textContent = "";
  document.getElementById("modalPO").classList.remove("hidden");
}

function tutupModalPO() {
  document.getElementById("modalPO").classList.add("hidden");
}

async function simpanArsipPO(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnSimpanPO");
  const pesan = document.getElementById("pesanFormPO");
  const file = document.getElementById("poFile").files[0];

  if (!file) {
    pesan.textContent = "Pilih dokumen PO terlebih dahulu.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  ) {
    pesan.textContent = "Dokumen harus berformat PDF.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    pesan.textContent = "Ukuran PDF maksimal 10 MB.";
    pesan.style.color = "#dc2626";
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Menyimpan...";
  pesan.textContent = "Mengunggah dokumen dan menyimpan arsip...";
  pesan.style.color = "#1769aa";

  try {
    const data = {
      nomorPO: document.getElementById("poNomor").value.trim(),
      ditetapkanOleh: document.getElementById("poDitetapkan").value.trim(),
      tanggalPenetapan: document.getElementById("poTanggal").value,
      tentang: document.getElementById("poTentang").value.trim(),
      keterangan: document.getElementById("poKeterangan").value.trim(),
      file: {
        name: file.name,
        mimeType: file.type || "application/pdf",
        base64: await fileKeBase64(file)
      }
    };

    const hasil = await apiPeraturanOrganisasi({
      action: "savePeraturanOrganisasi",
      data: data
    });

    pesan.textContent = hasil.pesan || "Arsip PO berhasil disimpan.";
    pesan.style.color = "#15803d";

    await muatPeraturanOrganisasi();
    setTimeout(tutupModalPO, 700);

  } catch (error) {
    pesan.textContent = error.message;
    pesan.style.color = "#dc2626";

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Simpan Arsip PO";
  }
}

async function arsipkanPO(idPO) {
  const item = daftarPO.find(
    x => String(x.idPO) === String(idPO)
  );

  if (!item) return;

  const yakin = confirm(
    "Arsipkan data Peraturan Organisasi berikut?\n\n" +
    item.nomorPO + "\n" +
    item.tentang +
    "\n\nData akan dikeluarkan dari daftar arsip aktif. PDF tetap tersimpan di Google Drive."
  );

  if (!yakin) return;

  try {
    const hasil = await apiPeraturanOrganisasi({
      action: "deletePeraturanOrganisasi",
      idPO: idPO
    });

    alert(hasil.pesan || "Arsip PO berhasil diarsipkan.");
    await muatPeraturanOrganisasi();

  } catch (error) {
    alert("Gagal mengarsipkan PO: " + error.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnTambahPO")
    ?.addEventListener("click", bukaModalPO);

  document.getElementById("tutupModalPO")
    ?.addEventListener("click", tutupModalPO);

  document.getElementById("batalPO")
    ?.addEventListener("click", tutupModalPO);

  document.getElementById("formPO")
    ?.addEventListener("submit", simpanArsipPO);

  document.getElementById("cariPO")
    ?.addEventListener("input", muatPeraturanOrganisasi);

  document.getElementById("filterTahunPO")
    ?.addEventListener("change", muatPeraturanOrganisasi);

  document.getElementById("tabelPO")
    ?.addEventListener("click", event => {
      const tombol = event.target.closest(
        '[data-aksi="arsipkan-po"]'
      );

      if (!tombol) return;
      arsipkanPO(tombol.dataset.id);
    });
});


/* =========================================
   FRONTEND ARSIP PERJANJIAN KERJASAMA
========================================= */

let daftarPKS = [];

async function apiPKS(payload) {
  return await panggilAPIAutentikasi(payload);
}

function formatTanggalPKS(tanggal) {
  if (!tanggal) return "-";

  const d = new Date(tanggal + "T00:00:00");

  if (isNaN(d.getTime())) return tanggal;

  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}


async function muatPKS() {
  const tbody = document.getElementById("tabelPKS");

  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="9">Memuat data...</td></tr>';

  try {
    const hasil = await apiPKS({
      action: "getPerjanjianKerjasama",
      filter: {
        keyword: document.getElementById("cariPKS").value.trim(),
        tahun: document.getElementById("filterTahunPKS").value
      }
    });

    // apiPKS sudah mengembalikan hasil.data dari API
    daftarPKS = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunPKS();
    tampilkanTabelPKS();

  } catch (error) {
    console.error("Gagal memuat arsip PKS:", error);

    tbody.innerHTML =
      '<tr><td colspan="9">' +
      escapeHTML(error.message) +
      '</td></tr>';
  }
}
   
function isiFilterTahunPKS() {
  const select = document.getElementById("filterTahunPKS");
  const nilaiLama = select.value;

  const tahun = [...new Set(
    daftarPKS.map(item => String(item.tahun || ""))
      .filter(Boolean)
  )].sort().reverse();

  select.innerHTML =
    '<option value="">Semua Tahun</option>' +
    tahun.map(t =>
      `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`
    ).join("");

  select.value = nilaiLama;
}

function tampilkanTabelPKS() {
  const tbody = document.getElementById("tabelPKS");
  const tahunIni = String(new Date().getFullYear());

  document.getElementById("jumlahPKS").textContent =
    daftarPKS.length;

  document.getElementById("jumlahPKSTahun").textContent =
    daftarPKS.filter(item => item.tahun === tahunIni).length;

  if (!daftarPKS.length) {
    tbody.innerHTML =
      '<tr><td colspan="9" class="text-center">Belum ada arsip perjanjian kerja sama.</td></tr>';
    return;
  }

  tbody.innerHTML = daftarPKS.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHTML(item.nomorPksPafi || "-")}</td>
      <td>${escapeHTML(item.nomorPksMitra || "-")}</td>
      <td>${formatTanggalPKS(item.tanggalPks)}</td>
      <td>${escapeHTML(item.namaMitra || "-")}</td>
      <td>${escapeHTML(item.tentang || "-")}</td>
      <td>${formatTanggalPKS(item.tanggalBerakhir)}</td>
      <td>
        <button
  type="button"
  class="btn btn-secondary"
  onclick="bukaPdfArsipTerproteksi(
    'PERJANJIAN_KERJASAMA',
    '${escapeHTML(item.idPKS)}',
    '${escapeHTML(item.fileId)}'
  )">
  Lihat PDF
</button>
      </td>
      <td>
        <button
          type="button"
          class="btn btn-danger"
          data-aksi="arsip-pks"
          data-id="${escapeHTML(item.idPKS)}">
          Arsipkan
        </button>
      </td>
    </tr>
  `).join("");
}

function bukaModalPKS() {
  document.getElementById("formPKS").reset();
  document.getElementById("pesanFormPKS").textContent = "";
  document.getElementById("modalPKS").classList.remove("hidden");
}

function tutupModalPKS() {
  document.getElementById("modalPKS").classList.add("hidden");
}

function bacaFilePKS(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const hasil = String(reader.result || "");
      resolve(hasil.split(",")[1]);
    };

    reader.onerror = () => reject(
      new Error("Gagal membaca file PDF.")
    );

    reader.readAsDataURL(file);
  });
}

async function simpanArsipPKS(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnSimpanPKS");
  const pesan = document.getElementById("pesanFormPKS");
  const file = document.getElementById("pksFile").files[0];

  if (!file) {
    pesan.textContent = "Pilih dokumen PDF terlebih dahulu.";
    return;
  }

  if (file.type !== "application/pdf") {
    pesan.textContent = "File harus berformat PDF.";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    pesan.textContent = "Ukuran PDF maksimal 10 MB.";
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Menyimpan...";
  pesan.textContent = "Mengunggah dokumen dan menyimpan data...";

  try {
    const base64 = await bacaFilePKS(file);

    const data = {
      nomorPksPafi: document.getElementById("pksNomorPafi").value.trim(),
      nomorPksMitra: document.getElementById("pksNomorMitra").value.trim(),
      tanggalPks: document.getElementById("pksTanggal").value,
      namaMitra: document.getElementById("pksMitra").value.trim(),
      tanggalMulai: document.getElementById("pksMulai").value,
      tanggalBerakhir: document.getElementById("pksBerakhir").value,
      tentang: document.getElementById("pksTentang").value.trim(),
      keterangan: document.getElementById("pksKeterangan").value.trim(),
      file: {
        nama: file.name,
        mimeType: file.type,
        base64: base64
      }
    };

    const hasil = await apiPKS({
      action: "savePerjanjianKerjasama",
      data: data
    });

    if (!hasil || !hasil.berhasil) {
  throw new Error(
    hasil?.pesan || "Gagal menyimpan arsip PKS."
  );
}

    pesan.textContent =
  hasil.pesan || "Arsip PKS berhasil disimpan.";

    pesan.style.color = "#15803d";

    await muatPKS();

    setTimeout(tutupModalPKS, 700);

  } catch (error) {
    pesan.textContent = error.message;
    pesan.style.color = "#dc2626";

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Simpan Arsip PKS";
  }
}

async function arsipkanPKS(idPKS) {
  const item = daftarPKS.find(
    x => String(x.idPKS) === String(idPKS)
  );

  if (!item) return;

  const yakin = confirm(
    "Arsipkan perjanjian kerja sama ini?\n\n" +
    item.namaMitra +
    "\n" + item.nomorPksPafi +
    "\n\nPDF tetap tersimpan di Google Drive."
  );

  if (!yakin) return;

  try {
    const hasil = await apiPKS({
      action: "deletePerjanjianKerjasama",
      idPKS: idPKS
    });

    if (!hasil || !hasil.berhasil) {
  throw new Error(
    hasil?.pesan || "Gagal mengarsipkan PKS."
  );
}

alert(hasil.pesan || "Arsip PKS berhasil diarsipkan.");

    await muatPKS();

  } catch (error) {
    alert("Gagal mengarsipkan PKS: " + error.message);
  }
}

/* EVENT LISTENER MODUL PKS */

document.getElementById("btnTambahPKS")
  ?.addEventListener("click", bukaModalPKS);

document.getElementById("tutupModalPKS")
  ?.addEventListener("click", tutupModalPKS);

document.getElementById("batalPKS")
  ?.addEventListener("click", tutupModalPKS);

document.getElementById("formPKS")
  ?.addEventListener("submit", simpanArsipPKS);

document.getElementById("cariPKS")
  ?.addEventListener("input", tampilkanTabelPKS);

document.getElementById("filterTahunPKS")
  ?.addEventListener("change", tampilkanTabelPKS);

document.getElementById("tabelPKS")
  ?.addEventListener("click", event => {
    const tombol = event.target.closest(
      '[data-aksi="arsip-pks"]'
    );

    if (!tombol) return;

    arsipkanPKS(tombol.dataset.id);
  });


/* =========================================
   FRONTEND ARSIP BERITA ACARA
========================================= */

let daftarBeritaAcara = [];

async function apiBeritaAcara(payload) {
  return await panggilAPIAutentikasi(payload);
}

function formatTanggalBA(tanggal) {
  if (!tanggal) return "-";

  const bagian = String(tanggal).split("-");
  if (bagian.length !== 3) return tanggal;

  return bagian[2] + "-" + bagian[1] + "-" + bagian[0];
}

function bacaFileBA(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const hasil = String(reader.result || "");
      resolve(hasil.split(",")[1]);
    };

    reader.onerror = () => reject(
      new Error("Gagal membaca file: " + file.name)
    );

    reader.readAsDataURL(file);
  });
}

async function muatBeritaAcara() {
  const tbody = document.getElementById("tabelBA");

  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="9" class="text-center">Memuat data...</td></tr>';

  try {
    const hasil = await apiBeritaAcara({
      action: "getBeritaAcara",
      filter: {
        keyword: document.getElementById("cariBA").value.trim(),
        tahun: document.getElementById("filterTahunBA").value
      }
    });

    daftarBeritaAcara = Array.isArray(hasil) ? hasil : [];

    isiFilterTahunBA();
    tampilkanTabelBA();

  } catch (error) {
    console.error("Gagal memuat Berita Acara:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center">
          Gagal memuat data: ${escapeHTML(error.message)}
        </td>
      </tr>
    `;
  }
}

function isiFilterTahunBA() {
  const select = document.getElementById("filterTahunBA");
  const nilaiLama = select.value;

  const tahun = [
    ...new Set(
      daftarBeritaAcara
        .map(item => String(item.tahun || ""))
        .filter(Boolean)
    )
  ].sort().reverse();

  select.innerHTML =
    '<option value="">Semua Tahun</option>' +
    tahun.map(t => `
      <option value="${escapeHTML(t)}">${escapeHTML(t)}</option>
    `).join("");

  select.value = nilaiLama;
}

function tampilkanTabelBA() {
  const tbody = document.getElementById("tabelBA");
  const keyword = document.getElementById("cariBA")
    .value.trim().toLowerCase();
  const tahun = document.getElementById("filterTahunBA").value;

  const hasil = daftarBeritaAcara.filter(item => {
    const cocokTahun = !tahun || item.tahun === tahun;

    const teks = [
      item.namaKegiatan,
      item.tempat,
      item.uraian,
      item.hasilKegiatan,
      item.keterangan
    ].join(" ").toLowerCase();

    return cocokTahun && teks.includes(keyword);
  });

  const tahunIni = String(new Date().getFullYear());

  document.getElementById("jumlahBA").textContent =
    daftarBeritaAcara.length;

  document.getElementById("jumlahBATahun").textContent =
    daftarBeritaAcara.filter(item => item.tahun === tahunIni).length;

  if (!hasil.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center">
          Belum ada arsip Berita Acara.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = hasil.map((item, index) => {
    const foto = Array.isArray(item.linkFoto) ? item.linkFoto : [];

    const tautanFoto = foto.length
      ? foto.map((url, i) => `
          <a href="${escapeHTML(url)}"
             target="_blank" rel="noopener">
            Foto ${i + 1}
          </a>
        `).join("<br>")
      : "-";

    return `
      <tr>
        <td>${index + 1}</td>
        <td>${formatTanggalBA(item.tanggal)}</td>
        <td>${escapeHTML(item.namaKegiatan || "-")}</td>
        <td>${escapeHTML(item.waktu || "-")}</td>
        <td>${escapeHTML(item.tempat || "-")}</td>
        <td>${escapeHTML(item.hasilKegiatan || "-")}</td>

                <td>
          ${
            (item.pdfFileId || item.fileId)
              ? `<button
                   type="button"
                   class="btn btn-secondary"
                   onclick="bukaPdfArsipTerproteksi(
                     'BERITA_ACARA',
                     '${escapeHTML(item.idBA)}',
                     '${escapeHTML(item.pdfFileId || item.fileId)}'
                   )">
                   Lihat PDF
                 </button>`
              : "-"
          }
        </td>
        <td>${tautanFoto}</td>

        <td>
          <button
            type="button"
            class="btn btn-secondary"
            data-aksi="arsip-ba"
            data-id="${escapeHTML(item.idBA)}">
            Arsipkan
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function bukaModalBA() {
  document.getElementById("formBA").reset();
  document.getElementById("pesanFormBA").textContent = "";
  document.getElementById("pesanFormBA").style.color = "";

  document.getElementById("baTanggal").value = tanggalHariIni();

  document.getElementById("modalBA").classList.remove("hidden");
}

function tutupModalBA() {
  document.getElementById("modalBA").classList.add("hidden");
}

async function simpanArsipBA(event) {
  event.preventDefault();

  const tombol = document.getElementById("btnSimpanBA");
  const pesan = document.getElementById("pesanFormBA");

  const pdf = document.getElementById("baPdf").files[0];
  const daftarFoto = Array.from(
    document.getElementById("baFoto").files
  );

  if (!pdf) {
    pesan.textContent = "Pilih dokumen Berita Acara PDF terlebih dahulu.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (pdf.type !== "application/pdf") {
    pesan.textContent = "Dokumen Berita Acara harus berformat PDF.";
    pesan.style.color = "#dc2626";
    return;
  }

  if (daftarFoto.length > 10) {
    pesan.textContent = "Maksimal 10 foto dokumentasi.";
    pesan.style.color = "#dc2626";
    return;
  }

  const tipeFotoDiizinkan = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  for (const foto of daftarFoto) {
    if (!tipeFotoDiizinkan.includes(foto.type)) {
      pesan.textContent =
        "Foto hanya boleh berformat JPG, PNG, atau WEBP.";
      pesan.style.color = "#dc2626";
      return;
    }
  }

  const totalUkuran = pdf.size +
    daftarFoto.reduce((total, foto) => total + foto.size, 0);

  if (totalUkuran > 10 * 1024 * 1024) {
    pesan.textContent =
      "Total ukuran PDF dan seluruh foto maksimal 10 MB.";
    pesan.style.color = "#dc2626";
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Menyimpan...";
  pesan.textContent = "Mengunggah dokumen dan foto dokumentasi...";
  pesan.style.color = "#1769aa";

  try {
    const pdfBase64 = await bacaFileBA(pdf);

    const fotoData = [];

    for (const foto of daftarFoto) {
      fotoData.push({
        nama: foto.name,
        mimeType: foto.type,
        base64: await bacaFileBA(foto)
      });
    }

    const data = {
      tanggal: document.getElementById("baTanggal").value,
      waktu: document.getElementById("baWaktu").value.trim(),
      namaKegiatan: document.getElementById("baNamaKegiatan").value.trim(),
      tempat: document.getElementById("baTempat").value.trim(),
      uraian: document.getElementById("baUraian").value.trim(),
      hasilKegiatan: document.getElementById("baHasil").value.trim(),
      keterangan: document.getElementById("baKeterangan").value.trim(),

      pdf: {
        nama: pdf.name,
        mimeType: pdf.type,
        base64: pdfBase64
      },

      foto: fotoData
    };

    const hasil = await apiBeritaAcara({
      action: "saveBeritaAcara",
      data: data
    });

    if (!hasil || !hasil.berhasil) {
      throw new Error(
        hasil?.pesan || "Gagal menyimpan Berita Acara."
      );
    }

    pesan.textContent =
      hasil.pesan || "Berita Acara berhasil disimpan.";

    pesan.style.color = "#15803d";

    await muatBeritaAcara();

    setTimeout(tutupModalBA, 700);

  } catch (error) {
    console.error("Gagal menyimpan Berita Acara:", error);
    pesan.textContent = error.message;
    pesan.style.color = "#dc2626";

  } finally {
    tombol.disabled = false;
    tombol.textContent = "Simpan Arsip Berita Acara";
  }
}

async function arsipkanBA(idBA) {
  const item = daftarBeritaAcara.find(
    x => String(x.idBA) === String(idBA)
  );

  if (!item) return;

  const yakin = confirm(
    "Arsipkan Berita Acara ini?\n\n" +
    item.namaKegiatan +
    "\n\nDokumen PDF dan foto tetap tersimpan di Google Drive."
  );

  if (!yakin) return;

  try {
    const hasil = await apiBeritaAcara({
      action: "deleteBeritaAcara",
      idBA: idBA
    });

    if (!hasil || !hasil.berhasil) {
      throw new Error(
        hasil?.pesan || "Gagal mengarsipkan Berita Acara."
      );
    }

    alert(hasil.pesan || "Berita Acara berhasil diarsipkan.");

    await muatBeritaAcara();

  } catch (error) {
    alert("Gagal mengarsipkan Berita Acara: " + error.message);
  }
}

/* EVENT LISTENER MODUL BERITA ACARA */

document.getElementById("btnTambahBA")
  ?.addEventListener("click", bukaModalBA);

document.getElementById("tutupModalBA")
  ?.addEventListener("click", tutupModalBA);

document.getElementById("batalBA")
  ?.addEventListener("click", tutupModalBA);

document.getElementById("formBA")
  ?.addEventListener("submit", simpanArsipBA);

document.getElementById("cariBA")
  ?.addEventListener("input", tampilkanTabelBA);

document.getElementById("filterTahunBA")
  ?.addEventListener("change", tampilkanTabelBA);

document.getElementById("tabelBA")
  ?.addEventListener("click", event => {
    const tombol = event.target.closest(
      '[data-aksi="arsip-ba"]'
    );

    if (!tombol) return;

    arsipkanBA(tombol.dataset.id);
  });


/****************************************************
 * PENGATURAN TAMPILAN HAK AKSES ROLE
 ****************************************************/

function roleAktif() {
  return String(
    penggunaAktif?.role || ""
  ).toUpperCase();
}


function terapkanHakAksesRole() {
  const role = roleAktif();

  // Menu Manajemen Pengguna hanya SUPERADMIN.
  document.querySelectorAll(
    '[data-page="pengguna"]'
  ).forEach(el => {
    el.classList.toggle(
      "hidden",
      role !== "SUPERADMIN"
    );
  });

  // Panel reset password hanya SUPERADMIN dan ADMIN.
  const panelReset = document.getElementById(
    "panelResetPassword"
  );

  if (panelReset) {
    panelReset.classList.toggle(
      "hidden",
      !["SUPERADMIN", "ADMIN"].includes(role)
    );
  }

  terapkanTombolRole();
}


/**
 * Sembunyikan tombol aksi berdasarkan role.
 * Ini hanya pembatasan tampilan.
 * Pengamanan sesungguhnya tetap di Apps Script.
 */
function terapkanTombolRole() {
  const role = roleAktif();

  const hanyaBaca = [
    "PENGURUS",
    "VIEWER"
  ].includes(role);

  const tanpaArsipkan = [
    "SEKRETARIS",
    "PENGURUS",
    "VIEWER"
  ].includes(role);

  document.querySelectorAll(
    "#appPage button, #appPage a"
  ).forEach(el => {
    const teks = String(
      el.textContent || ""
    ).trim().toLowerCase();

    // Hilangkan tombol arsipkan/hapus bagi sekretaris ke bawah.
    if (
      tanpaArsipkan &&
      (
        teks.includes("arsipkan") ||
        teks === "hapus"
      )
    ) {
      el.classList.add("hidden");
    }

    // Pengurus dan Viewer tidak boleh mengubah dokumen.
    if (
      hanyaBaca &&
      (
        teks === "edit" ||
        teks.includes("revisi pdf") ||
        teks.includes("generate nomor") ||
        teks.includes("tambah surat") ||
        teks.includes("simpan surat")
      )
    ) {
      el.classList.add("hidden");
    }
  });
}


// Tombol tabel dibuat secara dinamis.
// Amati perubahan DOM agar aturan tampilan diterapkan kembali.
const observerHakAkses = new MutationObserver(() => {
  terapkanTombolRole();
});

observerHakAkses.observe(
  document.getElementById("appPage"),
  {
    childList: true,
    subtree: true
  }
);


/****************************************************
 * MUAT DAFTAR RESET PASSWORD
 ****************************************************/

async function muatDaftarResetPassword() {
  const select = document.getElementById(
    "pilihPenggunaReset"
  );

  if (!select) return;

  const role = roleAktif();

  if (!["SUPERADMIN", "ADMIN"].includes(role)) return;

  select.innerHTML = `
    <option value="">Memuat pengguna...</option>
  `;

  try {
    const hasil = await panggilAPI({
      action: "getDaftarResetPassword",
      token: sessionStorage.getItem("PAFI_TOKEN")
    });

    if (!hasil.sukses) {
      throw new Error(
        hasil.pesan || "Gagal mengambil daftar pengguna."
      );
    }

    const daftar = hasil.data || [];

    select.innerHTML = `
      <option value="">Pilih pengguna</option>
      ${daftar.map(user => `
        <option value="${escapeHTML(user.userId)}">
          ${escapeHTML(user.nama)} - ${escapeHTML(user.role)}
        </option>
      `).join("")}
    `;

    if (!daftar.length) {
      select.innerHTML = `
        <option value="">Tidak ada akun yang dapat di-reset</option>
      `;
    }

  } catch (error) {
    select.innerHTML = `
      <option value="">${escapeHTML(error.message)}</option>
    `;
  }
}


/****************************************************
 * GANTI PASSWORD SENDIRI
 ****************************************************/

document.getElementById("formGantiPassword")
  ?.addEventListener("submit", async event => {

    event.preventDefault();

    const pesan = document.getElementById(
      "pesanGantiPassword"
    );

    const data = {
      passwordLama: document.getElementById("passwordLama").value,
      passwordBaru: document.getElementById("passwordBaru").value,
      konfirmasi: document.getElementById("konfirmasiPassword").value
    };

    pesan.textContent = "Memproses perubahan password...";

    try {
      const hasil = await panggilAPI({
        action: "gantiPasswordSendiri",
        data: data,
        token: sessionStorage.getItem("PAFI_TOKEN")
      });

      if (!hasil.sukses) {
        throw new Error(
          hasil.pesan || "Gagal mengganti password."
        );
      }

      alert(
        hasil.data.pesan ||
        "Password berhasil diganti. Silakan login kembali."
      );

      sessionStorage.removeItem("PAFI_TOKEN");
      sessionStorage.removeItem("PAFI_USER");

      penggunaAktif = null;
      tampilkanLogin();

    } catch (error) {
      pesan.textContent = error.message;
      pesan.style.color = "#dc2626";
    }
  });


/****************************************************
 * RESET PASSWORD PENGGUNA BAWAHAN
 ****************************************************/

document.getElementById("formResetPassword")
  ?.addEventListener("submit", async event => {

    event.preventDefault();

    const pesan = document.getElementById(
      "pesanResetPassword"
    );

    const data = {
      userId: document.getElementById("pilihPenggunaReset").value,
      passwordBaru: document.getElementById("passwordResetBaru").value,
      konfirmasi: document.getElementById("konfirmasiReset").value
    };

    if (!data.userId) {
      pesan.textContent = "Pilih pengguna terlebih dahulu.";
      pesan.style.color = "#dc2626";
      return;
    }

    if (!confirm("Yakin ingin mereset password pengguna ini?")) {
      return;
    }

    pesan.textContent = "Memproses reset password...";

    try {
      const hasil = await panggilAPI({
        action: "resetPasswordBawahan",
        data: data,
        token: sessionStorage.getItem("PAFI_TOKEN")
      });

      if (!hasil.sukses) {
        throw new Error(
          hasil.pesan || "Reset password gagal."
        );
      }

      pesan.textContent =
        hasil.data.pesan || "Password berhasil di-reset.";

      pesan.style.color = "#15803d";

      document.getElementById("formResetPassword").reset();

      await muatDaftarResetPassword();

    } catch (error) {
      pesan.textContent = error.message;
      pesan.style.color = "#dc2626";
    }
  });


/****************************************************
 * PEMBUKA PDF DENGAN VALIDASI BACKEND
 ****************************************************/

async function bukaPdfArsipTerproteksi(modul, idSurat, fileId) {
  // Buka jendela saat masih berada dalam interaksi pengguna
  // agar tidak mudah diblokir popup blocker.
  const jendela = window.open("about:blank", "_blank");

  try {
    const hasil = await panggilAPIAutentikasi({
      action: "getPdfArsipTerproteksi",
      modul: modul,
      idSurat: idSurat,
      fileId: fileId
    });

    if (!hasil || !hasil.base64) {
      throw new Error("Data PDF tidak diterima dari server.");
    }

    const karakter = atob(hasil.base64);
    const bytes = new Uint8Array(karakter.length);

    for (let i = 0; i < karakter.length; i++) {
      bytes[i] = karakter.charCodeAt(i);
    }

    const blob = new Blob([bytes], {
      type: "application/pdf"
    });

    const url = URL.createObjectURL(blob);

    if (jendela) {
      jendela.location.href = url;
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener";
      link.click();
    }

    setTimeout(() => URL.revokeObjectURL(url), 60000);

  } catch (error) {
    if (jendela) jendela.close();

    alert("PDF tidak dapat dibuka: " + error.message);
  }
}


/****************************************************
 * FRONTEND MANAJEMEN PENGGUNA
 ****************************************************/

let daftarPenggunaPAFI = [];


function pastikanSuperadmin() {
  const role = String(
    penggunaAktif?.role || ""
  ).toUpperCase();

  if (role !== "SUPERADMIN") {
    throw new Error("Akses hanya untuk SUPERADMIN.");
  }
}


/**
 * Memuat daftar akun.
 */
async function muatDaftarPengguna() {
  const tbody = document.getElementById("tabelPengguna");
  if (!tbody) return;

  try {
    pastikanSuperadmin();

    tbody.innerHTML = `
      <tr>
        <td colspan="7">Memuat daftar pengguna...</td>
      </tr>
    `;

    const hasil = await panggilAPIAutentikasi({
      action: "getDaftarPengguna"
    });

    daftarPenggunaPAFI = Array.isArray(hasil) ? hasil : [];

    tampilkanDaftarPengguna();

  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">${escapeHTML(error.message)}</td>
      </tr>
    `;
  }
}


/**
 * Menampilkan tabel pengguna.
 */
function tampilkanDaftarPengguna() {
  const tbody = document.getElementById("tabelPengguna");
  if (!tbody) return;

  if (!daftarPenggunaPAFI.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">Belum ada pengguna terdaftar.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = daftarPenggunaPAFI.map((user, index) => {
    const aktif = String(user.status).toUpperCase() === "AKTIF";

    const loginTerakhir = user.loginTerakhir
  ? new Date(user.loginTerakhir).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })
  : "Belum pernah login";

    const aksi = String(user.role).toUpperCase() === "SUPERADMIN"
      ? "-"
      : `
        <button type="button"
          class="btn btn-sm ${aktif ? "btn-danger" : "btn-primary"}"
          onclick="ubahStatusAkunPAFI(
            '${escapeHTML(user.userId)}',
            '${aktif ? "NONAKTIF" : "AKTIF"}'
          )">
          ${aktif ? "Nonaktifkan" : "Aktifkan"}
        </button>
      `;

    return `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHTML(user.nama)}</td>
        <td>${escapeHTML(user.email)}</td>
        <td>${escapeHTML(user.role)}</td>
        <td>
          <span class="status-surat">
            ${escapeHTML(user.status)}
          </span>
        </td>
        <td>${escapeHTML(loginTerakhir)}</td>
        <td>${aksi}</td>
      </tr>
    `;
  }).join("");
}


/**
 * Membuat akun pengguna.
 */
document.getElementById("formTambahPengguna")
  ?.addEventListener("submit", async event => {

    event.preventDefault();

    const tombol = document.getElementById("btnBuatPengguna");
    const pesan = document.getElementById("pesanTambahPengguna");

    try {
      pastikanSuperadmin();

      const data = {
        nama: document.getElementById("userNamaBaru").value.trim(),
        email: document.getElementById("userEmailBaru").value.trim(),
        password: document.getElementById("userPasswordBaru").value,
        role: document.getElementById("userRoleBaru").value
      };

      if (data.password.length < 12) {
        throw new Error("Password minimal 12 karakter.");
      }

      tombol.disabled = true;
      tombol.textContent = "Membuat akun...";

      const hasil = await panggilAPIAutentikasi({
        action: "buatPengguna",
        data: data
      });

      if (!hasil.berhasil) {
        throw new Error(hasil.pesan || "Gagal membuat pengguna.");
      }

      pesan.textContent =
        hasil.pesan || "Akun berhasil dibuat.";

      pesan.style.color = "#15803d";

      document.getElementById("formTambahPengguna").reset();

      await muatDaftarPengguna();

    } catch (error) {
      pesan.textContent = error.message;
      pesan.style.color = "#dc2626";

    } finally {
      tombol.disabled = false;
      tombol.textContent = "Buat Akun Pengguna";
    }
  });


/**
 * Mengaktifkan atau menonaktifkan akun.
 */
async function ubahStatusAkunPAFI(userId, status) {
  try {
    pastikanSuperadmin();

    const yakin = confirm(
      "Yakin ingin mengubah status akun menjadi " + status + "?"
    );

    if (!yakin) return;

    const hasil = await panggilAPIAutentikasi({
      action: "ubahStatusPengguna",
      data: {
        userId: userId,
        status: status
      }
    });

    alert(hasil.pesan || "Status akun berhasil diperbarui.");

    await muatDaftarPengguna();

  } catch (error) {
    alert("Gagal mengubah status akun: " + error.message);
  }
}


// Event tombol perbarui daftar pengguna.
document.getElementById("btnRefreshPengguna")
  ?.addEventListener("click", muatDaftarPengguna);
