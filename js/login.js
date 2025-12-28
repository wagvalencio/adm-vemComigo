alert('login.js carregou');

function handleLoginAdm() {
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;

  if (!email || !senha) {
    alert('Informe email e senha');
    return;
  }

  alert('Login OK (teste)');
  window.location.href = 'dashboard.html';
}
