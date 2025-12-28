async function handleLoginAdm() {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value.trim();

  if (!email || !password) {
    alert("Preencha email e senha");
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert("Login inválido");
    return;
  }

  const userId = data.user.id;

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("*")
    .eq("user_id", userId)
    .eq("ativo", true)
    .single();

  if (adminError || !admin) {
    alert("Acesso negado");
    await supabase.auth.signOut();
    return;
  }

  localStorage.setItem("adm_nivel", admin.nivel);
  window.location.href = "dashboard.html";
}
