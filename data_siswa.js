import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBcCwKi4Pzfosamjd-GnIQD3LD_c-JiLig",
  authDomain: "appmathlyquiz-8b7f2.firebaseapp.com",
  projectId: "appmathlyquiz-8b7f2",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const tbody = document.getElementById("siswaBody");
const alertContainer = document.getElementById("alertContainer");
const btnTambahSiswa = document.getElementById("btnTambahSiswa");
const inputCari = document.getElementById("cariSiswa");
const sidebarLogout = document.getElementById("sidebarLogout");
const confirmLogoutBtn = document.getElementById("confirmLogoutBtn");

const siswaModalEl = document.getElementById("siswaModal");
const logoutModalEl = document.getElementById("logoutModal");
const siswaModal = new bootstrap.Modal(siswaModalEl);
const logoutModal = new bootstrap.Modal(logoutModalEl);

const siswaModalLabel = document.getElementById("siswaModalLabel");
const formSiswa = document.getElementById("formSiswa");
const siswaDocId = document.getElementById("siswaDocId");
const inputNamaLengkap = document.getElementById("inputNamaLengkap");
const inputNamaDepan = document.getElementById("inputNamaDepan");
const inputNisn = document.getElementById("inputNisn");
const inputKelas = document.getElementById("inputKelas");
const inputAngkatan = document.getElementById("inputAngkatan");
const inputFotoUrl = document.getElementById("inputFotoUrl");

let daftarSiswa = [];
const siswaCache = new Map();

function aman(value) {
  if (value === undefined || value === null || value === "") return "-";
  return String(value);
}

function escapeHtml(value) {
  return aman(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showAlert(message, type = "success") {
  alertContainer.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>
  `;
}

function getNamaSiswa(data) {
  return data.namaLengkap || data.nama || "";
}

function ambilNamaDepanDariNama(namaLengkap) {
  const nama = String(namaLengkap || "").trim();
  if (!nama) return "";
  return nama.split(/\s+/)[0];
}

function getNamaDepan(data) {
  return data.namaDepan || data.nama_depan || ambilNamaDepanDariNama(getNamaSiswa(data));
}

function getFotoSiswa(data) {
  return data.fotoUrl || data.fotoURL || data.urlFoto || data.photoUrl || data.foto || "";
}

function getInisial(data) {
  const namaDepan = getNamaDepan(data);
  const namaLengkap = getNamaSiswa(data);
  return (namaDepan || namaLengkap || "S").trim().charAt(0).toUpperCase();
}

function renderFotoSiswa(item) {
  const fotoUrl = String(getFotoSiswa(item) || "").trim();

  if (!fotoUrl) {
    return `<span class="foto-placeholder">${escapeHtml(getInisial(item))}</span>`;
  }

  return `
    <img
      class="foto-siswa"
      src="${escapeHtml(fotoUrl)}"
      alt="Foto ${escapeHtml(getNamaSiswa(item) || "siswa")}" 
      onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';"
    >
    <span class="foto-placeholder" style="display:none;">${escapeHtml(getInisial(item))}</span>
  `;
}

function renderSiswa(data) {
  siswaCache.clear();

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4">Data siswa kosong.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((item, index) => {
    siswaCache.set(item.id, item);
    return `
      <tr>
        <td>${index + 1}</td>
        <td>${renderFotoSiswa(item)}</td>
        <td>${escapeHtml(getNamaSiswa(item))}</td>
        <td>${escapeHtml(getNamaDepan(item))}</td>
        <td>${escapeHtml(item.nisn)}</td>
        <td>${escapeHtml(item.kelas)}</td>
        <td>${escapeHtml(item.angkatan)}</td>
        <td class="text-nowrap">
          <button class="btn-edit" data-id="${escapeHtml(item.id)}">Edit</button>
          <button class="btn-hapus" data-id="${escapeHtml(item.id)}">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

async function loadSiswa() {
  try {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4"><div class="spinner"></div> Loading data...</td></tr>`;

    let snapshot;
    try {
      snapshot = await getDocs(query(collection(db, "siswa"), orderBy("namaLengkap", "asc")));
    } catch (_) {
      snapshot = await getDocs(collection(db, "siswa"));
    }

    daftarSiswa = snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
    daftarSiswa.sort((a, b) => getNamaSiswa(a).localeCompare(getNamaSiswa(b), "id"));
    renderSiswa(daftarSiswa);
  } catch (err) {
    console.error("Gagal memuat data siswa:", err);
    showAlert("Gagal memuat data siswa: " + err.message, "danger");
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4">Error memuat data.</td></tr>`;
  }
}

function filterSiswa(keyword) {
  const q = String(keyword || "").toLowerCase().trim();
  if (!q) {
    renderSiswa(daftarSiswa);
    return;
  }

  const hasil = daftarSiswa.filter((item) => {
    const nama = getNamaSiswa(item).toLowerCase();
    const namaDepan = getNamaDepan(item).toLowerCase();
    const nisn = String(item.nisn || "").toLowerCase();
    const kelas = String(item.kelas || "").toLowerCase();
    const angkatan = String(item.angkatan || "").toLowerCase();
    return nama.includes(q) || namaDepan.includes(q) || nisn.includes(q) || kelas.includes(q) || angkatan.includes(q);
  });

  renderSiswa(hasil);
}

function resetFormTambah() {
  siswaDocId.value = "";
  formSiswa.reset();
  siswaModalLabel.textContent = "Tambah Siswa";
}

function bukaModalTambah() {
  resetFormTambah();
  siswaModal.show();
}

function bukaModalEdit(id) {
  const data = siswaCache.get(id);
  if (!data) {
    showAlert("Data siswa tidak ditemukan.", "warning");
    return;
  }

  siswaDocId.value = id;
  inputNamaLengkap.value = getNamaSiswa(data);
  inputNamaDepan.value = getNamaDepan(data);
  inputNisn.value = data.nisn || "";
  inputKelas.value = data.kelas || "";
  inputAngkatan.value = data.angkatan || "";
  inputFotoUrl.value = getFotoSiswa(data);
  siswaModalLabel.textContent = "Edit Siswa";
  siswaModal.show();
}

inputNamaLengkap.addEventListener("blur", () => {
  if (!inputNamaDepan.value.trim()) {
    inputNamaDepan.value = ambilNamaDepanDariNama(inputNamaLengkap.value);
  }
});

async function simpanSiswa(event) {
  event.preventDefault();

  const id = siswaDocId.value.trim();
  const namaLengkap = inputNamaLengkap.value.trim();
  const namaDepan = inputNamaDepan.value.trim() || ambilNamaDepanDariNama(namaLengkap);
  const nisn = inputNisn.value.trim();
  const kelas = inputKelas.value.trim();
  const angkatan = inputAngkatan.value.trim();
  const fotoUrl = inputFotoUrl.value.trim();

  if (!namaLengkap || !namaDepan || !nisn || !kelas) {
    showAlert("Nama lengkap, nama depan, NISN, dan kelas wajib diisi.", "warning");
    return;
  }

  const payload = {
    namaLengkap,
    nama: namaLengkap,
    namaDepan,
    nisn,
    kelas,
    angkatan,
    fotoUrl,
    updatedAt: serverTimestamp()
  };

  try {
    if (id) {
      await updateDoc(doc(db, "siswa", id), payload);
      showAlert("Data siswa berhasil diperbarui.");
    } else {
      await addDoc(collection(db, "siswa"), {
        ...payload,
        createdAt: serverTimestamp()
      });
      showAlert("Data siswa berhasil ditambahkan.");
    }

    siswaModal.hide();
    resetFormTambah();
    await loadSiswa();
  } catch (err) {
    console.error("Gagal menyimpan data siswa:", err);
    showAlert("Gagal menyimpan data: " + err.message, "danger");
  }
}

async function hapusSiswa(id) {
  const data = siswaCache.get(id);
  const nama = data ? getNamaSiswa(data) : "siswa ini";
  const yakin = confirm(`Hapus data ${nama}? Data nilai siswa tidak ikut terhapus.`);
  if (!yakin) return;

  try {
    await deleteDoc(doc(db, "siswa", id));
    showAlert("Data siswa berhasil dihapus.");
    await loadSiswa();
  } catch (err) {
    console.error("Gagal menghapus data siswa:", err);
    showAlert("Gagal menghapus data: " + err.message, "danger");
  }
}

async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.warn("Logout Firebase Auth dilewati:", error.message);
  } finally {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "login.html";
  }
}

btnTambahSiswa.addEventListener("click", bukaModalTambah);
formSiswa.addEventListener("submit", simpanSiswa);
inputCari.addEventListener("input", (event) => filterSiswa(event.target.value));

sidebarLogout.addEventListener("click", (event) => {
  event.preventDefault();
  logoutModal.show();
});
confirmLogoutBtn.addEventListener("click", logout);

tbody.addEventListener("click", (event) => {
  const editButton = event.target.closest(".btn-edit");
  const hapusButton = event.target.closest(".btn-hapus");

  if (editButton) bukaModalEdit(editButton.dataset.id);
  if (hapusButton) hapusSiswa(hapusButton.dataset.id);
});

document.addEventListener("DOMContentLoaded", loadSiswa);
