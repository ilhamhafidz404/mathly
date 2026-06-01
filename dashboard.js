import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const sidebarLogout = document.getElementById("sidebarLogout");
const confirmLogout = document.getElementById("confirmLogout");
const dashboardError = document.getElementById("dashboardError");

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "-";
}

function showError(message) {
  if (!dashboardError) return;
  dashboardError.textContent = message;
  dashboardError.classList.remove("d-none");
}

function hideError() {
  if (!dashboardError) return;
  dashboardError.textContent = "";
  dashboardError.classList.add("d-none");
}

function getInitials(name = "") {
  return name
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("") || "G";
}

function getBestName(data, user) {
  return (
    data?.namaLengkap ||
    data?.nama_lengkap ||
    data?.nama ||
    data?.fullName ||
    data?.name ||
    user?.displayName ||
    (user?.email ? user.email.split("@")[0] : "") ||
    "Guru MATHLY"
  );
}

function getBestUsername(data, user) {
  return (
    data?.username ||
    data?.userName ||
    data?.namaUser ||
    (user?.email ? user.email.split("@")[0] : "-")
  );
}

function getBestEmail(data, user) {
  return data?.email || user?.email || "-";
}

function getBestRole(data) {
  return data?.role || "guru";
}

function getBestStatus(data) {
  const aktifValue = data?.aktif;

  if (
    aktifValue === false ||
    aktifValue === "false" ||
    aktifValue === "tidak" ||
    aktifValue === "nonaktif" ||
    aktifValue === 0
  ) {
    return "Tidak Aktif";
  }

  return "Aktif";
}

async function doLogout() {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    showError("Logout gagal: " + error.message);
  }
}

if (confirmLogout) {
  confirmLogout.addEventListener("click", doLogout);
}

if (sidebarLogout) {
  sidebarLogout.addEventListener("click", function (e) {
    e.preventDefault();
    const modalEl = document.getElementById("logoutModal");
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    }
  });
}

onAuthStateChanged(auth, async (user) => {
  hideError();

  if (!user) {
    window.location.href = "index.html";
    return;
  }

  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    let data = {};
    if (userSnap.exists()) {
      data = userSnap.data();
    }

    const nama = getBestName(data, user);
    const username = getBestUsername(data, user);
    const email = getBestEmail(data, user);
    const role = getBestRole(data);
    const status = getBestStatus(data);

    setText("teacherName", nama);
    setText("sidebarNamaGuru", nama);
    setText("profileNama", nama);
    setText("profileNama2", nama);
    setText("profileUsername", username);
    setText("profileEmail", email);
    setText("profileRole", role);
    setText("profileAktif", status);
    setText("teacherRole", role);
    setText("teacherStatus", status);
    setText("teacherEmail", email);

    const miniAvatar = document.getElementById("miniAvatar");
    if (miniAvatar) {
      miniAvatar.textContent = getInitials(nama);
    }
  } catch (error) {
    showError("Gagal memuat dashboard: " + error.message);
  }
});