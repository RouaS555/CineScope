
/* Menu mobile */

const bascule = document.querySelector("[data-bascule-menu]");
const menu = document.getElementById("menu-principal");
const texteBascule = document.querySelector("[data-menu-texte]");
const mediaDesktop = window.matchMedia("(min-width: 40rem)");

if (bascule && menu) {
  const estOuvert = () => menu.dataset.ouvert === "true";

  function ouvrirMenu() {
    menu.dataset.ouvert = "true";
    bascule.setAttribute("aria-expanded", "true");
    if (texteBascule) texteBascule.textContent = "Fermer le menu";

    const premierLien = menu.querySelector("a");
    if (premierLien) premierLien.focus();
  }

  function fermerMenu(rendreFocus = false) {
    menu.dataset.ouvert = "false";
    bascule.setAttribute("aria-expanded", "false");
    if (texteBascule) texteBascule.textContent = "Ouvrir le menu";
    if (rendreFocus) bascule.focus();
  }

  bascule.addEventListener("click", () => {
    if (estOuvert()) {
      fermerMenu();
    } else {
      ouvrirMenu();
    }
  });

  menu.addEventListener("click", (evenement) => {
    if (evenement.target.closest("a")) fermerMenu();
  });

  document.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape" && estOuvert()) {
      fermerMenu(true);
    }
  });

  document.addEventListener("click", (evenement) => {
    if (!estOuvert()) return;
    if (menu.contains(evenement.target) || bascule.contains(evenement.target)) return;
    fermerMenu();
  });

  mediaDesktop.addEventListener("change", (evenement) => {
    if (evenement.matches) fermerMenu();
  });
}
