async function pendingNode() {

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

      let newBtn = document.getElementById("btn-new-recipe");
      if (newBtn != undefined && newBtn != null)
        return { ready: true };

      if (eredmeny.user != null) {
        if (window.location.href.indexOf('/feltoltes.html') == -1) {
          newBtn = document.createElement('a');
          newBtn.href = "./feltoltes.html";
          newBtn.id = "btn-new-recipe";
          newBtn.className = "btn-new-recipe";
          newBtn.textContent = '+ Új Recept';
          mainNav.appendChild(newBtn);
        } else {
          newBtn = document.createElement('a');
          newBtn.href = "/";
          newBtn.id = "nav-link active";
          newBtn.className = "nav-link active";
          newBtn.textContent = 'Receptek böngészése';
          mainNav.appendChild(newBtn);

        }
        if (window.location.href.indexOf('/szerkesztes.html') == -1) {
          newBtn = document.createElement('button');
          newBtn.onclick = () => {
            localStorage.removeItem('token');
            window.location.reload();
          };

          newBtn.id = "btn-logout";
          newBtn.className = "btn-logout";
          newBtn.textContent = 'Kilépés';
          mainNav.appendChild(newBtn);
        }
      } else {
        localStorage.removeItem('token');
        window.location.href = "/";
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
export { pendingNode };

