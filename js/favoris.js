
/* Favoris : ajout, retrait et sauvegarde locale */

const CLE_FAVORIS = "cinescope:favoris";

function lireFavoris() {
  try {
    const valeur = JSON.parse(localStorage.getItem(CLE_FAVORIS) || "[]");
    return Array.isArray(valeur) ? valeur : [];
  } catch (erreur) {
    return [];
  }
}

function ecrireFavoris(liste) {
  try {
    localStorage.setItem(CLE_FAVORIS, JSON.stringify(liste));
  } catch (erreur) {
    /* Stockage indisponible : l'action reste valable pour la session. */
  }
}

function mettreAJourBouton(bouton, actif) {
  bouton.setAttribute("aria-pressed", String(actif));

  const texte = bouton.querySelector("[data-favori-texte]");
  if (texte) {
    texte.textContent = actif ? "Retirer des favoris" : "Ajouter aux favoris";
  }
}

function rafraichirBoutons() {
  const favoris = lireFavoris();

  document.querySelectorAll("[data-favori]").forEach((bouton) => {
    mettreAJourBouton(bouton, favoris.includes(bouton.dataset.filmId));
  });
}

document.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("[data-favori]");
  if (!bouton) return;

  const identifiant = bouton.dataset.filmId;
  const titre = bouton.dataset.filmTitre || "Ce film";
  const favoris = lireFavoris();
  const dejaFavori = favoris.includes(identifiant);

  const nouvelleListe = dejaFavori
    ? favoris.filter((element) => element !== identifiant)
    : [...favoris, identifiant];

  ecrireFavoris(nouvelleListe);
  mettreAJourBouton(bouton, !dejaFavori);

  const confirmation = document.querySelector("[data-confirmation]");
  if (confirmation) {
    confirmation.textContent = dejaFavori
      ? `« ${titre} » a été retiré de vos favoris.`
      : `« ${titre} » a été ajouté à vos favoris.`;
  }
});

document.addEventListener("cinescope:film-change", rafraichirBoutons);

rafraichirBoutons();
