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
    const params = new URLSearchParams(window.location.search);
    const Id = params.get("id");
    const eredmeny = await fetch("https://node-receptek.onrender.com/data/receptek/"+Id, {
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

