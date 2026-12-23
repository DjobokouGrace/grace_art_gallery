# Galerie d'art — projet de départ

## 1. Organisation

- `index.html` : structure et contenu des pages/sections.
- `css/style.css` : couleurs, typographie, mise en page et adaptation mobile.
- `js/script.js` : liste des œuvres, filtres et fenêtre de détail.
- `images/` : vos fichiers image (tableaux et photo d'atelier).

## 2. Lancer le site

1. Décompressez le dossier `galerie-art`.
2. Ouvrez le dossier dans Visual Studio Code (ou un autre éditeur).
3. Ajoutez vos images dans `images/`.
4. Ouvrez `index.html` dans votre navigateur. Pour travailler plus confortablement, vous pouvez utiliser l'extension Live Server de VS Code.

## 3. Ajouter vos tableaux

Copiez les images dans `images/` et nommez-les par exemple `oeuvre-1.jpg`, `oeuvre-2.jpg`, etc.
Dans `js/script.js`, modifiez ou ajoutez des objets dans le tableau `artworks` :

    {
      title: "Nom de l'œuvre",
      category: "portrait",
      categoryLabel: "Portrait",
      image: "images/mon-tableau.jpg",
      description: "Description de l'œuvre."
    }

Catégories reconnues par les filtres : `abstrait`, `portrait`, `nature`.
Pour une nouvelle catégorie, ajoutez aussi un bouton de filtre dans `index.html`.

Remplacez également :
- `images/oeuvre-1.jpg` par votre image principale (ou modifiez son chemin dans `index.html`).
- `images/atelier.jpg` par une photo de votre atelier.
- `votre-adresse@email.com` par votre adresse dans `index.html`.
- les liens `#` des réseaux sociaux par vos vrais liens.

## 4. À savoir

Cette première version est un site statique : elle affiche les œuvres définies dans le fichier JavaScript. Il n'y a pas encore de compte administrateur, de base de données, ni de paiement en ligne. Ces éléments pourront être ajoutés dans une deuxième étape.
