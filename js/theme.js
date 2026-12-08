
/* Mode clair / sombre */

const CLE_STOCKAGE = "cinescope:theme";
const racine = document.documentElement;
const bouton = document.querySelector("[data-bascule-theme]");
const preferenceSysteme = window.matchMedia("(prefers-color-scheme: dark)");

function themeCourant() {
  return racine.dataset.theme === "clair" ? "clair" : "sombre";
}

function appliquerTheme(theme, enregistrer = false) {
  racine.dataset.theme = theme;

  if (enregistrer) {
    try {
      localStorage.setItem(CLE_STOCKAGE, theme);
    } catch (erreur) {
      /* Stockage indisponible : le thème reste actif pour la session. */
    }
  }

  if (bouton) {
    const versClair = theme === "sombre";
    const libelle = versClair ? "Activer le mode clair" : "Activer le mode sombre";
    bouton.setAttribute("aria-label", libelle);
    bouton.title = libelle;
  }
}

if (bouton) {
  bouton.addEventListener("click", () => {
    appliquerTheme(themeCourant() === "clair" ? "sombre" : "clair", true);
  });
}

preferenceSysteme.addEventListener("change", (evenement) => {
  let choixEnregistre = null;

  try {
    choixEnregistre = localStorage.getItem(CLE_STOCKAGE);
  } catch (erreur) {
    choixEnregistre = null;
  }

  if (!choixEnregistre) {
    appliquerTheme(evenement.matches ? "sombre" : "clair");
  }
});

appliquerTheme(themeCourant());
