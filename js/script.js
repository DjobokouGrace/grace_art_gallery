// 1. Ajoutez vos œuvres dans cette liste.
// Pour chaque œuvre : image = chemin dans images/, category = filtre correspondant.
const artworks = [
  {
    title: "Échos intérieurs",
    category: "abstrait",
    categoryLabel: "Abstrait",
    image: "img/my_art_g/give_him.png",
    description: "Une composition autour des formes, des couleurs et du mouvement."
  },
  {
    title: "Stay with you",
    category: "abstrait",
    categoryLabel: "Abstrait",
    image: "img/my_art_g/rest.jpg",
    description: "Une recherche de calme et d'équilibre dans les nuances."
  },
  {
    title: "Live Well",
    category: "portrait",
    categoryLabel: "Portrait",
    image: "img/my_art_g/live_well.png",
    description: "Une étude de présence et d'expression."
  },
  {
    title: "Free",
    category: "nature",
    categoryLabel: "Nature & formes",
    image: "img/my_art_g/hair1.jpg",
    description: "Des formes organiques inspirées par la nature."
  },
  {
    title: "Lines of life",
    category: "abstrait",
    categoryLabel: "Abstrait",
    image: "img/my_art_g/waves2.jpg",
    description: "Des fragments réunis dans une composition nouvelle."
  },
  {
    title: "Last glance",
    category: "portrait",
    categoryLabel: "Portrait",
    image: "img/my_art_g/hair3.jpg",
    description: "Une exploration du regard et de l'identité."
  }
];

const artGrid = document.getElementById("artGrid");
const modal = document.getElementById("artModal");

function renderArtworks(filter = "tout") {
  artGrid.innerHTML = "";

  const visibleArtworks = artworks.filter(art =>
    filter === "tout" || art.category === filter
  );

  visibleArtworks.forEach(art => {
    const card = document.createElement("article");
    card.className = "art-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Voir l'œuvre ${art.title}`);

    const image = document.createElement("img");
    image.src = art.image;
    image.alt = art.title;
    image.loading = "lazy";
    image.onerror = () => {
      image.src = "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80";
    };

    const meta = document.createElement("div");
    meta.className = "art-meta";
    const title = document.createElement("h3");
    title.textContent = art.title;
    const category = document.createElement("span");
    category.textContent = art.categoryLabel;
    meta.append(title, category);
    //const frame = document.createElement("div");
    //frame.className = "artwork-frame";
    //frame.appendChild(image);
    //card.append(frame, meta);card.append(image, meta);
    card.append(image, meta);

    card.addEventListener("click", () => openArtwork(art));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openArtwork(art);
      }
    });
    artGrid.appendChild(card);
  });

  if (visibleArtworks.length === 0) {
    artGrid.textContent = "Aucune œuvre dans cette catégorie pour le moment.";
  }
}

function openArtwork(art) {
  document.getElementById("modalImage").src = art.image;
  document.getElementById("modalImage").alt = art.title;
  document.getElementById("modalCategory").textContent = art.categoryLabel;
  document.getElementById("modalTitle").textContent = art.title;
  document.getElementById("modalDescription").textContent = art.description;
  modal.showModal();
}

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.active")?.classList.remove("active");
    button.classList.add("active");
    renderArtworks(button.dataset.filter);
  });
});

document.getElementById("modalClose").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
renderArtworks();
