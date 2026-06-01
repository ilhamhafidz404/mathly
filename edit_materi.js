const firebaseConfig = {
  apiKey: "AIzaSyBcCwKi4Pzfosamjd-GnIQD3LD_c-JiLig",
  authDomain: "appmathlyquiz-8b7f2.firebaseapp.com",
  databaseURL: "https://appmathlyquiz-8b7f2-default-rtdb.firebaseio.com",
  projectId: "appmathlyquiz-8b7f2",
  storageBucket: "appmathlyquiz-8b7f2.firebasestorage.app",
  messagingSenderId: "744552790636",
  appId: "1:744552790636:web:9712bb6080a47764093649",
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const storage = firebase.storage();
const COLLECTION_NAME = "materi_quiz";

let allMateriData = [];

function getEl(id) { return document.getElementById(id); }
function setValue(id, value) { const el = getEl(id); if (el) el.value = value ?? ""; }
function getValue(id) { const el = getEl(id); return el ? el.value.trim() : ""; }

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeJsString(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'")
    .replaceAll('"', '\\"')
    .replaceAll("\n", "\\n")
    .replaceAll("\r", "\\r");
}

function getKode(materi) { return materi.kodeMateri || materi.kode || materi.id || ""; }
function getJudul(materi) { return materi.judul || materi.judulMateri || materi.namaMateri || ""; }
function getJenis(materi) { return materi.jenis || materi.kategori || ""; }
function getRingkasan(materi) { return materi.ringkasan || materi.deskripsi || ""; }
function getExamples(materi) { return Array.isArray(materi.examples) ? materi.examples : []; }

function normalizeOperator(op, jenis) {
  const value = String(op || "").trim();
  if (value === "÷" || value === "/" || value.toLowerCase() === "bagi") return "÷";
  if (value === "×" || value === "x" || value === "*" || value.toLowerCase() === "kali") return "×";
  return jenis === "pembagian" ? "÷" : "×";
}

function makeExample(label, p1, q1, operator, p2, q2, catatan) {
  return {
    label,
    p1: Number(p1),
    q1: Number(q1),
    operator,
    p2: Number(p2),
    q2: Number(q2),
    catatan,
  };
}

const DEFAULT_MATERI = {
  perkalian: {
    kodeMateri: "perkalian",
    judul: "Perkalian Pecahan",
    jenis: "perkalian",
    ringkasan: "Perkalian pecahan dilakukan dengan mengalikan pembilang dengan pembilang dan penyebut dengan penyebut, lalu hasilnya disederhanakan.",
    examples: [
      makeExample("Soal 1", 1, 3, "×", 3, 1, "Bilangan bulat 3 cukup ditulis sebagai 3 pada soal, lalu saat menghitung dapat diubah menjadi 3/1."),
      makeExample("Soal 2", 3, 4, "×", 4, 5, "Setelah dikalikan, sederhanakan hasil pecahan jika masih bisa."),
    ],
  },
  pembagian: {
    kodeMateri: "pembagian",
    judul: "Pembagian Pecahan",
    jenis: "pembagian",
    ringkasan: "Pembagian pecahan dilakukan dengan membalik pecahan kedua, mengubah tanda bagi menjadi kali, kemudian mengalikan dan menyederhanakan hasilnya.",
    examples: [
      makeExample("Soal 3", 3, 5, "÷", 5, 1, "Bilangan bulat 5 cukup ditulis sebagai 5 pada soal, lalu saat menghitung dapat diubah menjadi 5/1 dan dibalik menjadi 1/5."),
      makeExample("Soal 4", 1, 4, "÷", 1, 2, "Balik 1/2 menjadi 2/1, lalu ubah pembagian menjadi perkalian."),
    ],
  },
};

function fractionText(p, q) {
  if (Number(q) === 1) return String(p);
  return `${p}/${q}`;
}

function calcAnswer(ex) {
  const p1 = Number(ex.p1 || 0);
  const q1 = Number(ex.q1 || 1) || 1;
  const p2 = Number(ex.p2 || 0);
  const q2 = Number(ex.q2 || 1) || 1;
  let num = 0;
  let den = 1;

  if (normalizeOperator(ex.operator) === "÷") {
    num = p1 * q2;
    den = q1 * p2;
  } else {
    num = p1 * p2;
    den = q1 * q2;
  }

  if (den === 0) den = 1;

  const fpb = gcd(Math.abs(num), Math.abs(den));
  num = num / fpb;
  den = den / fpb;

  if (den < 0) {
    num *= -1;
    den *= -1;
  }

  return fractionText(num, den);
}

function gcd(a, b) {
  if (b === 0) return a === 0 ? 1 : a;
  return gcd(b, a % b);
}

function examplesPreview(examples) {
  if (!examples.length) return `<small class="text-muted">Belum ada contoh</small>`;
  const rows = examples.slice(0, 2).map((ex) => {
    const op = normalizeOperator(ex.operator);
    const soal = `${fractionText(ex.p1, ex.q1)} ${op} ${fractionText(ex.p2, ex.q2)} = ${calcAnswer(ex)}`;
    return `<li><strong>${escapeHtml(ex.label || "Contoh")}</strong>: ${escapeHtml(soal)}</li>`;
  }).join("");
  return `<ol class="contoh-list">${rows}</ol>`;
}

function setExampleForm(index, ex, jenis) {
  const prefix = `ex${index}`;
  setValue(`${prefix}Label`, ex?.label || `Soal ${index}`);
  setValue(`${prefix}P1`, ex?.p1 ?? "");
  setValue(`${prefix}Q1`, ex?.q1 ?? "");
  setValue(`${prefix}Op`, normalizeOperator(ex?.operator, jenis));
  setValue(`${prefix}P2`, ex?.p2 ?? "");
  setValue(`${prefix}Q2`, ex?.q2 ?? "");
  setValue(`${prefix}Catatan`, ex?.catatan || "");
}

function getExampleForm(index, jenis) {
  const prefix = `ex${index}`;
  const label = getValue(`${prefix}Label`) || `Soal ${index}`;
  const p1 = getValue(`${prefix}P1`);
  const q1 = getValue(`${prefix}Q1`);
  const op = normalizeOperator(getValue(`${prefix}Op`), jenis);
  const p2 = getValue(`${prefix}P2`);
  const q2 = getValue(`${prefix}Q2`);
  const catatan = getValue(`${prefix}Catatan`);

  if (!validateNumber(p1, `${label} pembilang pertama`)) return null;
  if (!validateNumber(q1, `${label} penyebut pertama`)) return null;
  if (!validateNumber(p2, `${label} pembilang kedua`)) return null;
  if (!validateNumber(q2, `${label} penyebut kedua`)) return null;

  if (Number(q1) === 0 || Number(q2) === 0) {
    alert(`${label}: penyebut tidak boleh 0.`);
    return null;
  }

  return makeExample(label, p1, q1, op, p2, q2, catatan);
}

function validateNumber(value, label) {
  if (value === "") {
    alert(`${label} harus diisi.`);
    return false;
  }
  if (Number.isNaN(Number(value))) {
    alert(`${label} harus berupa angka.`);
    return false;
  }
  return true;
}

function showPageInfo(message, type = "success") {
  const alertContainer = getEl("alertContainer");
  if (!alertContainer) return;

  const alertClass = type === "danger" ? "alert-danger" : "alert-success";
  alertContainer.innerHTML = `
    <div class="alert ${alertClass} alert-dismissible fade show mb-0" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>
  `;
  alertContainer.style.display = "block";
  alertContainer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showForm(mode = "add") {
  const formCard = getEl("formMateriCard");
  const formTitle = getEl("formTitle");
  const saveBtn = getEl("saveBtn");

  if (formCard) {
    formCard.style.display = "block";
    formCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (formTitle) formTitle.textContent = mode === "edit" ? "✏️ Edit Materi" : "📤 Tambah Materi Baru";
  if (saveBtn) saveBtn.textContent = mode === "edit" ? "Simpan Perubahan" : "Simpan";
}

function hideForm() {
  const formCard = getEl("formMateriCard");
  if (formCard) formCard.style.display = "none";
}

function resetForm() {
  setValue("materiId", "");
  setValue("kodeMateri", "");
  setValue("judulMateri", "");
  setValue("jenisMateri", "");
  setValue("ringkasanMateri", "");

  setExampleForm(1, {}, "perkalian");
  setExampleForm(2, {}, "perkalian");

}

function openAddForm() {
  resetForm();
  setValue("kodeMateri", "perkalian");
  applyDefaultByKode("perkalian");
  showForm("add");
}

function openEditForm(materiId) {
  const materi = allMateriData.find((item) => item.id === materiId);
  if (!materi) {
    alert("Materi tidak ditemukan.");
    return;
  }

  const kode = getKode(materi);
  const jenis = getJenis(materi) || kode;
  const examples = getExamples(materi);

  setValue("materiId", materi.id);
  setValue("kodeMateri", kode);
  setValue("judulMateri", getJudul(materi));
  setValue("jenisMateri", jenis);
  setValue("ringkasanMateri", getRingkasan(materi));
  setExampleForm(1, examples[0] || {}, jenis);
  setExampleForm(2, examples[1] || {}, jenis);


  showForm("edit");
}

function applyDefaultByKode(kode) {
  const data = DEFAULT_MATERI[kode];
  if (!data) return;
  setValue("judulMateri", data.judul);
  setValue("jenisMateri", data.jenis);
  setValue("ringkasanMateri", data.ringkasan);
  setExampleForm(1, data.examples[0], data.jenis);
  setExampleForm(2, data.examples[1], data.jenis);
}

async function fetchMateriData() {
  const loadingMsg = getEl("loadingMsg");
  const emptyMsg = getEl("emptyMsg");
  const table = getEl("materiTable");

  if (loadingMsg) {
    loadingMsg.style.display = "block";
    loadingMsg.textContent = "⏳ Memuat data dari Firebase...";
  }
  if (emptyMsg) emptyMsg.style.display = "none";
  if (table) table.style.display = "none";

  try {
    const snapshot = await db.collection(COLLECTION_NAME).get();
    allMateriData = [];
    snapshot.forEach((doc) => allMateriData.push({ id: doc.id, ...doc.data() }));

    allMateriData.sort((a, b) => {
      const kodeA = getKode(a);
      const kodeB = getKode(b);
      if (kodeA === "perkalian") return -1;
      if (kodeB === "perkalian") return 1;
      return kodeA.localeCompare(kodeB);
    });

    renderTable(allMateriData);
    if (loadingMsg) loadingMsg.style.display = "none";
  } catch (error) {
    console.error(error);
    if (loadingMsg) loadingMsg.textContent = "❌ Gagal memuat data: " + error.message;
  }
}

function renderTable(data) {
  const materiList = getEl("materiList");
  const table = getEl("materiTable");
  const emptyMsg = getEl("emptyMsg");
  if (!materiList || !table) return;

  materiList.innerHTML = "";

  if (!data.length) {
    table.style.display = "none";
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }

  table.style.display = "table";
  if (emptyMsg) emptyMsg.style.display = "none";

  data.forEach((materi, index) => {
    const row = document.createElement("tr");
    const idJs = escapeJsString(materi.id);
    const kode = getKode(materi);
    const judul = getJudul(materi);
    const jenis = getJenis(materi);

    row.innerHTML = `
      <td>${index + 1}</td>
      <td><span class="kode-badge">${escapeHtml(kode || "Belum ada kode")}</span><br><small class="text-muted">Doc: ${escapeHtml(materi.id)}</small></td>
      <td>${judul ? escapeHtml(judul) : `<small class="text-muted">Belum ada judul</small>`}</td>
      <td>${jenis ? escapeHtml(jenis) : `<small class="text-muted">-</small>`}</td>
      <td>${examplesPreview(getExamples(materi))}</td>
      <td>
        <button class="btn-edit" type="button" onclick="openEditForm('${idJs}')">Edit</button>
        <button class="btn-delete" type="button" onclick="deleteMateri('${idJs}', this)">Hapus</button>
      </td>
    `;
    materiList.appendChild(row);
  });
}

async function saveMateri() {
  const saveBtn = getEl("saveBtn");
  const materiId = getValue("materiId");
  const kode = getValue("kodeMateri");
  const judul = getValue("judulMateri");
  const jenis = getValue("jenisMateri");
  const ringkasan = getValue("ringkasanMateri");

  if (!materiId) {
    alert("Pilih materi yang ingin diedit dari daftar.");
    return;
  }

  if (!kode) return alert("Kode materi harus dipilih.");
  if (!judul) return alert("Judul materi harus diisi.");
  if (!jenis) return alert("Jenis materi harus dipilih.");


  const ex1 = getExampleForm(1, jenis);
  if (!ex1) return;
  const ex2 = getExampleForm(2, jenis);
  if (!ex2) return;

  const finalDocId = materiId || kode;
  const dataMateri = {
    kodeMateri: kode,
    judul,
    jenis,
    ringkasan,
    examples: [ex1, ex2],
    gambar: "",
    gambarUrl: "",
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  };

  try {
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = "Menyimpan perubahan...";
    }

    await db.collection(COLLECTION_NAME).doc(materiId).set(dataMateri, { merge: true });
    alert("✅ Materi berhasil diperbarui.");

    resetForm();
    hideForm();
    await fetchMateriData();
    showPageInfo("Data Berhasil Diperbarui");
  } catch (error) {
    console.error(error);
    alert("❌ Gagal menyimpan materi: " + error.message);
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = "Simpan Perubahan";
    }
  }
}

async function deleteMateri(materiId, btn) {
  const yakin = confirm(`Yakin ingin menghapus materi ini?\nID: ${materiId}`);
  if (!yakin) return;

  try {
    if (btn) btn.disabled = true;
    await db.collection(COLLECTION_NAME).doc(materiId).delete();
    allMateriData = allMateriData.filter((materi) => materi.id !== materiId);
    renderTable(allMateriData);
    alert("✅ Materi berhasil dihapus.");
  } catch (error) {
    console.error(error);
    alert("❌ Gagal menghapus materi: " + error.message);
    if (btn) btn.disabled = false;
  }
}

async function syncDefaultMateri() {
  const btn = getEl("btnSinkronMateri");
  try {
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Menyinkronkan...";
    }

    for (const [docId, data] of Object.entries(DEFAULT_MATERI)) {
      await db.collection(COLLECTION_NAME).doc(docId).set({
        ...data,
        gambar: "",
        gambarUrl: "",
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        audioUrl: firebase.firestore.FieldValue.delete(),
        audioFileName: firebase.firestore.FieldValue.delete(),
      }, { merge: true });
    }

    alert("✅ Materi default berhasil disinkronkan ke Firebase.");
    await fetchMateriData();
  } catch (error) {
    console.error(error);
    alert("❌ Gagal sinkron materi: " + error.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "🔄 Sinkronkan Materi Default";
    }
  }
}

function setupSearch() {
  const searchInput = getEl("searchInput");
  if (!searchInput) return;

  searchInput.addEventListener("input", function () {
    const keyword = this.value.toLowerCase().trim();
    const filtered = allMateriData.filter((materi) => {
      return (
        materi.id.toLowerCase().includes(keyword) ||
        getKode(materi).toLowerCase().includes(keyword) ||
        getJudul(materi).toLowerCase().includes(keyword) ||
        getJenis(materi).toLowerCase().includes(keyword) ||
        examplesPreview(getExamples(materi)).toLowerCase().includes(keyword)
      );
    });
    renderTable(filtered);
  });
}

function setupKodeChange() {
  const kodeMateri = getEl("kodeMateri");
  if (!kodeMateri) return;

  kodeMateri.addEventListener("change", function () {
    const kode = this.value;
    if (kode && !getValue("materiId")) {
      applyDefaultByKode(kode);
    }
  });
}

function setupLogout() {
  const sidebarLogout = getEl("sidebarLogout");
  if (!sidebarLogout) return;

  sidebarLogout.addEventListener("click", function (e) {
    e.preventDefault();
    if (confirm("Yakin ingin logout?")) window.location.href = "login.html";
  });
}

document.addEventListener("DOMContentLoaded", function () {
  getEl("btnSinkronMateri")?.addEventListener("click", syncDefaultMateri);
  getEl("btnTutupForm")?.addEventListener("click", hideForm);
  getEl("btnResetForm")?.addEventListener("click", function () { resetForm(); hideForm(); });
  getEl("saveBtn")?.addEventListener("click", saveMateri);

  setupSearch();
  setupKodeChange();
  setupLogout();
  fetchMateriData();
});
