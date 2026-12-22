// Configuration de l'application. C'est ici qu'on ajoute ou modifie des champs :
// la fiche, la liste, le CSV et le mail se construisent à partir de ce fichier.
// Le destinataire du mail et l'adresse PMB ne sont volontairement pas ici (dépôt public) :
// ils se saisissent dans Réglages et restent sur le téléphone.

// Numéro de version (SemVer), le même que VERSION dans sw.js. Affiché dans Réglages.
const VERSION_APP = "2.0.0";

const CONFIG = {
  objetMail: "Veille acquisitions",

  // Champs de la fiche (l'ISBN, la date et la priorité sont gérés à part).
  //   type : "text" (défaut) ou "select"
  //   toujours : affiché sur chaque fiche, sans étoile possible
  //   options : liste des choix d'un "select" (la cote utilise la liste `cotes` ci-dessous)
  champs: [
    { id: "titre", label: "Titre", toujours: true, placeholder: "Titre du livre" },
    { id: "auteur", label: "Auteur", toujours: true, placeholder: "Nom de l'auteur" },
    { id: "public", label: "Public", type: "select", toujours: true, options: ["Adulte", "Enfant", "Adolescent", "Petite enfance"] },
    { id: "cote", label: "Cote", type: "select", toujours: true },
    {
      id: "motif", label: "Motif", type: "select", toujours: true,
      options: [
        "Complément de série", "Demande usager", "Rentrée littéraire", "Classique ou incontournable",
        "Auteur suivi", "Rachat ou remplacement", "Sélection prix littéraire", "Thématique", "Coup de coeur",
        "Tome manquant", "Fin de série",
      ],
      // Même liste que Biblio' Achats (referentiels/motifs.csv). « Coup de coeur » reste écrit ainsi
      // pour les fiches déjà enregistrées : Achats le ramène à « Coup de cœur » au versement.
    },
    { id: "editeur", label: "Éditeur", placeholder: "Maison d'édition" },
    { id: "prix", label: "Prix indicatif", placeholder: "ex. 22,50 €" },
    { id: "commentaire", label: "Commentaire", placeholder: "Pour l'acquéreur" },
    { id: "illustrateur", label: "Illustrateur" },
  ],

  // Champs non obligatoires affichés d'office (modifiable ensuite dans Réglages, étoile).
  favorisParDefaut: ["editeur", "prix", "commentaire"],

  // DEBUT cotes (nomenclature 2027 ; à reporter dans projets/referentiel-cotes, qui régénère ce bloc)
  // Cotes PMB : [cote, libellé, publics]. Une même cote sert à plusieurs publics : c'est le public
  // (« Code statistique » dans PMB) qui distingue un roman ado d'un roman adulte.
  // null = « à déterminer » (pas de filtre).
  cotes: [
    ["R", "Roman", ["Adulte", "Adolescent", "Enfant"]],
    ["RX", "Roman policier", ["Adulte", "Adolescent", "Enfant"]],
    ["RSF", "Roman science-fiction", ["Adulte", "Adolescent", "Enfant"]],
    ["R♥", "Romance et dark romance", ["Adulte"]],
    ["RT", "Terroir", ["Adulte"]],
    ["GC", "Grands caractères", ["Adulte"]],
    ["BD", "Bande dessinée", ["Adulte", "Adolescent", "Enfant"]],
    ["MAN", "Manga", ["Adulte", "Adolescent", "Enfant"]],
    ["DOC", "Documentaire", ["Adulte", "Adolescent", "Enfant", "Petite enfance"]],
    ["P", "Poésie", ["Adulte", "Adolescent", "Enfant"]],
    ["C", "Conte", ["Enfant"]],
    ["A", "Album", ["Enfant", "Petite enfance"]],
    ["PL", "Première lecture", ["Enfant"]],
    ["ADET", "À déterminer", null],
  ],
  // FIN cotes

  // Ancienne nomenclature → nouvelle. Sert à convertir les fiches déjà sur le téléphone, et ce
  // qu'envoie une Veilleuse pas encore à jour. L'ancienne cote portait le public : il est repris
  // si la fiche n'en a pas (JR devient R, public Adolescent).
  anciensPublics: { "Ado": "Adolescent", "Bébé": "Petite enfance" },
  anciennesCotes: {
    RROM: ["R♥", "Adulte"], ABD: ["BD", "Adulte"], ABDM: ["MAN", "Adulte"], TER: ["RT", "Adulte"],
    JR: ["R", "Adolescent"], JRX: ["RX", "Adolescent"], JRSF: ["RSF", "Adolescent"],
    JBD: ["BD", "Adolescent"], JBDM: ["MAN", "Adolescent"],
    ER: ["R", "Enfant"], ERX: ["RX", "Enfant"], ERSF: ["RSF", "Enfant"],
    EBD: ["BD", "Enfant"], EBDM: ["MAN", "Enfant"], EA: ["A", "Enfant"], EDOC: ["DOC", "Enfant"],
    E1DOC: ["DOC", "Petite enfance"], EABB: ["A", "Petite enfance"],
  },
  // Cotes inchangées, mais réservées aux adultes jusqu'ici : une ancienne fiche sans public est adulte.
  cotesAdultesAvant: ["R", "RX", "RSF", "BD", "GC", "DOC"],

  // Photo de couverture : réduite avant l'envoi (côté le plus long, en pixels ; qualité JPEG).
  photo: { taille: 800, qualite: 0.72 },

  // BnF. Si le navigateur bloque l'appel direct (CORS), remplacer `base` par l'adresse
  // d'un petit relais (ex. Cloudflare Worker) qui transmet les chemins /api/SRU et /couverture.
  bnf: {
    base: "https://catalogue.bnf.fr",
    couvertures: true,
  },

  // Sudoc (ABES) : prend le relais quand la BnF ne trouve rien. L'ISBN donne un numéro de notice
  // (PPN), la notice se lit en UNIMARC. Le serveur répond aux appels du navigateur (CORS).
  sudoc: {
    base: "https://www.sudoc.fr",
  },

  // PMB : connecteur sortant JSON-RPC. Méthode et type de recherche à confirmer
  // avec l'administrateur PMB (0 = tous les champs).
  pmb: {
    methode: "pmbesOPACAnonymous_simpleSearch",
    typeRecherche: 0,
  },

  // Mode « au kilomètre » : délai minimal entre deux lectures (ms).
  pauseKilometre: 1500,

  // Zoom de la caméra à l'ouverture du scanner (ramené dans les limites de l'appareil).
  zoomDepart: 1.5,
};
