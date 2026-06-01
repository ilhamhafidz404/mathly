import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, db, auth } from "./firebase-config.js";

const loginForm = document.getElementById("loginForm");
const loginIdInput = document.getElementById("loginId");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const errorMessage = document.getElementById("errorMessage");
const successMessage = document.getElementById("successMessage");
const loginButton = document.getElementById("loginButton");
const loginSpinner = document.getElementById("loginSpinner");

function isConfigReady() {
  return !Object.values(firebaseConfig).some((value) => String(value).includes("GANTI_DENGAN") || String(value).includes("PROJECT_ID_ANDA"));
}

function hideAlerts() {
  errorMessage.classList.add("d-none");
  successMessage.classList.add("d-none");
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("d-none");
  successMessage.classList.add("d-none");
}

function showSuccess(message) {
  successMessage.textContent = message;
  successMessage.classList.remove("d-none");
  errorMessage.classList.add("d-none");
}

function setLoading(isLoading) {
  loginButton.disabled = isLoading;
  loginSpinner.classList.toggle("d-none", !isLoading);
  loginButton.querySelector(".button-text").textContent = isLoading ? "Memproses..." : "Masuk";
}

function normalizeLoginId(value) {
  return value.trim().toLowerCase();
}

function mapFirebaseError(error) {
  const code = error?.code || "";

  if (error?.message === "Username tidak ditemukan.") {
    return "Username tidak ditemukan";
  }

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "Password salah atau akun tidak ditemukan";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan login. Coba lagi beberapa saat";
    case "auth/network-request-failed":
      return "Koneksi internet bermasalah";
    default:
      return error?.message || "Login gagal";
  }
}

async function resolveEmailFromLoginId(loginId) {
  if (loginId.includes("@")) {
    return loginId;
  }

  const usersRef = collection(db, "users");
  const q = query(usersRef, where("username", "==", loginId), limit(1));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("Username tidak ditemukan.");
  }

  return snapshot.docs[0].data().email;
}

async function loadTeacherProfile(uid) {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error("Data profil guru tidak ditemukan");
  }

  const userData = userSnap.data();

  if (userData.role !== "guru") {
    await signOut(auth);
    throw new Error("Akun ini tidak memiliki akses halaman guru");
  }

  if (userData.aktif === false) {
    await signOut(auth);
    throw new Error("Akun guru tidak aktif");
  }

  return userData;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideAlerts();

  if (!loginForm.checkValidity()) {
    loginForm.classList.add("was-validated");
    return;
  }

  if (!isConfigReady()) {
    showError("Firebase belum dikonfigurasi. Isi file firebase-config.js terlebih dahulu");
    return;
  }

  setLoading(true);

  try {
    const loginId = normalizeLoginId(loginIdInput.value);
    const email = await resolveEmailFromLoginId(loginId);
    const password = passwordInput.value;

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    await loadTeacherProfile(userCredential.user.uid);

    showSuccess("Login berhasil. Mengalihkan ke dashboard guru...");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 800);
  } catch (error) {
    console.error(error);
    showError(mapFirebaseError(error));
  } finally {
    setLoading(false);
  }
});

[loginIdInput, passwordInput].forEach((input) => {
  input?.addEventListener("input", () => {
    hideAlerts();
  });
});

togglePassword?.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.setAttribute("aria-label", isPassword ? "Sembunyikan password" : "Tampilkan password");
});

onAuthStateChanged(auth, async (user) => {
  if (!user || !isConfigReady()) return;

  try {
    await loadTeacherProfile(user.uid);
    if (window.location.pathname.endsWith("index.html") || window.location.pathname === "/") {
      window.location.href = "dashboard.html";
    }
  } catch (error) {
    console.error(error);
  }
});