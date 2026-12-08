
/* Catalogue : recherche, filtres et fiche film */

const normaliser = (texte) =>
  String(texte)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const formaterNote = (note) => String(note).replace(".", ",");

/* ---------- Page catalogue ---------- */

const grille = document.querySelector("[data-grille-films]");

if (grille) {
  const cartes = [...grille.querySelectorAll("[data-film]")];
  const recherche = document.querySelector("[data-recherche]");
  const puces = [...document.querySelectorAll("[data-filtre-genre]")];
  const compteur = document.querySelector("[data-resultats]");
  const messageVide = document.querySelector("[data-aucun-resultat]");
  let genreActif = "tous";

  function appliquerFiltres() {
    const terme = normaliser(recherche ? recherche.value : "");
    let visibles = 0;

    cartes.forEach((carte) => {
      const texte = normaliser(
        [carte.dataset.titre, carte.dataset.genre, carte.dataset.realisateur].join(" ")
      );
      const correspondGenre = genreActif === "tous" || carte.dataset.genre === genreActif;
      const correspondTexte = terme === "" || texte.includes(terme);
      const visible = correspondGenre && correspondTexte;
      const cellule = carte.closest("li") || carte;

      cellule.hidden = !visible;
      if (visible) visibles += 1;
    });

    if (compteur) {
      compteur.textContent =
        visibles === 0 ? "Aucun film" : `${visibles} film${visibles > 1 ? "s" : ""}`;
    }

    if (messageVide) messageVide.hidden = visibles !== 0;
  }

  function choisirGenre(genre) {
    genreActif = genre;

    puces.forEach((puce) => {
      const actif = puce.dataset.filtreGenre === genre;
      puce.setAttribute("aria-pressed", String(actif));
      puce.classList.toggle("puce--actif", actif);
    });

    appliquerFiltres();
  }

  puces.forEach((puce) => {
    puce.addEventListener("click", () => choisirGenre(puce.dataset.filtreGenre));
  });

  if (recherche) {
    recherche.addEventListener("input", appliquerFiltres);
  }

  const parametres = new URLSearchParams(window.location.search);
  const genreDemande = parametres.get("genre");
  const genreValide = puces.some((puce) => puce.dataset.filtreGenre === genreDemande);

  if (genreDemande && genreValide) {
    choisirGenre(genreDemande);
  } else {
    appliquerFiltres();
  }
}

/* ---------- Page détail ---------- */

const fiche = document.querySelector("[data-detail-film]");

if (fiche) {
  const parametres = new URLSearchParams(window.location.search);
  const identifiant = parametres.get("id");

  const afficherFilm = (film) => {
    document.title = `${film.titre} — CineScope`;

    const affiche = fiche.querySelector("[data-detail-affiche]");
    if (affiche) {
      affiche.src = `../${film.affiche}`;
      affiche.alt = `Affiche du film ${film.titre}`;
    }

    const champs = {
      "[data-detail-genre]": film.genre,
      "[data-detail-titre]": film.titre,
      "[data-detail-annee]": film.annee,
      "[data-detail-duree]": film.duree,
      "[data-detail-realisateur]": film.realisateur,
      "[data-detail-synopsis]": film.synopsis,
      "[data-detail-valeur]": `${formaterNote(film.note)}/5`,
      "[data-detail-note-masquee]": `Note : ${formaterNote(film.note)} sur 5`,
      "[data-detail-fil-ariane]": film.titre,
      "[data-detail-info-realisateur]": film.realisateur,
      "[data-detail-info-annee]": film.annee,
      "[data-detail-info-duree]": film.duree,
      "[data-detail-info-genre]": film.genre,
    };

    Object.entries(champs).forEach(([selecteur, valeur]) => {
      const element = fiche.querySelector(selecteur);
      if (element) element.textContent = valeur;
    });

    const etoiles = fiche.querySelector("[data-detail-etoiles]");
    if (etoiles) etoiles.style.setProperty("--note", `${(film.note / 5) * 100}%`);

    const boutonFavori = fiche.querySelector("[data-favori]");
    if (boutonFavori) {
      boutonFavori.dataset.filmId = film.id;
      boutonFavori.dataset.filmTitre = film.titre;
    }

    const lienAvis = fiche.querySelector("[data-detail-lien-avis]");
    if (lienAvis) lienAvis.href = `donner-avis.html?film=${encodeURIComponent(film.id)}`;

    document.dispatchEvent(new CustomEvent("cinescope:film-change"));
  };

  if (identifiant) {
    fetch("../donnees/films.json")
      .then((reponse) => {
        if (!reponse.ok) throw new Error("Fichier de données introuvable");
        return reponse.json();
      })
      .then((films) => {
        const film = films.find((element) => element.id === identifiant);
        if (film) afficherFilm(film);
      })
      .catch(() => {
        /* Le contenu statique de la fiche reste affiché. */
      });
  }
}
