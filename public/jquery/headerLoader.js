// jquery/header-loader.js
fetch("../header.html")
  .then(r => r.text())
  .then(html => {
    document.getElementById("header").innerHTML = html;

    const authLinks = document.getElementById("auth-links");
    const currentUser = JSON.parse(localStorage.getItem("hds_currentUser"));

    if (currentUser) {
      authLinks.innerHTML = `
        <li><a href="profile.html" class="signup-btn">Dashboard</a></li>
        <li><a href="#" id="logoutBtn" class="reachus-btn">Logout</a></li>
      `;
    } else {
      authLinks.innerHTML = `
        <li><a href="login.html" class="signup-btn btn-sm">Login</a></li>
        <li><a href="register.html" class="reachus-btn">Signup</a></li>
      `;
    }

    document.addEventListener("click", e => {
      if (e.target && e.target.id === "logoutBtn") {
        e.preventDefault();
        localStorage.removeItem("hds_currentUser");
        window.location.href = "index.html";
      }
    });
  })
  .catch(err => console.error("Error loading header:", err));
