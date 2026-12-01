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
const url = "https://node-receptek.onrender.com/data/receptek/update";
const alapanyagokUrl = "https://node-receptek.onrender.com/data/alapanyagok";
const kategoriakUrl = "https://node-receptek.onrender.com/data/kategoriak";
const receptMenteseGomb = document.getElementById("recept_mentese");
const params = new URLSearchParams(window.location.search);
const Id = params.get("id");
function deleteRecept() {
  const token = localStorage.getItem('token');
  fetch(`https://node-receptek.onrender.com/data/receptek/delete/${Id}`, {
    method: "DELETE",
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        alert("A recept sikeresen törölve!");
        window.location.href = "/";
      } else {
        alert("Hiba történt a recept törlése során.");
      }
    })
    .catch((error) => {
      console.error("Hiba a recept törlése során:", error);
      alert("Hiba történt a recept törlése során.");
    });
}
async function szerkesztes() {
  const params = new URLSearchParams(window.location.search);
  const Id = params.get("id");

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
        id: Id,
        nev: document.getElementById("nev")?.value || "",
        kategoriak: kategoriak_,

        alapanyagok: Array.from(
          alapanyagTbody?.querySelectorAll("tr") || [],
        ).map((row) => ({
          id: Id,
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
  modalClose.addEventListener("click", () => {
    modal.classList.remove("active");
    if (modalDescription.textContent !== "Sikeresen mentve!") {
      window.location.reload();
    } else {
      window.location.href = "/";
    }
  });
  try {
    const userToken = localStorage.getItem("token");
    console.log("User token:", userToken);

    let header = {
      "Content-Type": "application/json",
    };
    if (userToken) {
      header["Authorization"] = `Bearer ${userToken}`;
    }

    const eredmeny = await fetch("https://node-receptek.onrender.com/data/receptek/" + Id, {
      method: "GET",
      headers: header,
    }).then((response) => response.json());
    if (eredmeny.success == true) {
      let mainNav = document.querySelector(".main-nav");

      if (mainNav == undefined || mainNav == null)
        return { ready: true };

      if (eredmeny.user != null) {
        let ret1 = async function () {
          let newBtn = document.createElement('a');
          newBtn.href = "./feltoltes.html";
          newBtn.id = "btn-new-recipe";
          newBtn.className = "btn-new-recipe";
          newBtn.textContent = '+ Új Recept';
          return await mainNav.appendChild(newBtn) ? true : false;
        };
        let ret2 = async function () {
          let newBtn = document.createElement('a');
          newBtn.href = "/";
          newBtn.id = "bongeszes";
          newBtn.className = "nav-link active";
          newBtn.textContent = 'Receptek böngészése';
          return await mainNav.appendChild(newBtn) ? true : false;
        };

        if (await ret2.call()) {
          let newBtn = document.createElement('button');
          newBtn.onclick = () => {
            localStorage.removeItem('token');
            window.location.reload();
          };
          newBtn.id = "btn-logout";
          newBtn.className = "btn-logout";
          newBtn.textContent = 'Kilépés';
          mainNav.appendChild(newBtn);
        }
      }
      console.log(eredmeny);
      if (eredmeny.data[0]) {
        const recept = eredmeny.data[0];
        document.getElementById('nev').value = recept.nev ?? "";
        document.getElementById('recept_forrasa').value = recept.forrasa ?? "";
        document.getElementById('recept_link').value = recept.link ?? "";
        document.getElementById('recept').value = recept.recept ?? "";
        if (Array.isArray(recept.alapanyagok)) {
          let tbody = alapanyagTbody;
          let tomb = recept.alapanyagok;
          tomb.forEach(val => {
            const tr = document.createElement("tr");
            tr.dataset.kod = val.kod;
            tr.dataset.nev = val.nev;

            const nevCell = document.createElement("td");
            nevCell.textContent = val.nev;
            const delButton = document.createElement("td");
            const delButton_ = document.createElement("button");
            delButton_.type = 'button';
            delButton_.className = 'btn-delete-icon';
            delButton_.id = 'alapanyag_' + val.kod;
            delButton_.textContent = 'X';

            delButton.appendChild(delButton_);

            tr.appendChild(nevCell);
            tr.appendChild(delButton);
            tbody.appendChild(tr);
            let btnDel = tbody.querySelector("#alapanyagok #alapanyag_" + val.kod); console.log(btnDel);

            btnDel.addEventListener('click', () => {
              console.log('ok');
              btnDel.parentElement.parentElement.remove();

            });
          });

        }
        if (Array.isArray(recept.kategoriak)) {
          let tbody = kategoriaTbody;
          let tomb = recept.kategoriak;
          tomb.forEach(val => {
            const tr = document.createElement("tr");
            tr.dataset.kod = val.kod;
            tr.dataset.nev = val.nev;

            const nevCell = document.createElement("td");
            nevCell.textContent = val.nev;
            const delButton = document.createElement("td");
            const delButton_ = document.createElement("button");
            delButton_.type = 'button';
            delButton_.id = 'kategoria_' + val.kod;
            delButton_.className = 'btn-delete-icon';
            delButton_.textContent = 'X';

            delButton.appendChild(delButton_);

            tr.appendChild(nevCell);
            tr.appendChild(delButton);
            tbody.appendChild(tr);
            let btnDel = tbody.querySelector("#kategoriak #kategoria_" + val.kod); console.log(btnDel);

            btnDel.addEventListener('click', () => {
              console.log('ok');
              btnDel.parentElement.parentElement.remove();

            });

          });

        }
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
            tr.dataset.kod = selectedOption.value;
            tr.dataset.nev = selectedOption.textContent.trim();

            const nevCell = document.createElement("td");
            nevCell.textContent = selectedOption.textContent.trim();

            const delButton = document.createElement("td");
            const delButton_ = document.createElement("button");
            delButton_.type = 'button';
            delButton_.className = 'btn-delete-icon';
            delButton_.textContent = 'X';

            delButton.appendChild(delButton_);

            tr.appendChild(nevCell);
            tr.appendChild(delButton);

            kategoriaTbody.appendChild(tr);
            let btnDel = tbody.querySelector("#alapanyagok #alapanyag_" + val.kod); console.log(btnDel);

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
              tr.dataset.kod = selectedOption.value;
              tr.dataset.nev = selectedOption.textContent.trim();

              const nevCell = document.createElement("td");
              nevCell.textContent = selectedOption.textContent.trim();
              const delButton = document.createElement("td");
              const delButton_ = document.createElement("button");
              delButton_.type = 'button';
              delButton_.className = 'btn-delete-icon';

              delButton_.textContent = 'X';

              delButton.appendChild(delButton_);

              tr.appendChild(nevCell);
              tr.appendChild(delButton);
              alapanyagTbody.appendChild(tr);
              let btnDel = tbody.querySelector("#alapanyagok #alapanyag_" + val.kod); console.log(btnDel);

              btnDel.addEventListener('click', () => {
                console.log('ok');
                btnDel.parentElement.parentElement.remove();

              });
            });
          }
        }

      }
      return { ready: true };
    } else {
      return { ready: false };
    }

  } catch (error) {
    console.log(error);
    return { ready: false };
  }

}
export { szerkesztes, deleteRecept };

