const keresoNev = document.getElementById("kereso_nev");
let receptekLista = document.getElementById("receptek_lista");

// Modal elemek
const modal = document.getElementById("receptModal");
const modalTitle = document.getElementById("modalTitle");
const modalTags = document.getElementById("modalTags");
const modalSource = document.getElementById("modalSource");
const modalDescription = document.getElementById("modalDescription");
const modalClose = document.getElementById("modalClose");
const sentinelEl = document.getElementById('sentinel');
const statusEl = document.getElementById('status');

let page = 1;
const pageSize = 10;
let maxItems = 0; // Szimulált végpont (pl. API hasMore / totalPages helyett)
let isLoading = false;
let hasMore = true;

let receptek = [];
let kategoriak = [];
let alapanyagok = [];
let kategoriak_ = [];
let alapanyagok_ = [];

class CustomMultiSelect {
  constructor(elementId, options, onChangeCallback = null) {
    this.container = document.getElementById(elementId);
    this.trigger = this.container.querySelector('.multiselect-trigger');
    this.tagsContainer = this.container.querySelector('.selected-tags');
    this.searchInput = this.container.querySelector('.multiselect-search');
    this.optionsList = this.container.querySelector('.multiselect-options');
    this.placeholder = this.container.dataset.placeholder || 'Válassz...';

    this.options = options; // [{ value: '1', label: 'Levesek' }, ...]
    this.selectedValues = new Set();
    this.onChange = onChangeCallback;

    this.init();
  }

  init() {
    this.renderOptions(this.options);

    // Lenyitás / bezárás
    this.trigger.addEventListener('click', (e) => {
      if (e.target.classList.contains('tag-remove')) return;
      this.toggleDropdown();
    });

    // Keresés
    this.searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const filtered = this.options.filter(opt =>
        opt.label.toLowerCase().includes(term)
      );
      this.renderOptions(filtered);
    });

    // Kívülre kattintásnál bezárás
    document.addEventListener('click', (e) => {
      if (!this.container.contains(e.target)) {
        this.container.classList.remove('open');
      }
    });
  }

  toggleDropdown() {
    // Másik nyitott multiselect bezárása
    document.querySelectorAll('.custom-multiselect.open').forEach(el => {
      if (el !== this.container) el.classList.remove('open');
    });

    this.container.classList.toggle('open');
    if (this.container.classList.contains('open')) {
      this.searchInput.focus();
    }
  }

  renderOptions(items) {
    this.optionsList.innerHTML = '';

    if (items.length === 0) {
      this.optionsList.innerHTML = '<li style="color:#9ca3af; cursor:default;">Nincs találat</li>';
      return;
    }

    items.forEach(opt => {
      const li = document.createElement('li');
      const isSelected = this.selectedValues.has(opt.value);
      if (isSelected) li.classList.add('selected');

      li.innerHTML = `
        <span class="checkbox-box"></span>
        <span>${opt.label}</span>
      `;

      li.addEventListener('click', () => this.toggleSelection(opt.value));
      this.optionsList.appendChild(li);
    });
  }

  toggleSelection(value) {
    if (this.selectedValues.has(value)) {
      this.selectedValues.delete(value);
    } else {
      this.selectedValues.add(value);
    }

    this.updateTags();
    this.renderOptions(
      this.options.filter(opt =>
        opt.label.toLowerCase().includes(this.searchInput.value.toLowerCase())
      )
    );

    if (this.onChange) {
      this.onChange(this.getValues());
    }
  }

  updateTags() {
    this.tagsContainer.innerHTML = '';

    if (this.selectedValues.size === 0) {
      this.tagsContainer.innerHTML = `<span class="placeholder">${this.placeholder}</span>`;
      return;
    }

    this.selectedValues.forEach(val => {
      const optionObj = this.options.find(o => o.value === val);
      if (!optionObj) return;

      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.innerHTML = `
        ${optionObj.label}
        <span class="tag-remove" data-value="${val}">&times;</span>
      `;

      tag.querySelector('.tag-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleSelection(val);
      });

      this.tagsContainer.appendChild(tag);
    });
  }

  // Kiválasztott értékek lekérdezése tömbként
  getValues() {
    return Array.from(this.selectedValues);
  }
}

async function loadKereso() {
  console.log("loadKereso() called");
  modalClose.addEventListener("click", () => { modal.classList.remove("active"); modal.classList.add("hidden"); });

  // Eseményfigyelők a szűréshez
  keresoNev.addEventListener("input", filterRecipes);
  // szuroKategoria.addEventListener("change", filterRecipes);
  // szuroAlapanyag.addEventListener("change", filterRecipes);

  fetch("https://node-receptek.onrender.com/data/kategoriak")
    .then((response) => response.json())
    .then((data) => {
      const kategoriak_ = data.data;
      // Itt feltöltheted a kategória szűrőt a lekért adatokkal
      kategoriak_.forEach(function (elem, index) {
        kategoriak[index] = { 'value': elem.kod, 'label': elem.nev };

      });
    })
    .catch((error) => console.error("Hiba a kategóriák betöltésekor:", error));

  fetch("https://node-receptek.onrender.com/data/alapanyagok")
    .then((response) => response.json())
    .then((data) => {
      const alapanyagok_ = data.data;
      // Itt feltöltheted az alapanyag szűrőt a lekért adatokkal
      alapanyagok_.forEach(function (elem, index) {
        alapanyagok[index] = { 'value': elem.kod, 'label': elem.nev };
      });
    })
    .catch((error) =>
      console.error("Hiba az alapanyagok betöltésekor:", error),
    );
  // Példányosítás
  const kategoriaSelect = new CustomMultiSelect('ms_kategoria', kategoriak, (selected) => {
    console.log('Kiválasztott kategóriák:', selected);
    // Itt hívhatod meg a szűrő függvényedet!
    kategoriak_ = selected;
    receptekLista.innerHTML = "";

    page = 1;
    fetchPage(page, pageSize);
    console.log(kategoriak_);
  });

  const alapanyagSelect = new CustomMultiSelect('ms_alapanyag', alapanyagok, (selected) => {
    console.log('Kiválasztott alapanyagok:', selected);
    // Itt hívhatod meg a szűrő függvényedet!
    alapanyagok_ = selected;
    receptekLista.innerHTML = "";
    page = 1;
    fetchPage(page, pageSize);
    console.log(alapanyagok_)
  });

  //}
  let userToken = localStorage.getItem("token");
  let header = {
    "Content-Type": "application/json",
  };
  if (userToken) {
    header["Authorization"] = `Bearer ${userToken}`;
  }
  async function fetchAll() {
    // Fetch a https://onrender.com/receptek url-ről, majd a JSON feldolgozása
    return await fetch("https://node-receptek.onrender.com/data/receptek", {
      method: "GET",
      headers: header,
    })
      .then((response) => response.json())
      .then((data) => {
        receptek = data.data;

        maxItems = receptek.length; // Frissítjük a maxItems értékét a lekért receptek számával
        //hasMore = end < maxItems; // Visszaadjuk a recepteket és a hasMore értékét
      })
      .catch((error) => console.error("Hiba a receptek betöltésekor:", error));
  }

  async function fetchPage(page, pageSize) {
    await fetchAll(); // Betöltjük az összes receptet, ha még nem történt meg
    filterRecipes(); // Alkalmazzuk a szűrést az összes receptre
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    // Ellenőrizzük, hogy van-e még betölthető adat
    if (start >= maxItems) {
      return { items: [], hasMore: false };
    } else {
      const items = receptek.slice(start, end);
      return { items, hasMore: end < maxItems };
    }
  }
  function openModal(recipeId) {
    const recipe = receptek.find((r) => r._id === recipeId);
    if (recipe) {
      modalTitle.textContent = recipe.nev;
      modalTags.innerHTML = `
        ${recipe.kategoriak.map((k) => `<span class="tag tag-category">${k.nev}</span>`).join("")}
        ${recipe.alapanyagok.map((a) => `<span class="tag">${a.nev}</span>`).join("")}
      `;
      modalSource.innerHTML = recipe.forrasa
        ? `Forrás: ${recipe.link ? `<a href="${recipe.link}" target="_blank">${recipe.forrasa}</a>` : recipe.forras}`
        : "";
      modalDescription.textContent = recipe.recept || "Nincs megjegyzés.";
      modal.classList.add("active");
      modal.classList.remove("hidden");
    }
  };

  function filterRecipes() {
    const nevVal = keresoNev.value.toLowerCase();
    const katVal = kategoriak_;
    const alapVal = alapanyagok_;
    // Itt szűrheted a lekért tömbödet
    // Render függvény meghívása a megszűrt adatokra...
    let matchesKategoriak = 0;
    let matchesAlapanyagok = 0;
    const filteredRecipes = receptek.filter((recipe) => {
      const matchesNev = recipe.nev.toLowerCase().includes(nevVal);

      if (kategoriak_.length > 0) {
        katVal.forEach(function (elem) {
          recipe.kategoriak.some((a) => {
            console.log(a);
            if (a.kod === elem) {
              matchesKategoriak++;
            }
          });
        });
      };
      if (alapanyagok_.length > 0) {
        alapVal.forEach(function (elem) {
          recipe.alapanyagok.some((a) => {
            console.log(a);
            if (a.kod === elem) {
              matchesAlapanyagok++;
            }
          });
        });
      };
      const matchesKategoria = (matchesKategoriak === kategoriak_.length);
      const matchesAlapanyag = (matchesAlapanyagok === alapanyagok_.length);
      matchesKategoriak = 0;
      matchesAlapanyagok = 0;
      const ret = matchesNev && matchesKategoria && matchesAlapanyag;
      maxItems = ret.length; // Frissítjük a maxItems értékét a szűrt receptek számával
      //hasMore = end < maxItems; // Visszaadjuk a recepteket és a hasMore értékét
      return ret;
    });

    renderRecipes(filteredRecipes);
  }

  // Kártya megjelenítő függvény (példa)
  function renderRecipes(recipes) {
    const userToken = localStorage.getItem("token");
    recipes.forEach((recipe) => {
      const card = document.createElement("div");

      card.className = "recipe-card";
      if (userToken)
        card.innerHTML = `
        <div class="recipe-body">
          <h3 class="recipe-title">${recipe.nev}</h3>
          <div class="tags">
            ${recipe.kategoriak.map((k) => `<span class="tag tag-category">${k.nev}</span>`).join("")}
            ${recipe.alapanyagok.map((a) => `<span class="tag">${a.nev}</span>`).join("")}
          </div>
          ${recipe.forras ? `<div class="recipe-source">Forrás: ${recipe.link ? `<a href="${recipe.link}" target="_blank">${recipe.forras}</a>` : recipe.forras}</div>` : ""}
          <button class="btn-view" data-id="${recipe._id}">Recept megtekintése</button>
          <button type="button" class="btn-edit" data-id="${recipe._id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
            </svg>
            Szerkesztés
          </button>
        </div>
      `;
      else if (!userToken && window.location.href.indexOf('/index2026winter.html') == -1)
        card.innerHTML = `
        <div class="recipe-body">
          <h3 class="recipe-title">${recipe.nev}</h3>
          <div class="tags">
            ${recipe.kategoriak.map((k) => `<span class="tag tag-category">${k.nev}</span>`).join("")}
            ${recipe.alapanyagok.map((a) => `<span class="tag">${a.nev}</span>`).join("")}
          </div>
          ${recipe.forras ? `<div class="recipe-source">Forrás: ${recipe.link ? `<a href="${recipe.link}" target="_blank">${recipe.forras}</a>` : recipe.forras}</div>` : ""}
          <button class="btn-view" data-id="${recipe._id}">Recept megtekintése</button>
        </div>
      `;
      else {
        const isFestive = recipe.kategoriak.some((k) => k.nev === 'ünnepi');
        console.log(`Rendering recipe: ${recipe.nev}, isFestive: ${isFestive}`);

        card.innerHTML = `
                <article class="group bg-white rounded-2xl overflow-hidden border ${isFestive ? 'border-gold/60 ring-1 ring-gold/20' : 'border-gold/25'} shadow-md hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
                    <div class="relative h-48 bg-gradient-to-br from-[#14291d] to-[#2d5a3f] flex items-center justify-center overflow-hidden">
                        <div class="w-full h-full transform transition-transform duration-300 group-hover:scale-105">
                            ${getRecipeIllustration('ünnepi')}
                        </div>
                        <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold shadow ${isFestive
            ? 'bg-berry text-cream border border-gold/60'
            : 'bg-white/95 text-forest border border-forest/20'
          }">
                            ${isFestive ? '🎄 Ünnepi' : '🌿 Hétköznapi'}
                        </span>
                        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold shadow bg-gold-bright text-forest">
                            
                        </span>
                        <span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-sm text-cream text-xs font-medium">
                            ${recipe.kategoriak.map((k) => `<span class="tag tag-category">${k.nev}</span>`).join("")}
                        </span>
                    </div>

                    <div class="p-6 flex flex-col flex-1">
                        <div class="flex items-center gap-3 text-xs font-medium text-gray-500 mb-2">
                            
                        </div>

                        <h3 class="font-serif text-xl font-bold text-forest mb-2 group-hover:text-berry transition-colors">
                            ${recipe.nev}
                        </h3>

                        ${recipe.alapanyagok.map((a) => `<span class="tag">${a.nev}</span>`).join("")}
                        <button data-id="${recipe._id}"
                            class="w-full py-2.5 px-4 rounded-xl bg-forest hover:bg-berry text-cream font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2 btn-view">
                            <span>Recept megtekintése</span>
                            <span class="transition-transform group-hover:translate-x-1">→</span>
                        </button>
                    </div>
                </article>
            `;
      }
      const btnView = card.querySelector(".btn-view");
      btnView.addEventListener("click", () => {
        openModal(recipe._id);
      });
      if (userToken) {
        const btnEdit = card.querySelector(".btn-edit");
        btnEdit.addEventListener("click", () => {
          window.location.href = "/szerkesztes.html?id=" + recipe._id;
        });
      }
      el

      receptekLista.appendChild(card);
    });
  }
  async function loadMore() {
    if (isLoading || !hasMore) return;
    isLoading = true;
    statusEl.textContent = 'Betöltés...';

    try {
      const data = await fetchPage(page, pageSize);
      renderRecipes(data.items);
      hasMore = data.hasMore;
      page += 1;

      if (!hasMore) {
        statusEl.textContent = 'Nincs több elem.';
        observer.disconnect();
      } else {
        statusEl.textContent = '';
      }
    } catch (err) {
      console.error(err);
      statusEl.textContent = 'Hiba történt a betöltés során.';
    } finally {
      isLoading = false;
    }
  }
  function getRecipeIllustration(content) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-full h-full text-gold"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><path d="M11 6h2v6h-2zm0 8h2v2h-2z"/></svg>`;

  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadMore();
      }
    },
    {
      root: null,
      rootMargin: '200px', // 200px-szel az alja előtt már előtölt
      threshold: 0
    }
  );

  observer.observe(sentinelEl);
  loadMore(); // Első oldal azonnali betöltése
  

  window.openModal = openModal;
}
export { loadKereso };

