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
const modalIllustration = document.getElementById("modal-illustration");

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
  keresoNev.addEventListener("input", function () {
    page = 1; // Reset page number when search input changes
    receptekLista.innerHTML = ""; // Clear the current list
    filterRecipes();
  });
  // szuroKategoria.addEventListener("change", filterRecipes);
  // szuroAlapanyag.addEventListener("change", filterRecipes);

  const isFetchKategoria = await fetch("https://node-receptek.onrender.com/data/kategoriak")
    .then((response) => response.json())
    .then((data) => {
      const kategoriak_ = data.data;
      // Itt feltöltheted a kategória szűrőt a lekért adatokkal
      kategoriak_.forEach(function (elem, index) {
        kategoriak[index] = { 'value': elem.kod, 'label': elem.nev };

      });
      return true;
    })
    .catch((error) => { console.error("Hiba a kategóriák betöltésekor:", error); return false; });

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


  async function fetchAll() {
    // Fetch a https://onrender.com/receptek url-ről, majd a JSON feldolgozása
    let headers = {
      "Content-Type": "application/json",
    };
    let userToken = localStorage.getItem("token");
    if (userToken) {
      headers.Authorization = `Bearer ${userToken}`;
    }
    return await fetch("https://node-receptek.onrender.com/data/receptek", {
      method: "GET",
      headers: headers,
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
  function modalBannerIllustration(isFestive) {
    let fromToClass = isFestive ? 'from-[#14291d] to-[#2d5a3f]' : 'from-[#edf2eb] to-[#e0e8dd]';

    return `
                <article class="group bg-white rounded-2xl overflow-hidden border ${isFestive ? 'border-gold/60 ring-1 ring-gold/20' : 'border-gold/25'} shadow-md hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
                    <div class="relative h-48 bg-gradient-to-br ${fromToClass} flex items-center justify-center overflow-hidden">
                        <div class="w-full h-full transform transition-transform duration-300 group-hover:scale-105">
                            ${getRecipeIllustration(isFestive ? 'ünnepi' : 'hétköznapi')}
                        </div>
                        <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold shadow ${isFestive
        ? 'bg-berry text-cream border border-gold/60'
        : 'bg-white/95 text-forest border border-forest/20'
      }">
                            ${isFestive ? '🎄 Ünnepi' : '🌿 Hétköznapi'}
                        </span>
                        
                        <span class="absolute bottom-3 right-3 px-2.5 py-1 w-full items-right flex gap-2 justify-end flex-wrap">
                        
                            ${recipe.kategoriak.map((k) => `<span class="relative bottom-3 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-sm text-cream text-xs font-medium">#${k.nev}</span>`).join("")}
                        </span>
                    </div>

                    <div class="p-6 flex flex-col flex-1">
                        <div class="flex items-center gap-3 text-xs font-medium text-gray-500 mb-2">
                            
                        </div>

                        <h3 class="font-serif text-xl font-bold text-forest mb-2 group-hover:text-berry transition-colors">
                            ${recipe.nev}
                        </h3>
                        <span class="top-6 bottom-6 left-3 px-2.5 py-1 w-full items-left flex gap-2 justify-start flex-wrap">
                        ${recipe.alapanyagok.map((k) => `<span class="bottom-3 px-2.5 py-1 rounded-lg bg-berry/45 backdrop-blur-sm text-cream text-xs font-medium">${k.nev}</span>`).join("")}
                        </span>
                        <button data-id="${recipe._id}"
                            class="w-full py-2.5 px-4 rounded-xl bg-forest hover:bg-berry text-cream font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2 btn-view">
                            <span>Recept megtekintése</span>
                            <span class="transition-transform group-hover:translate-x-1">→</span>
                        </button>
                    </div>
                </article>
            `;
  }
  function openModal(recipeId) {
    const recipe = receptek.find((r) => r._id === recipeId);
    if (recipe) {
      modalTitle.textContent = recipe.nev;
      let categoryTags = recipe.kategoriak.map((k) => `<span class="bottom-3 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-sm text-cream text-xs font-medium">${k.nev}</span>`).join("");
      let ingredientTags = recipe.alapanyagok.map((a) => `<span class="bottom-3 px-2.5 py-1 rounded-lg bg-berry backdrop-blur-sm text-cream text-xs font-medium">${a.nev}</span>`).join("");
      if (window.location.href.indexOf('/index2026winter.html') !== -1) {
        modalTags.innerHTML = `<span class="top-6 bottom-6 left-3 px-2.5 py-1 w-full items-left flex gap-2 justify-start flex-wrap">
          ${categoryTags}
          ${ingredientTags}
        </span>`;
      } else {
        modalTags.innerHTML = `
          ${recipe.kategoriak.map((k) => `<span class="tag tag-category">${k.nev}</span>`).join("")}
          ${recipe.alapanyagok.map((a) => `<span class="tag">${a.nev}</span>`).join("")}

        `;
      }
      modalSource.innerHTML = recipe.forrasa
        ? `Forrás: ${recipe.link ? `<a href="${recipe.link}" target="_blank">${recipe.forrasa}</a>` : recipe.forras}`
        : "";
      modalDescription.textContent = recipe.recept || "Nincs megjegyzés.";
      if (modalIllustration) {
        modalIllustration.classList.remove(["bg-lightgreen"]);
        modalIllustration.classList.remove(["bg-forest"]);
        const isFestive = recipe.kategoriak.some((k) => k.kod === 'kará_1797512140584') ? 'ünnepi' : 'hétköznapi';
        modalIllustration.innerHTML = getRecipeIllustration(isFestive);

        if (isFestive === 'ünnepi') {
          modalIllustration.classList.add("bg-forest");
        } else {
          modalIllustration.classList.add("bg-lightgreen");
        }
      }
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
        const isFestive = recipe.kategoriak.some((k) => k.kod === 'kará_1797512140584');
        console.log(`Rendering recipe: ${recipe.nev}, isFestive: ${isFestive}`);
        let fromToClass = isFestive ? 'from-[#14291d] to-[#2d5a3f]' : 'from-[#edf2eb] to-[#e0e8dd]';

        card.innerHTML = `
                <article class="group bg-white rounded-2xl overflow-hidden border ${isFestive ? 'border-gold/60 ring-1 ring-gold/20' : 'border-gold/25'} shadow-md hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
                    <div class="relative h-48 bg-gradient-to-br ${fromToClass} flex items-center justify-center overflow-hidden">
                        <div class="w-full h-full transform transition-transform duration-300 group-hover:scale-105">
                            ${getRecipeIllustration(isFestive ? 'ünnepi' : 'hétköznapi')}
                        </div>
                        <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold shadow ${isFestive
            ? 'bg-berry text-cream border border-gold/60'
            : 'bg-white/95 text-forest border border-forest/20'
          }">
                            ${isFestive ? '🎄 Ünnepi' : '🌿 Hétköznapi'}
                        </span>
                        
                        <span class="absolute bottom-3 right-3 px-2.5 py-1 w-full items-right flex gap-2 justify-end flex-wrap">
                        
                            ${recipe.kategoriak.map((k) => `<span class="relative bottom-3 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-sm text-cream text-xs font-medium">#${k.nev}</span>`).join("")}
                        </span>
                    </div>

                    <div class="p-6 flex flex-col flex-1">
                        <div class="flex items-center gap-3 text-xs font-medium text-gray-500 mb-2">
                            
                        </div>

                        <h3 class="font-serif text-xl font-bold text-forest mb-2 group-hover:text-berry transition-colors">
                            ${recipe.nev}
                        </h3>
                        <span class="top-6 bottom-6 left-3 px-2.5 py-1 w-full items-left flex gap-2 justify-start flex-wrap">
                        ${recipe.alapanyagok.map((k) => `<span class="bottom-3 px-2.5 py-1 rounded-lg bg-berry/45 backdrop-blur-sm text-cream text-xs font-medium">${k.nev}</span>`).join("")}
                        </span>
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
    const everyDayDecor = `<div class="w-full h-full transform transition-transform duration-300 group-hover:scale-105">
                            
                    <svg viewBox="0 0 320 180" class="w-full h-full" aria-label="Egyszerű sült sütőtök saláta rajz">
                        <circle cx="160" cy="90" r="66" fill="#edf2eb"></circle>
                        <path d="M100 94 C100 140, 220 140, 220 94 Z" fill="#ffffff" stroke="#1e3d2b" stroke-width="2.5"></path>
                        <ellipse cx="160" cy="94" rx="60" ry="15" fill="#dfece0" stroke="#1e3d2b" stroke-width="2"></ellipse>
                        <rect x="132" y="84" width="16" height="14" rx="3" fill="#e07a2f" transform="rotate(-10 132 84)"></rect>
                        <rect x="158" y="80" width="16" height="14" rx="3" fill="#ea8c3f" transform="rotate(12 158 80)"></rect>
                        <rect x="174" y="88" width="14" height="12" rx="3" fill="#e07a2f" transform="rotate(-6 174 88)"></rect>
                        <circle cx="148" cy="98" r="3" fill="#1e3d2b"></circle>
                        <circle cx="168" cy="98" r="3" fill="#1e3d2b"></circle>
                    </svg>
                
                        </div>`;
    const festiveDecor = `
                <defs>
                    <radialGradient cx="50%" cy="48%" r="50%">
                        <stop offset="0%" stop-color="#f5ebd1" stop-opacity="0.45"/>
                        <stop offset="65%" stop-color="#c9a24b" stop-opacity="0.12"/>
                        <stop offset="100%" stop-color="#14291d" stop-opacity="0"/>
                    </radialGradient>
                </defs>
                
                <!-- Pine boughs left & right -->
                <path d="M22 148 Q45 128 72 136 M28 140 L48 122 M40 144 L62 128 M52 140 L74 134" stroke="#2d5a3f" stroke-width="3" stroke-linecap="round" fill="none"/>
                <path d="M298 148 Q275 128 248 136 M292 140 L272 122 M280 144 L258 128 M268 140 L246 134" stroke="#2d5a3f" stroke-width="3" stroke-linecap="round" fill="none"/>
                <!-- Holly berries -->
                <circle cx="48" cy="140" r="5" fill="#9b2c2c"/>
                <circle cx="58" cy="145" r="4.5" fill="#b83232"/>
                <circle cx="53" cy="133" r="4" fill="#c53030"/>
                <circle cx="272" cy="140" r="5" fill="#9b2c2c"/>
                <circle cx="262" cy="145" r="4.5" fill="#b83232"/>
                <circle cx="267" cy="133" r="4" fill="#c53030"/>
                <!-- Gold stars & sparkles -->
                <path d="M68 38 L71 45 L78 46 L72 51 L74 58 L68 54 L62 58 L64 51 L58 46 L65 45 Z" fill="#e2c170"/>
                <path d="M254 44 L256 49 L261 50 L257 53 L258 58 L254 55 L250 58 L251 53 L247 50 L252 49 Z" fill="#e2c170"/>
                <circle cx="105" cy="28" r="2.2" fill="#f5ebd1" opacity="0.85"/>
                <circle cx="218" cy="30" r="2.5" fill="#f5ebd1" opacity="0.85"/>
                <circle cx="278" cy="86" r="2" fill="#e2c170" opacity="0.9"/>
                <circle cx="42" cy="82" r="2" fill="#e2c170" opacity="0.9"/>
                <!-- Festive table ribbon -->
                <path d="M35 156 Q160 172 285 156" stroke="#c9a24b" stroke-width="2" stroke-dasharray="6 5" fill="none" opacity="0.7"/>
            `;
    if (content === 'ünnepi') {
      return `<svg viewBox="0 0 320 180" class="w-full h-full" aria-label="Mézeskalács fűszeres bejgli rajz">
                        ${festiveDecor}
                        <!-- Serving board -->
                        <ellipse cx="160" cy="130" rx="92" ry="22" fill="#faf6ef" stroke="#c9a24b" stroke-width="3"/>
                        <!-- Bejgli roll -->
                        <rect x="108" y="82" width="112" height="50" rx="22" fill="#c9883a" stroke="#7d4a15" stroke-width="2"/>
                        <!-- Sliced end showing swirl -->
                        <ellipse cx="118" cy="107" rx="18" ry="24" fill="#f3dfb8" stroke="#7d4a15" stroke-width="2"/>
                        <path d="M118 93 C128 93, 128 121, 118 121 C110 121, 110 99, 118 99 C122 99, 122 113, 118 113" stroke="#4a2b13" stroke-width="4.5" stroke-linecap="round" fill="none"/>
                        <!-- Sugar dusting & star anise -->
                        <circle cx="162" cy="92" r="2" fill="#ffffff" opacity="0.85"/>
                        <circle cx="176" cy="96" r="1.8" fill="#ffffff" opacity="0.85"/>
                        <circle cx="188" cy="90" r="2" fill="#ffffff" opacity="0.85"/>
                        <circle cx="148" cy="94" r="1.8" fill="#ffffff" opacity="0.85"/>
                        <!-- Cinnamon sticks -->
                        <rect x="184" y="130" width="38" height="6" rx="3" fill="#6b3416" transform="rotate(8 184 130)"/>
                    </svg>
                `;
    } return everyDayDecor;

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
   // Első oldal azonnali betöltése
  if (isFetchKategoria && window.location.href.indexOf('/index2026winter.html') !== -1 && !localStorage.getItem('token')) {
    kategoriaSelect.selectedValues.add('kará_1797512140584');
    kategoriaSelect.updateTags();
    kategoriak_ = ['kará_1797512140584'];
    page = 1;
    receptekLista.innerHTML = "";
    filterRecipes(); // Szűrés a kategória kiválasztása után
    
  } else {
    kategoriak_ = [];
    page = 1;
    receptekLista.innerHTML = "";
    filterRecipes(); // Betöltés azonnal
  }


  window.openModal = openModal;
}
export { loadKereso };

