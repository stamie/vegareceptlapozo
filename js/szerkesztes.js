async function szerkesztes() {

  try {
    const userToken = localStorage.getItem("token");
    console.log("User token:", userToken);

    let header = {
      "Content-Type": "application/json",
    };
    if (userToken) {
      header["Authorization"] = `Bearer ${userToken}`;
    }
    const eredmeny = await fetch("https://node-receptek.onrender.com", {
      method: "GET",
      headers: header,
    }).then((response) => response.json());
    if (eredmeny.message == "Hello, World!") {
      let mainNav = document.querySelector(".main-nav");

      if (mainNav == undefined || mainNav == null)
        return { ready: true };

      if (eredmeny.user != null) {
        if (!document.querySelector(".btn-new-recipe")) {
          let newBtn = document.createElement('a');
          newBtn.href = "./feltoltes.html";
          newBtn.id = "btn-new-recipe";
          newBtn.className = "btn-new-recipe";
          newBtn.textContent = '+ Új Recept';
          await mainNav.appendChild(newBtn);
        }
        if (!document.querySelector("#bongeszes")) {
          let newBtn = document.createElement('a');
          newBtn.href = "/";
          newBtn.id = "bongeszes";
          newBtn.className = "nav-link active";
          newBtn.textContent = 'Receptek böngészése';
          await mainNav.appendChild(newBtn);
        }

        if (!document.querySelector("#btn-logout")) {
          let newBtn = document.createElement('button');
          newBtn.onclick = () => {
            localStorage.removeItem('token');
            window.location.reload();
          };
          newBtn.id = "btn-logout";
          newBtn.className = "btn-logout";
          newBtn.textContent = 'Kilépés';
          await mainNav.appendChild(newBtn);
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
export { szerkesztes };

