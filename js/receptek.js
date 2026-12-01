const receptForm = document.getElementById("receptForm");
const ujKategoriaGomb = document.getElementById("uj_kategoria_gomb");
const ujAlapanyagGomb = document.getElementById("uj_alapanyag_gomb");
const alapanyagHozzadasa = document.getElementById("alapanyag_hozzadasa");
const kategoriaHozzadasa = document.getElementById("kategoria_hozzadasa");
const alapanyagKereso = document.getElementById("alapanyag_kereso");
const alapanyagSelect = document.getElementById("alapanyagok_select");
const kategoriaKereso = document.getElementById("kategoria_kereso");
const kategoriaSelect = document.getElementById("kategoriak_select");
const alapanyagTbody = document.querySelector("#alapanyagok tbody");
const kategoriaTbody = document.querySelector("#kategoriak tbody");
const url = "https://node-receptek.onrender.com/data/receptek";
const alapanyagokUrl = "https://node-receptek.onrender.com/data/alapanyagok";
const kategoriakUrl = "https://node-receptek.onrender.com/data/kategoriak";
const receptMenteseGomb = document.getElementById("recept_mentese");
const menuForm = document.getElementById("menuForm");

async function loadReceptek() {
  console.log("loadReceptek() called");

  if (alapanyagSelect) {
    fetch(alapanyagokUrl)
      .then((response) => response.json())
      .then((data) => {
        const alapanyagok = data.data;
        if (Array.isArray(alapanyagok)) {
          alapanyagok.forEach((alapanyag) => {
            const option = document.createElement("option");
            option.value = alapanyag.kod;
            option.textContent = alapanyag.nev;
            alapanyagSelect.appendChild(option);
          });
        }
      })
      .catch((error) => {
        console.error("Hiba az alapanyagok lekérésekor:", error);
      });
  }
  if (kategoriaSelect) {
    fetch(kategoriakUrl)
      .then((response) => response.json())
      .then((data) => {
        const kategoriak = data.data;
        if (Array.isArray(kategoriak)) {
          kategoriak.forEach((kategoria) => {
            const option = document.createElement("option");
            option.value = kategoria.kod;
            option.textContent = kategoria.nev;
            kategoriaSelect.appendChild(option);
          });
        }
      })
      .catch((error) => {
        console.error("Hiba az kategoriák lekérésekor:", error);
      });
  }
  if (
    ujAlapanyagGomb &&
    alapanyagKereso &&
    alapanyagSelect &&
    ujKategoriaGomb &&
    kategoriaKereso &&
    kategoriaSelect
  ) {
    ujKategoriaGomb.addEventListener("click", () => {
      const ujKategoriaNev = kategoriaKereso.value.trim();
      if (!ujKategoriaNev) {
        return;
      }

      const ujOption = document.createElement("option");
      ujOption.value = ujKategoriaNev
        .toLowerCase()
        .trim()
        .slice(0, 4)
        .trim()
        .replace(/\s+/g, "_");
      ujOption.textContent = ujKategoriaNev;
      ujOption.selected = true;
      kategoriaSelect.appendChild(ujOption);

      Array.from(kategoriaSelect.options).forEach((opcio) => {
        opcio.style.display = "block";
      });
    });
    /***alapanyag hozzáadása begin */
    ujAlapanyagGomb.addEventListener("click", () => {
      const ujAlapanyagNev = alapanyagKereso.value.trim();
      if (!ujAlapanyagNev) {
        return;
      }

      const ujOption = document.createElement("option");
      ujOption.value = ujAlapanyagNev
        .toLowerCase()
        .trim()
        .slice(0, 4)
        .trim()
        .replace(/\s+/g, "_");
      ujOption.textContent = ujAlapanyagNev;
      ujOption.selected = true;
      alapanyagSelect.appendChild(ujOption);

      Array.from(alapanyagSelect.options).forEach((opcio) => {
        opcio.style.display = "block";
      });
    });
    /***alapanyag hozzáadása end*/
    if (kategoriaHozzadasa && kategoriaSelect && kategoriaTbody) {
      kategoriaHozzadasa.addEventListener("click", () => {
        const selectedOption = kategoriaSelect.selectedOptions[0];
        if (!selectedOption || !selectedOption.value) {
          return;
        }

        const existingRow = Array.from(
          kategoriaTbody.querySelectorAll("tr"),
        ).find((row) => row.dataset.kod === selectedOption.value);

        if (existingRow) {
          return;
        }

        const tr = document.createElement("tr");
        const kod = selectedOption.value.replace(/\s+/g, "_");
        tr.dataset.kod = selectedOption.value;
        tr.dataset.nev = selectedOption.textContent.trim();

        const nevCell = document.createElement("td");
        nevCell.textContent = selectedOption.textContent.trim();

        tr.appendChild(nevCell);
        const delButton = document.createElement("td");
        const delButton_ = document.createElement("button");
        delButton_.type = 'button';
        delButton_.className = 'btn-delete-icon';
        delButton_.id = 'kategoria_' + kod;
        delButton_.textContent = 'X';
        delButton.appendChild(delButton_);
        tr.appendChild(delButton);
        kategoriaTbody.appendChild(tr);
        let btnDel = kategoriaTbody.querySelector("#kategoriak #kategoria_" + kod);

        btnDel.addEventListener('click', () => {
          console.log('ok');
          btnDel.parentElement.parentElement.remove();

        });
      });
      ujKategoriaGomb.addEventListener("click", () => {
        const ujKategoriaNev = kategoriaKereso.value.trim();
        if (!ujKategoriaNev) {
          return;
        }

        Array.from(kategoriaSelect.options).forEach((opcio) => {
          opcio.style.display = "block";
        });
      });

      if (alapanyagHozzadasa && alapanyagSelect && alapanyagTbody) {
        alapanyagHozzadasa.addEventListener("click", () => {
          const selectedOption = alapanyagSelect.selectedOptions[0];
          if (!selectedOption || !selectedOption.value) {
            return;
          }

          const existingRow = Array.from(
            alapanyagTbody.querySelectorAll("tr"),
          ).find((row) => row.dataset.kod === selectedOption.value);

          if (existingRow) {
            return;
          }

          const tr = document.createElement("tr");
          const kod = selectedOption.value.replace(/\s+/g, "_");
          tr.dataset.kod = selectedOption.value;
          tr.dataset.nev = selectedOption.textContent.trim();

          const nevCell = document.createElement("td");
          nevCell.textContent = selectedOption.textContent.trim();
          const delButton = document.createElement("td");
          const delButton_ = document.createElement("button");
          delButton_.type = 'button';
          delButton_.className = 'btn-delete-icon';
          delButton_.id = 'alapanyag_' + kod;
          delButton_.textContent = 'X';
          delButton.appendChild(delButton_);
          tr.appendChild(nevCell);
          tr.appendChild(delButton);
          alapanyagTbody.appendChild(tr);
          let btnDel = alapanyagTbody.querySelector("#alapanyagok #alapanyag_" + kod); console.log(btnDel);

          btnDel.addEventListener('click', () => {
            console.log('ok');
            btnDel.parentElement.parentElement.remove();

          });
        });
      }
    }

    function isKategoriakOk() {
      const rows = document.getElementById('kategoriak').getElementsByTagName('tbody')[0].getElementsByTagName('tr');
      if (rows.length == 0)
        return false;
      return true;
    }

    function isAlapanyagokOk() {
      const rows = document.getElementById('alapanyagok').getElementsByTagName('tbody')[0].getElementsByTagName('tr');
      if (rows.length == 0)
        return false;
      return true;
    }

    if (receptForm) {
      receptMenteseGomb.addEventListener("click", async (e) => {
        if (!isKategoriakOk() || !isAlapanyagokOk()) {
          if (!isKategoriakOk()) {
            document.getElementById('kategoriak').classList.add('error');
            errorModal('Kategóriát nem adtál meg!');
          }
          if (!isAlapanyagokOk()) {
            document.getElementById('alapanyagok').classList.add('error');
            errorModal('Alapanyagot nem adtál meg!');
          }
          return;
        }

        e.preventDefault();
        let kategoriak_ = {};
        kategoriak_ = Array.from(
          kategoriaTbody?.querySelectorAll("tr") || [],
        ).map((row) => ({
          kod: row.dataset.kod || "",
          nev:
            row.dataset.nev ||
            row.querySelector("td")?.textContent?.trim() ||
            "",
        }));
        const adat = {
          nev: document.getElementById("nev")?.value || "",
          kategoriak: kategoriak_,

          alapanyagok: Array.from(
            alapanyagTbody?.querySelectorAll("tr") || [],
          ).map((row) => ({
            kod: row.dataset.kod || "",
            nev:
              row.dataset.nev ||
              row.querySelector("td")?.textContent?.trim() ||
              "",
          })),
          recept: document.getElementById("recept")?.value || "",
          forrasa: document.getElementById("recept_forrasa")?.value || "",
          link: document.getElementById("recept_link")?.value || "",
        };
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(adat),
          });

          const eredmeny = await response.json();
          console.log("Szerver válasza:", eredmeny);
          saveModal(eredmeny, adat.nev);
        } catch (error) {
          console.error("Hiba a küldés során:", error);
          alert("Hiba történt a mentés során. Kérlek próbáld újra!");
        }
      });
    }

    if (alapanyagKereso && alapanyagSelect) {
      alapanyagKereso.addEventListener("input", () => {
        const szuro = alapanyagKereso.value.toLowerCase();
        const opciok = alapanyagSelect.options;

        for (let i = 0; i < opciok.length; i++) {
          const opcio = opciok[i];
          opcio.style.display = opcio.text.toLowerCase().includes(szuro)
            ? "block"
            : "none";
        }
      });
    }
  }
  const modal = document.getElementById("receptModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalTags = document.getElementById("modalTags");
  const modalSource = document.getElementById("modalSource");
  const modalDescription = document.getElementById("modalDescription");
  const modalClose = document.getElementById("modalClose");
  function saveModal(result, nev) {
    modalTitle.textContent = nev;
    modalDescription.textContent = result.success ? "Sikeresen mentve!" : "A mentés sikertelen!";
    modal.classList.add("active");
  }
  function errorModal(errorStr) {
    modalTitle.textContent = 'Hiányos recept megadása';
    modalDescription.textContent = errorStr;
    modal.classList.add("active");


  }
  modalClose.addEventListener("click", () => {
    modal.classList.remove("active");
    if (modalDescription.textContent == "Sikeresen mentve!") {
      window.location.reload();
    }
  });
}
export { loadReceptek };
