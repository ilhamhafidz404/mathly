document.addEventListener("DOMContentLoaded", function () {
  // Ambil tombol logout dan modal logout
  const logoutButton = document.getElementById("sidebarLogout");
  const modalLogout = new bootstrap.Modal(document.getElementById("logoutModal"));

  // Menampilkan modal logout saat tombol logout di klik
  logoutButton.addEventListener("click", function (e) {
    e.preventDefault(); // Mencegah aksi default
    modalLogout.show(); // Menampilkan modal konfirmasi logout
  });

  // Jika tombol batal diklik, tutup modal
  document.getElementById("cancelLogout").addEventListener("click", function () {
    modalLogout.hide();
  });

  // Jika tombol konfirmasi logout diklik
  document.getElementById("confirmLogout").addEventListener("click", function () {
    // Simulasi logout (misalnya menggunakan Firebase atau metode lainnya)
    // Misalnya, jika menggunakan Firebase
    // firebase.auth().signOut().then(() => {
    //   window.location.href = "login.html";
    // }).catch((error) => {
    //   console.log("Error during logout:", error);
    // });

    // Jika tidak menggunakan Firebase, langsung logout ke halaman login
    window.location.href = "login.html"; // Ganti dengan URL halaman login
  });
});