
/* Favoris : ajout, retrait, affichage et sauvegarde locale */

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
    /* Stockage indisponible. */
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

/* Afficher les films favoris */


async function afficherFavoris() {
  const grille = document.querySelector("[data-grille-favoris]");
  const messageVide = document.querySelector("[data-favoris-vides]");
  const compteur = document.querySelector("[data-favoris-compteur]");

  if (!grille || !messageVide) return;

  try {
    const reponse = await fetch("../donnees/films.json");

    if (!reponse.ok) {
      throw new Error("Impossible de charger les films.");
    }

    const films = await reponse.json();
    const favoris = lireFavoris();

    const filmsFavoris = films.filter((film) =>
      favoris.includes(film.id)
    );

    grille.innerHTML = "";
    messageVide.hidden = filmsFavoris.length > 0;

    if (compteur) {
      compteur.textContent = `${filmsFavoris.length} film${filmsFavoris.length > 1 ? "s" : ""}`;
    }

    filmsFavoris.forEach((film) => {
      const element = document.createElement("li");

      const carte = document.createElement("article");
      carte.className = "carte-film";

      const lien = document.createElement("a");
      lien.className = "carte-film__lien";
      lien.href = `details-film.html?id=${encodeURIComponent(film.id)}`;

      const conteneurAffiche = document.createElement("div");
      conteneurAffiche.className = "carte-film__affiche-conteneur";

      const affiche = document.createElement("img");
      affiche.className = "carte-film__affiche";
      affiche.src = `../${film.affiche}`;
      affiche.alt = `Affiche du film ${film.titre}`;
      affiche.width = 600;
      affiche.height = 900;
      affiche.loading = "lazy";

      conteneurAffiche.appendChild(affiche);

      const corps = document.createElement("div");
      corps.className = "carte-film__corps";

      const titre = document.createElement("h3");
      titre.className = "carte-film__titre";
      titre.textContent = film.titre;

      const meta = document.createElement("p");
      meta.className = "carte-film__meta";
      meta.textContent = `${film.genre} · ${film.annee} · ${film.duree}`;

      const note = document.createElement("p");
      note.className = "notation carte-film__note";

      const etoiles = document.createElement("span");
      etoiles.className = "notation__etoiles";
      etoiles.setAttribute("aria-hidden", "true");

      const fond = document.createElement("span");
      fond.className = "notation__etoiles-fond";
      fond.textContent = "★★★★★";

      const remplies = document.createElement("span");
      remplies.className = "notation__etoiles-remplies";
      remplies.style.setProperty("--note", `${film.note * 20}%`);
      remplies.textContent = "★★★★★";

      etoiles.append(fond, remplies);

      const valeur = document.createElement("span");
      valeur.className = "notation__valeur";
      valeur.setAttribute("aria-hidden", "true");
      valeur.textContent = `${String(film.note).replace(".", ",")}/5`;

      const descriptionNote = document.createElement("span");
      descriptionNote.className = "texte-masque";
      descriptionNote.textContent = `Note : ${film.note} sur 5`;

      note.append(etoiles, valeur, descriptionNote);

      corps.append(titre, meta, note);
      lien.append(conteneurAffiche, corps);

      const bouton = document.createElement("button");
      bouton.className = "bouton bouton--secondaire";
      bouton.type = "button";
      bouton.textContent = "Retirer des favoris";
      bouton.dataset.retirerFavori = film.id;

      carte.append(lien, bouton);
      element.appendChild(carte);
      grille.appendChild(element);
    });

  } catch (erreur) {
    grille.textContent = "Impossible de charger vos favoris.";
    console.error(erreur);
  }
}


/* Ajouter ou retirer un film */

document.addEventListener("click", (evenement) => {
  const boutonFavori = evenement.target.closest("[data-favori]");

  if (boutonFavori) {
    const identifiant = boutonFavori.dataset.filmId;
    const titre = boutonFavori.dataset.filmTitre || "Ce film";
    const favoris = lireFavoris();
    const dejaFavori = favoris.includes(identifiant);

    const nouvelleListe = dejaFavori
      ? favoris.filter((element) => element !== identifiant)
      : [...favoris, identifiant];

    ecrireFavoris(nouvelleListe);
    mettreAJourBouton(boutonFavori, !dejaFavori);

    const confirmation = document.querySelector("[data-confirmation]");
    if (confirmation) {
      confirmation.textContent = dejaFavori
        ? `« ${titre} » a été retiré de vos favoris.`
        : `« ${titre} » a été ajouté à vos favoris.`;
    }

    return;
  }

  const boutonRetrait = evenement.target.closest("[data-retirer-favori]");

  if (boutonRetrait) {
    const identifiant = boutonRetrait.dataset.retirerFavori;
    const nouvelleListe = lireFavoris().filter(
      (element) => element !== identifiant
    );

    ecrireFavoris(nouvelleListe);
    afficherFavoris();
  }
});

document.addEventListener("cinescope:film-change", () => {
  rafraichirBoutons();
  afficherFavoris();
});

window.addEventListener("storage", () => {
  rafraichirBoutons();
  afficherFavoris();
});

rafraichirBoutons();
afficherFavoris();
