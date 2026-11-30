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
const alapanyagokUrl = "https://node-receptek.onrender.com/data/alapanyagok";
const kategoriakUrl = "https://node-receptek.onrender.com/data/kategoriak";
async function szerkesztes() {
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
  try {
    const userToken = localStorage.getItem("token");
    console.log("User token:", userToken);

    let header = {
      "Content-Type": "application/json",
    };
    if (userToken) {
      header["Authorization"] = `Bearer ${userToken}`;
    }
    const params = new URLSearchParams(window.location.search);
    const Id = params.get("id");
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
      return { ready: true };
    } else {
      return { ready: false };
    }

  } catch (error) {
    console.log(error);
    return { ready: false };
  }
}
export { szerkesztes };

