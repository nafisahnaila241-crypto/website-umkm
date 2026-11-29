const tombolMenu = document.querySelector(".nav-toggle");
const daftarMenu = document.querySelector("#menu-utama");

function aturMenu(buka) {
  daftarMenu.classList.toggle("is-open", buka);
  tombolMenu.setAttribute("aria-expanded", String(buka));
  tombolMenu.setAttribute("aria-label", buka ? "Tutup menu" : "Buka menu");
}

if (tombolMenu && daftarMenu) {
  tombolMenu.addEventListener("click", () => {
    aturMenu(!daftarMenu.classList.contains("is-open"));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && daftarMenu.classList.contains("is-open")) {
      aturMenu(false);
      tombolMenu.focus();
    }
  });
}