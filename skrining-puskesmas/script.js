// ============================
// LOGIN & REGISTER (LocalStorage)
// ============================
const USERS_KEY = "users_puskesmas";
const SESSION_KEY = "session_user_puskesmas";

function loadUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

function protectPage() {
  const session = getSession();
  const currentPage = window.location.pathname.split("/").pop();

  if (currentPage === "dashboard.html" || currentPage === "") {
    if (!session) {
      window.location.href = "index.html";
    }
  }
}

// ============================
// REGISTER
// ============================
function initRegister() {
  const btnRegister = document.getElementById("btnRegister");
  if (!btnRegister) return;

  btnRegister.addEventListener("click", () => {
    const nama = document.getElementById("regNama").value.trim();
    const username = document.getElementById("regUsername").value.trim();
    const password = document.getElementById("regPassword").value.trim();
    const role = document.getElementById("regRole").value;

    if (!nama || !username || !password || !role) {
      alert("Semua field wajib diisi!");
      return;
    }

    const users = loadUsers();
    const exists = users.find((u) => u.username === username);

    if (exists) {
      alert("Username sudah dipakai, coba yang lain!");
      return;
    }

    const newUser = {
      id: Date.now(),
      nama,
      username,
      password,
      role,
    };

    users.push(newUser);
    saveUsers(users);

    alert("Register berhasil ✅ Silakan login.");
    window.location.href = "index.html";
  });
}

// ============================
// LOGIN
// ============================
function initLogin() {
  const btnLogin = document.getElementById("btnLogin");
  if (!btnLogin) return;

  btnLogin.addEventListener("click", () => {
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (!username || !password) {
      alert("Username dan password wajib diisi!");
      return;
    }

    const users = loadUsers();
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      alert("Login gagal ❌ Username atau password salah!");
      return;
    }

    setSession({
      id: user.id,
      nama: user.nama,
      username: user.username,
      role: user.role,
    });

    alert("Login berhasil ✅");
    window.location.href = "dashboard.html";
  });
}

// ============================
// MENU NAVIGASI
// ============================
function showPage(pageName) {
  const pages = document.querySelectorAll(".page");
  pages.forEach((p) => (p.style.display = "none"));

  const target = document.getElementById(`page-${pageName}`);
  if (target) target.style.display = "block";

  // refresh data saat pindah page
  if (pageName === "rekap") renderTable();
  if (pageName === "akun") renderAkun();
  if (pageName === "dashboard") renderDashboard();
}

function initMenu() {
  const buttons = document.querySelectorAll("[data-page]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = btn.getAttribute("data-page");
      showPage(page);
    });
  });
}

// ============================
// FITUR SKRINING (LocalStorage)
// ============================
const STORAGE_KEY = "data_skrining_puskesmas";

// element halaman index
const klasterSelect = document.getElementById("klaster");
const skriningFields = document.getElementById("skriningFields");
const tbodyData = document.getElementById("tbodyData");

const btnSimpan = document.getElementById("btnSimpan");
const btnResetForm = document.getElementById("btnResetForm");
const btnHapusSemua = document.getElementById("btnHapusSemua");

// ❌ inputNo dihapus (NO otomatis)
const inputNama = document.getElementById("nama");
const inputNik = document.getElementById("nik");
const inputAlamat = document.getElementById("alamat");
const inputUmur = document.getElementById("umur");

const btnLogout = document.getElementById("btnLogout");
const infoUser = document.getElementById("infoUser");

// SEARCH REKAP
const searchRekap = document.getElementById("searchRekap");
const btnClearSearch = document.getElementById("btnClearSearch");

// list skrining
const listKlaster2 = [
  "Hipotiroid Kongenital",
  "Talasemia",
  "Anemia Usia Sekolah & Remaja",
  "Hipertensi",
  "Diabetes Melitus",
  "Stroke",
  "Jantung",
  "Kanker Serviks",
  "Kanker Payudara",
  "Kanker Kolorektal",
  "Penyakit Paru Obstruktif Kronis",
  "TBC",
  "Hepatitis",
  "Kekerasan pada Perempuan & Anak",
  "Kesehatan Jiwa",
  "Kebugaran Jasmani",
];

const listKlaster3 = [
  "Hipertensi",
  "Diabetes Melitus",
  "Stroke",
  "Jantung (EKG)",
  "Kanker Payudara",
  "Kanker Kolorektal",
  "Penyakit Paru Obstruktif Kronis",
  "TBC",
  "Kesehatan Jiwa",
  "Kekerasan pada Perempuan & Anak",
  "Skrining Siklas & Geriatri",
];

function getListByKlaster(value) {
  return value === "klaster2" ? listKlaster2 : listKlaster3;
}

function renderSkriningInputs() {
  if (!skriningFields || !klasterSelect) return;

  const klaster = klasterSelect.value;
  const list = getListByKlaster(klaster);

  skriningFields.innerHTML = "";

  list.forEach((item, index) => {
    const box = document.createElement("div");
    box.className = "skrining-card";

    // ✅ nomor pertanyaan otomatis: index + 1
    box.innerHTML = `
      <h3>${index + 1}. ${item}</h3>
      <div class="skrining-grid">
        <div class="field">
          <label>TGL</label>
          <input type="date" id="tgl_${index}">
        </div>
        <div class="field">
          <label>HASIL</label>
          <select id="hasil_${index}">
            <option value="">-- pilih --</option>
            <option value="Normal">Normal</option>
            <option value="Tidak Normal">Tidak Normal</option>
            <option value="Perlu Rujukan">Perlu Rujukan</option>
            <option value="Belum Diperiksa">Belum Diperiksa</option>
          </select>
        </div>
      </div>
    `;

    skriningFields.appendChild(box);
  });
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function resetForm() {
  if (!inputNama) return;

  inputNama.value = "";
  inputNik.value = "";
  inputAlamat.value = "";
  inputUmur.value = "";

  renderSkriningInputs();
}

function validateBasic() {
  if (!inputNama.value.trim()) return "Nama wajib diisi!";
  if (!inputNik.value.trim()) return "NIK wajib diisi!";
  if (!inputAlamat.value.trim()) return "Alamat wajib diisi!";
  if (!inputUmur.value.trim()) return "Umur wajib diisi!";
  return null;
}

function handleSimpan() {
  const err = validateBasic();
  if (err) {
    alert(err);
    return;
  }

  const klaster = klasterSelect.value;
  const list = getListByKlaster(klaster);

  const skrining = list.map((item, index) => {
    const tgl = document.getElementById(`tgl_${index}`).value;
    const hasil = document.getElementById(`hasil_${index}`).value;

    return {
      namaSkrining: item,
      tgl: tgl || "",
      hasil: hasil || "",
    };
  });

  const session = getSession();

  // ✅ NO DATA OTOMATIS
  const data = loadData();
  const nomorOtomatis = data.length + 1;

  const newItem = {
    id: Date.now(),
    no: nomorOtomatis,
    klaster: klaster,
    nama: inputNama.value.trim(),
    nik: inputNik.value.trim(),
    alamat: inputAlamat.value.trim(),
    umur: Number(inputUmur.value),
    skrining: skrining,
    createdAt: new Date().toISOString(),
    createdBy: session ? session.username : "-",
  };

  data.push(newItem);
  saveData(data);

  alert("Data skrining berhasil disimpan ✅");
  resetForm();
  renderTable();
  renderDashboard();
}

function formatKlaster(value) {
  if (value === "klaster2") return "Klaster 2 (Ibu & Anak)";
  if (value === "klaster3") return "Klaster 3 (Dewasa & Lansia)";
  return value;
}

// ============================
// REKAP TABLE + SEARCH
// ============================
function renderTable() {
  if (!tbodyData) return;

  const data = loadData();

  const keyword = searchRekap ? searchRekap.value.trim().toLowerCase() : "";

  const filtered = data.filter((item) => {
    const nama = (item.nama || "").toLowerCase();
    const nik = (item.nik || "").toLowerCase();
    return nama.includes(keyword) || nik.includes(keyword);
  });

  tbodyData.innerHTML = "";

  if (filtered.length === 0) {
    tbodyData.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding:18px;">
          Data tidak ditemukan ❌
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach((item, idx) => {
    const detail = item.skrining
      .filter((s) => s.tgl || s.hasil)
      .map(
        (s) =>
          `<div><span class="badge">${s.namaSkrining}</span><br/>TGL: ${
            s.tgl || "-"
          } | HASIL: ${s.hasil || "-"}</div><br/>`
      )
      .join("");

    const tr = document.createElement("tr");

    // ✅ NO TABEL selalu urut sesuai tampilan
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${formatKlaster(item.klaster)}</td>
      <td>${item.nama}</td>
      <td>${item.nik}</td>
      <td>${item.alamat}</td>
      <td>${item.umur}</td>
      <td>${detail || "-"}</td>
      <td>
        <button class="btn danger" onclick="hapusItem(${item.id})">Hapus</button>
      </td>
    `;

    tbodyData.appendChild(tr);
  });
}

function hapusItem(id) {
  const data = loadData();
  const newData = data.filter((item) => item.id !== id);
  saveData(newData);
  renderTable();
  renderDashboard();
}

function hapusSemua() {
  if (confirm("Yakin hapus semua data skrining?")) {
    localStorage.removeItem(STORAGE_KEY);
    renderTable();
    renderDashboard();
  }
}

// ============================
// KELOLA AKUN (ADMIN)
// ============================
const tbodyAkun = document.getElementById("tbodyAkun");

function renderAkun() {
  if (!tbodyAkun) return;

  const users = loadUsers();
  tbodyAkun.innerHTML = "";

  if (users.length === 0) {
    tbodyAkun.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; padding:18px;">
          Tidak ada akun terdaftar
        </td>
      </tr>
    `;
    return;
  }

  users.forEach((u) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${u.nama}</td>
      <td>${u.username}</td>
      <td>${u.role}</td>
      <td>
        <button class="btn danger" onclick="hapusAkun(${u.id})">Hapus</button>
      </td>
    `;
    tbodyAkun.appendChild(tr);
  });
}

function hapusAkun(id) {
  const session = getSession();

  if (session && session.id === id) {
    alert("Kamu tidak bisa menghapus akun yang sedang login!");
    return;
  }

  if (confirm("Yakin ingin menghapus akun ini?")) {
    let users = loadUsers();
    users = users.filter((u) => u.id !== id);
    saveUsers(users);

    alert("Akun berhasil dihapus ✅");
    renderAkun();
    renderDashboard();
  }
}

window.hapusAkun = hapusAkun;

// ============================
// DASHBOARD STATS
// ============================
function renderDashboard() {
  const statTotalData = document.getElementById("statTotalData");
  const statTotalAkun = document.getElementById("statTotalAkun");
  const statK2 = document.getElementById("statK2");
  const statK3 = document.getElementById("statK3");

  if (!statTotalData) return;

  const data = loadData();
  const users = loadUsers();

  statTotalData.innerText = data.length;
  statTotalAkun.innerText = users.length;
  statK2.innerText = data.filter((d) => d.klaster === "klaster2").length;
  statK3.innerText = data.filter((d) => d.klaster === "klaster3").length;
}

// ============================
// ROLE ACCESS
// ============================
function applyRoleAccess() {
  const session = getSession();
  if (!session) return;

  if (infoUser) {
    infoUser.innerText = `Login Sebagai ${session.role}`;
  }

  // Petugas tidak boleh hapus semua data
  if (btnHapusSemua && session.role === "Petugas") {
    btnHapusSemua.style.display = "none";
  }

  // Petugas tidak boleh kelola akun
  const btnMenuAkun = document.getElementById("btnMenuAkun");
  if (btnMenuAkun && session.role === "Petugas") {
    btnMenuAkun.style.display = "none";
  }
}

// ============================
// INIT
// ============================
protectPage();
initRegister();
initLogin();

if (btnLogout) {
  btnLogout.addEventListener("click", logout);
}

// jika halaman index ada klasterSelect berarti sedang di index.html
if (klasterSelect) {
  initMenu();
  applyRoleAccess();

  renderSkriningInputs();
  renderTable();
  renderAkun();
  renderDashboard();

  // default buka dashboard
  showPage("dashboard");

  klasterSelect.addEventListener("change", renderSkriningInputs);

  if (btnSimpan) btnSimpan.addEventListener("click", handleSimpan);
  if (btnResetForm) btnResetForm.addEventListener("click", resetForm);

  if (btnHapusSemua) btnHapusSemua.addEventListener("click", hapusSemua);

  // SEARCH REKAP
  if (searchRekap) {
    searchRekap.addEventListener("input", renderTable);
  }

  if (btnClearSearch) {
    btnClearSearch.addEventListener("click", () => {
      searchRekap.value = "";
      renderTable();
    });
  }
}

window.hapusItem = hapusItem;
