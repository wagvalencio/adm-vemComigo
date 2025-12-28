const app = document.getElementById('app');

function renderLogin() {
  app.innerHTML = `
    <div class="login-card">
      <h2>Admin - Vem Comigo</h2>

      <input id="email" type="email" placeholder="Email" />
      <input id="password" type="password" placeholder="Senha" />

      <button onclick="handleLogin()">Entrar</button>
    </div>
  `;
}

function handleLogin() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  loginAdmin(email, password);
}

function renderDashboard() {
  app.innerHTML = `<h1>Dashboard ADM</h1>`;
}

function router() {
  const hash = location.hash.replace('#', '');
  if (!hash || hash === 'login') return renderLogin();
  if (hash === 'dashboard') return renderDashboard();
  return renderLogin();
}

window.addEventListener('load', router);
window.addEventListener('hashchange', router);
