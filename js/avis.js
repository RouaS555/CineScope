
/* Gestion des avis */

const CLE_AVIS = "cinescope:avis";

const formulaire = document.querySelector("[data-formulaire-avis]");
const confirmation = document.querySelector("[data-confirmation-avis]");
const listeAvis = document.querySelector("[data-liste-avis]");
const messageVide = document.querySelector("[data-avis-vides]");

const rechercheFilm = document.querySelector("[data-recherche-film]");
const resultatsFilms = document.querySelector("[data-resultats-films]");
const filmChoisi = document.querySelector("[data-film-choisi]");
const erreurFilm = document.querySelector("[data-erreur-film]");

const filmVide = document.querySelector("[data-film-vide]");
const afficheFilm = document.querySelector("[data-film-affiche]");
const titreFilm = document.querySelector("[data-film-titre]");
const detailsFilm = document.querySelector("[data-film-details]");

let films = [];
let indexSelectionne = -1;

/* Lire les avis enregistrés */

function lireAvis() {
  try {
    const avis = JSON.parse(localStorage.getItem(CLE_AVIS) || "[]");
    return Array.isArray(avis) ? avis : [];
  } catch (erreur) {
    return [];
  }
}

/* Charger les films depuis le fichier JSON */

async function chargerFilms() {
  try {
    const reponse = await fetch("../donnees/films.json");

    if (!reponse.ok) {
      throw new Error("Impossible de charger les films.");
    }

    films = await reponse.json();
  } catch (erreur) {
    rechercheFilm.disabled = true;
    rechercheFilm.placeholder = "Impossible de charger les films.";
  }
}

/* Afficher les résultats de recherche */

function afficherResultats(terme) {
  resultatsFilms.replaceChildren();
  indexSelectionne = -1;

  const recherche = terme.trim().toLowerCase();

  if (!recherche) {
    fermerResultats();
    return;
  }

  const correspondances = films.filter((film) =>
    film.titre.toLowerCase().includes(recherche)
  );

  if (correspondances.length === 0) {
    const message = document.createElement("li");
    message.className = "selecteur-film__aucun";
    message.textContent = "Aucun film trouvé.";
    message.setAttribute("role", "option");
    resultatsFilms.appendChild(message);
  } else {
    correspondances.forEach((film, index) => {
      const option = document.createElement("li");
      option.className = "selecteur-film__option";
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.id = `film-option-${index}`;

      const image = document.createElement("img");
      image.src = `../${film.affiche}`;
      image.alt = "";
      image.loading = "lazy";

      const informations = document.createElement("span");
      informations.className = "selecteur-film__informations";

      const titre = document.createElement("strong");
      titre.textContent = film.titre;

      const genre = document.createElement("small");
      genre.textContent = `${film.genre} · ${film.annee}`;

      informations.append(titre, genre);
      option.append(image, informations);

      option.addEventListener("mousedown", (evenement) => {
        evenement.preventDefault();
      });

      option.addEventListener("click", () => {
        selectionnerFilm(film);
      });

      resultatsFilms.appendChild(option);
    });
  }

  resultatsFilms.hidden = false;
  rechercheFilm.setAttribute("aria-expanded", "true");
}

/* Fermer les résultats */

function fermerResultats() {
  resultatsFilms.hidden = true;
  rechercheFilm.setAttribute("aria-expanded", "false");
  rechercheFilm.removeAttribute("aria-activedescendant");
}

/* Sélectionner un film */

function selectionnerFilm(film) {
  filmChoisi.value = film.id;
  rechercheFilm.value = film.titre;
  rechercheFilm.setCustomValidity("");

  fermerResultats();

  erreurFilm.hidden = true;
  rechercheFilm.removeAttribute("aria-invalid");
  rechercheFilm.setAttribute("aria-describedby", "aide-recherche-film");
  filmVide.hidden = true;

  afficheFilm.src = `../${film.affiche}`;
  afficheFilm.alt = `Affiche du film ${film.titre}`;
  afficheFilm.hidden = false;

  titreFilm.textContent = film.titre;
  titreFilm.hidden = false;

  detailsFilm.textContent = `${film.genre} · ${film.annee} · ${film.duree}`;
  detailsFilm.hidden = false;
}

/* Recherche pendant la saisie */

rechercheFilm.addEventListener("input", () => {
  filmChoisi.value = "";

  afficheFilm.hidden = true;
  titreFilm.hidden = true;
  detailsFilm.hidden = true;
  filmVide.hidden = false;

  erreurFilm.hidden = true;
  rechercheFilm.removeAttribute("aria-invalid");
  rechercheFilm.setAttribute("aria-describedby", "aide-recherche-film");
  rechercheFilm.setCustomValidity("");

  afficherResultats(rechercheFilm.value);
});

/* Navigation au clavier */

rechercheFilm.addEventListener("keydown", (evenement) => {
  const options = resultatsFilms.querySelectorAll(
    '[role="option"]:not(.selecteur-film__aucun)'
  );

  if (evenement.key === "ArrowDown" && !resultatsFilms.hidden) {
    evenement.preventDefault();
    indexSelectionne = Math.min(indexSelectionne + 1, options.length - 1);
    mettreAJourOptionActive(options);
  }

  if (evenement.key === "ArrowUp" && !resultatsFilms.hidden) {
    evenement.preventDefault();
    indexSelectionne = Math.max(indexSelectionne - 1, 0);
    mettreAJourOptionActive(options);
  }

  if (evenement.key === "Enter" && indexSelectionne >= 0) {
    evenement.preventDefault();
    options[indexSelectionne]?.click();
  }

  if (evenement.key === "Escape") {
    fermerResultats();
  }
});

/* Mettre à jour le résultat actif */

function mettreAJourOptionActive(options) {
  options.forEach((option, index) => {
    option.setAttribute(
      "aria-selected",
      String(index === indexSelectionne)
    );
  });

  const optionActive = options[indexSelectionne];

  if (optionActive) {
    rechercheFilm.setAttribute("aria-activedescendant", optionActive.id);
    optionActive.scrollIntoView({ block: "nearest" });
  }
}

/* Fermer les résultats quand on quitte le champ */

rechercheFilm.addEventListener("blur", () => {
  setTimeout(fermerResultats, 150);
});

/* Afficher les avis publiés */

async function afficherAvis() {
  if (!listeAvis || !messageVide) return;

  const avis = lireAvis();

  listeAvis.replaceChildren();
  messageVide.hidden = avis.length > 0;

  avis.forEach((element) => {
    const film = films.find((f) => f.id === element.film);

    const carte = document.createElement("article");
    carte.className = "avis";

    const titre = document.createElement("h3");
    titre.className = "avis__film";
    titre.textContent = film ? film.titre : "Film inconnu";

    const auteur = document.createElement("p");
    auteur.className = "avis__auteur";
    auteur.textContent = element.nom || "Spectateur";

    const note = document.createElement("p");
    note.className = "avis__note";
    note.textContent = `${"★".repeat(element.note)}${"☆".repeat(5 - element.note)} (${element.note}/5)`;
    note.setAttribute("aria-label", `Note : ${element.note} sur 5`);

    const commentaire = document.createElement("p");
    commentaire.className = "avis__commentaire";
    commentaire.textContent = element.commentaire;

    const date = document.createElement("p");
    date.className = "avis__date";

    const dateAvis = new Date(element.date);
    date.textContent = Number.isNaN(dateAvis.getTime())
      ? ""
      : dateAvis.toLocaleDateString("fr-FR");

    carte.append(titre, auteur, note, commentaire, date);
    listeAvis.appendChild(carte);
  });
}

/* Envoyer un avis */

formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();

  if (!filmChoisi.value) {
    erreurFilm.textContent =
      "Veuillez sélectionner un film dans les résultats.";
    erreurFilm.hidden = false;
    rechercheFilm.setAttribute("aria-invalid", "true");
    rechercheFilm.setAttribute("aria-describedby", "aide-recherche-film erreur-film");

    rechercheFilm.setCustomValidity("Veuillez sélectionner un film.");
    rechercheFilm.reportValidity();
    rechercheFilm.focus();
    return;
  }

  const donnees = new FormData(formulaire);

  const nouvelAvis = {
    film: donnees.get("film"),
    nom: donnees.get("nom").trim(),
    note: Number(donnees.get("note")),
    commentaire: donnees.get("commentaire").trim(),
    date: new Date().toISOString()
  };

  const avis = lireAvis();
  avis.push(nouvelAvis);

  try {
    localStorage.setItem(CLE_AVIS, JSON.stringify(avis));

    confirmation.textContent =
      "Merci ! Votre avis a été enregistré avec succès.";
    confirmation.hidden = false;

    formulaire.reset();

    filmChoisi.value = "";
    rechercheFilm.removeAttribute("aria-invalid");
    rechercheFilm.setAttribute("aria-describedby", "aide-recherche-film");
    afficheFilm.hidden = true;
    titreFilm.hidden = true;
    detailsFilm.hidden = true;
    filmVide.hidden = false;

    await afficherAvis();
  } catch (erreur) {
    confirmation.textContent =
      "Impossible d'enregistrer votre avis. Vérifiez le stockage de votre navigateur.";
    confirmation.hidden = false;
  }
});

/* Initialisation */

async function initialiserAvis() {
  await chargerFilms();
  await afficherAvis();
}

initialiserAvis();
