const supabaseUrl = 'https://qssdlpxcdbeoonungbhf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzc2RscHhjZGJlb29udW5nYmhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTU1NDcsImV4cCI6MjA4MTI5MTU0N30.wGuN53SNkGKURzbYXGpSXVJv2gQb4HTCNXqiEltc_6s';


/* =====================================================
   ADMIN.JS — PAINEL ADM VEM COMIGO
   VERSÃO CORRIGIDA (SEM TDZ / SEM LOOP)
===================================================== */

// =====================================================
// VERIFICAR LOGIN (ESTÁVEL)
// =====================================================
async function verificarLogin() {
  try {
    const { data: sessionData, error } =
      await supabase.auth.getSession();

    if (error) {
      alert('Erro de autenticação: ' + error.message);
      window.location.href = 'login.html';
      return;
    }

    if (!sessionData || !sessionData.session) {
      window.location.href = 'login.html';
      return;
    }

  } catch (e) {
    alert('Erro crítico: ' + e.message);
    window.location.href = 'login.html';
  }
}

/* =====================================================
   LOGIN ADM
===================================================== */
async function loginReal(event) {
  event.preventDefault();

  try {
    const email = document.querySelector('input[type="email"]').value;
    const password = document.querySelector('input[type="password"]').value;

    const { error: loginErr } =
      await supabase.auth.signInWithPassword({ email, password });

    if (loginErr) {
      alert('Login inválido');
      return;
    }

    window.location.href = 'dashboard.html';
  } catch (e) {
    alert('Erro no login: ' + e.message);
  }
}

/* =====================================================
   LOGOUT
===================================================== */
async function logout() {
  await supabase.auth.signOut();
  window.location.href = 'index.html';
}

/* =====================================================
   CACHE USUÁRIOS
===================================================== */
let usuariosCache = [];

/* =====================================================
   LISTAR USUÁRIOS
===================================================== */
async function carregarUsuarios() {
  const tabela = document.getElementById('lista-usuarios');
  if (!tabela) return;

  tabela.innerHTML =
    '<tr><td colspan="4">Carregando usuários...</td></tr>';

  try {
    const { data, error: usersErr } = await supabase
      .from('profiles')
      .select('id, nome, telefone, role')
      .order('create_at', { ascending: false });

    if (usersErr) throw usersErr;

    usuariosCache = data || [];

    if (!usuariosCache.length) {
      tabela.innerHTML =
        '<tr><td colspan="4">Nenhum usuário encontrado</td></tr>';
      return;
    }

    renderUsuarios(usuariosCache);
  } catch (e) {
    tabela.innerHTML =
      '<tr><td colspan="4">Erro ao carregar usuários</td></tr>';
  }
}

/* =====================================================
   RENDER USUÁRIOS
===================================================== */
function renderUsuarios(lista) {
  const tabela = document.getElementById('lista-usuarios');
  if (!tabela) return;

  tabela.innerHTML = '';

  lista.forEach(user => {
    tabela.innerHTML += `
      <tr>
        <td>${user.nome || '-'}</td>
        <td>${user.telefone || '-'}</td>
        <td>${user.role || 'user'}</td>
        <td>
          <a href="usuario.html?id=${user.id}" class="btn btn-sm btn-blue">
            Ver
          </a>
        </td>
      </tr>
    `;
  });
}

/* =====================================================
   SOLICITAÇÕES DE PERFIL
===================================================== */
async function carregarSolicitacoesPerfil() {
  const tbody = document.getElementById('lista-solicitacoes');
  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="4">Carregando solicitações...</td></tr>';

  const { data: solicitacoes, error: solErr } = await supabase
    .from('solicitacoes_perfil')
    .select('id, user_id, tipo, status, created_at')
    .eq('status', 'pendente')
    .order('created_at', { ascending: false });

  if (solErr) {
    tbody.innerHTML =
      '<tr><td colspan="4">Erro ao carregar</td></tr>';
    return;
  }

  if (!solicitacoes || !solicitacoes.length) {
    tbody.innerHTML =
      '<tr><td colspan="4">Nenhuma solicitação pendente</td></tr>';
    return;
  }

  const userIds = solicitacoes.map(s => s.user_id);

  const { data: perfis, error: perfErr } = await supabase
    .from('profiles')
    .select('id, nome')
    .in('id', userIds);

  if (perfErr) {
    tbody.innerHTML =
      '<tr><td colspan="4">Erro ao carregar usuários</td></tr>';
    return;
  }

  const mapa = {};
  perfis.forEach(p => mapa[p.id] = p.nome);

  tbody.innerHTML = '';

  solicitacoes.forEach(s => {
    tbody.innerHTML += `
      <tr>
        <td>${mapa[s.user_id] || 'Usuário'}</td>
        <td>${s.tipo}</td>
        <td>${s.status}</td>
        <td>
          <button class="btn btn-green"
            onclick="aprovarSolicitacao('${s.id}','${s.user_id}')">
            Aprovar
          </button>
          <button class="btn btn-red"
            onclick="rejeitarSolicitacao('${s.id}')">
            Rejeitar
          </button>
        </td>
      </tr>
    `;
  });
}


/* =====================================================
   INIT GLOBAL
===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  verificarLogin();
  carregarUsuarios();
  carregarSolicitacoesPerfil();
  carregarViagens();
  carregarBanners();
  carregarNotificacoes();
});


/* =====================================================
   LISTAR VIAGENS - SUPABASE (ADM)
===================================================== */
async function carregarViagens() {
  const container = document.getElementById('lista-viagens');

  if (!container) return;

  container.innerHTML = '<p>Carregando viagens...</p>';

  const { data, error } = await supabase
    .from('viagens')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    container.innerHTML = '<p>Erro ao carregar viagens.</p>';
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = '<p>Nenhuma viagem cadastrada.</p>';
    return;
  }

  container.innerHTML = '';

  data.forEach(v => {
    const card = document.createElement('div');
    card.className = 'dashboard-card'; // reaproveita visual existente

    card.innerHTML = `
      <h3>${v.origem} → ${v.destino}</h3>
      <p><strong>Data:</strong> ${v.data} ${v.hora || ''}</p>
      <p><strong>Vagas:</strong> ${v.vagas}</p>
      <p><strong>Valor:</strong> R$ ${v.valor}</p>
      ${v.observacoes ? `<p><strong>Obs:</strong> ${v.observacoes}</p>` : ''}
    `;

    container.appendChild(card);
  });
}


/* =====================================================
   BANNERS – ADM
   Tela completa: Listar, Criar, Editar, Ativar/Desativar, Excluir
===================================================== */

async function carregarBanners() {
const container = document.getElementById('lista-banners');
  if (!container) return;

  container.innerHTML = '<p>Carregando banners...</p>';

  try {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      container.innerHTML = '<p>Nenhum banner cadastrado.</p>';
      return;
    }

    container.innerHTML = '';
    data.forEach(b => {
      container.innerHTML += `
        <div class="card" style="margin-bottom: 16px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <strong style="font-size: 16px;">${b.titulo}</strong>
              <div style="display: flex; align-items: center; margin-top: 8px;">
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${b.ativo ? 'green' : 'red'};margin-right:5px;"></span>
                <span>${b.ativo ? 'Ativo' : 'Inativo'}</span>
              </div>
            </div>
            <div>
<button class="btn btn-sm btn-blue" onclick="renderFormBanner('${b.id}')">Editar</button>
<button class="btn btn-sm btn-red" onclick="excluirBanner('${b.id}')">Excluir</button>
<button class="btn btn-sm ${b.ativo ? 'btn-orange' : 'btn-green'}" onclick="toggleAtivoBanner('${b.id}', ${b.ativo})">
  ${b.ativo ? 'Desativar' : 'Ativar'}
</button>


            </div>
          </div>
          
          ${b.imagem_url ? `
          <div style="margin-top: 12px;">
            <img src="${b.imagem_url}" style="max-width: 100%; max-height: 200px; border-radius: 8px;">
          </div>
          ` : ''}
          
          ${b.link ? `
          <div style="margin-top: 8px;">
            <small>Link: <a href="${b.link}" target="_blank">${b.link}</a></small>
          </div>
          ` : ''}
          
          <div style="margin-top: 8px; font-size: 12px; color: #666;">
            ID: ${b.id}
          </div>
        </div>
      `;
    });

  } catch (e) {
    console.error('Erro ao carregar banners:', e);
    container.innerHTML = '<p>Erro ao carregar banners</p>';
  }
}


// =====================================================
// RENDER FORMULÁRIO DE BANNERS
// =====================================================
async function renderFormBanner(id = null) {
  const container = document.getElementById('lista-banners');
  if (!container) return;

  let banner = { titulo: '', link: '', imagem_url: '', ativo: false };

  if (id) {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      banner = data;
    } catch (e) {
      alert('Erro ao carregar banner: ' + e.message);
      return;
    }
  }

  container.innerHTML = `
    <div class="card">
      <h3>${id ? 'Editar Banner' : 'Novo Banner'}</h3>
      
      <label for="edit-titulo">Título</label>
      <input type="text" id="edit-titulo" placeholder="Título do banner" value="${banner.titulo}" style="margin-bottom: 12px;">
      
      <label for="edit-link">Link (opcional)</label>
      <input type="text" id="edit-link" placeholder="https://..." value="${banner.link || ''}" style="margin-bottom: 12px;">
      
      <label for="edit-imagem-url">URL da imagem</label>
      <input type="text" id="edit-imagem-url" placeholder="https://exemplo.com/imagem.jpg" value="${banner.imagem_url || ''}" style="margin-bottom: 12px;">
      
      <label>Ou escolha arquivo de imagem:</label>
      <input type="file" id="edit-imagem-file" accept="image" style="margin-bottom: 12px;">
      
      <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
        <input type="checkbox" id="edit-ativo" ${banner.ativo ? 'checked' : ''}>
        Banner ativo
      </label>
      
      <div style="display: flex; gap: 8px;">
        <button class="btn-primary" onclick="salvarBanner(${id ? id : 'null'})">Salvar</button>
        <button class="btn" onclick="carregarBanners()">Cancelar</button>
      </div>
    </div>
  `;
}


// Função para testar o upload
async function testeUpload() {
  const file = document.getElementById('testeFile').files[0];
  if (!file) {
    alert('Selecione um arquivo!');
    return;
  }

  try {
    const bucketName = 'banners'; // Nome do seu bucket
    const fileName = `${Date.now()}_${file.name}`;

    // Faz o upload
    const { error: uploadError } = await supabase
      .storage
      .from(bucketName)
      .upload(fileName, file);

    if (uploadError) {
      throw uploadError;
    }

    // Pega a URL pública
    const { data: { publicUrl } } = supabase
      .storage
      .from(bucketName)
      .getPublicUrl(fileName);

    alert('Upload OK! URL: ' + publicUrl);
    console.log('URL pública:', publicUrl);

  } catch (error) {
    console.error('Erro no upload:', error);
    alert('Erro: ' + error.message);
  }
}



// Função principal (copiada do seu código, ajustada)
async function criarBanner() {
  const titulo = document.getElementById('banner-titulo-form').value.trim();
  const link = document.getElementById('banner-link-form').value.trim();
  const fileInput = document.getElementById('banner-imagem-file-form');
  const ativo = document.getElementById('banner-status-form').value === 'true';

  if (!titulo) {
    alert('Preencha o título do banner');
    return;
  }

  if (!link && fileInput.files.length === 0) {
    alert('Informe uma URL ou escolha um arquivo');
    return;
  }

  let imagem_url = link || '';

  try {
    // Se o usuário escolheu um arquivo, faz upload
    if (fileInput.files.length > 0) {
      const file = fileInput.files[0];
      const fileName = `${Date.now()}_${file.name}`;

      const { error: uploadError } = await supabase
        .storage
        .from('banners')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase
        .storage
        .from('banners')
        .getPublicUrl(fileName);

      imagem_url = publicUrl;
    }

    // Salva no banco
    const { error } = await supabase
      .from('banners')
      .insert([{
        titulo,
        link: link || null,
        imagem_url,
        ativo
      }]);

    if (error) throw error;

    alert('Banner criado com sucesso!');
   /* document.getElementById('formBanner').reset();*/

   carregarBanners();

  } catch (error) {
    console.error('Erro ao criar banner:', error);
    alert('Erro: ' + error.message);
  }
}

/* =====================================================
   EXCLUIR BANNER
   ===================================================== */

async function excluirBanner(id) {
  if (!confirm('Tem certeza que deseja excluir este banner?')) return;

  try {
    const { error } = await supabase
      .from('banners')
      .delete()
      .eq('id', id);

    if (error) {
      alert('Erro ao excluir banner: ' + error.message);
    } else {
      alert('Banner excluído com sucesso!');
      carregarBanners(); // atualiza lista sem quebrar o resto
    }
  } catch (e) {
    alert('Erro ao excluir banner: ' + e.message);
  }
}

/* =====================================================
   ATIVAR/DESATIVAR BANNER
   ===================================================== */

async function toggleAtivoBanner(id, ativo) {
  ativo = (ativo === true || ativo === 'true'); // força boolean

  try {
    const { error } = await supabase
      .from('banners')
      .update({ ativo: !ativo })
      .eq('id', id);

    if (error) {
      alert('Erro ao alterar status do banner: ' + error.message);
    } else {
      alert(`Banner ${!ativo ? 'ativado' : 'desativado'}!`);
      carregarBanners(); // atualiza lista
    }
  } catch (e) {
    alert('Erro ao alterar status do banner: ' + e.message);
  }
}


/* =====================================================
   NOTIFICAÇÕES - LISTAR E ENVIAR (SUPABASE REAL)
   ===================================================== */

/* =====================================================
   ENVIAR NOTIFICAÇÃO
   ===================================================== */
async function enviarNotificacao() {
  const tituloInput = document.getElementById('notif-titulo');
  const mensagemInput = document.getElementById('notif-mensagem');
  const destinoSelect = document.getElementById('notif-destino');

  if (!tituloInput || !mensagemInput || !destinoSelect) {
    console.warn('Campos de notificação não encontrados');
    return;
  }

  const titulo = tituloInput.value.trim();
  const mensagem = mensagemInput.value.trim();
  const destino = destinoSelect.value;

  if (!titulo || !mensagem) {
    alert('Preencha título e mensagem');
    return;
  }

  const { error } = await supabase
    .from('notificacoes')
    .insert([{ titulo, mensagem, destino }]);

  if (error) {
    console.error(error);
    alert('Erro ao enviar notificação');
    return;
  }

  tituloInput.value = '';
  mensagemInput.value = '';

  carregarNotificacoes();
}

/* =====================================================
   LISTAR NOTIFICAÇÕES
   ===================================================== */
async function carregarNotificacoes() {
  const container = document.getElementById('lista-notificacoes');

  if (!container) {
    console.warn('Container lista-notificacoes não encontrado');
    return;
  }

  const { data, error } = await supabase
    .from('notificacoes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    container.innerHTML = '<p>Erro ao carregar notificações</p>';
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = '<p>Nenhuma notificação enviada</p>';
    return;
  }

  container.innerHTML = '';

  data.forEach(n => {
    container.innerHTML += `
      <div class="card">
        <strong>${n.titulo}</strong>
        <p>${n.mensagem}</p>
        <small>Destino: ${n.destino}</small>
      </div>
    `;
  });
}


/* =====================================================
   SOLICITAÇÕES DE PERFIL - ADM (SEM JOIN)
===================================================== */
async function carregarSolicitacoesPerfil() {
  const tbody = document.getElementById("lista-solicitacoes");

  tbody.innerHTML = `
    <tr>
      <td colspan="4">Carregando solicitações...</td>
    </tr>
  `;

  // 1️⃣ Busca solicitações
  const { data: solicitacoes, error } = await supabase
    .from("solicitacoes_perfil")
    .select("id, user_id, tipo, status, created_at")
    .eq("status", "pendente")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    tbody.innerHTML = `
      <tr><td colspan="4">Erro ao carregar</td></tr>
    `;
    return;
  }

  if (!solicitacoes || solicitacoes.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="4">Nenhuma solicitação pendente</td></tr>
    `;
    return;
  }

  // 2️⃣ Busca nomes dos usuários
  const userIds = solicitacoes.map(s => s.user_id);

  const { data: perfis, error: erroPerfil } = await supabase
    .from("profiles")
    .select("id, nome")
    .in("id", userIds);

  if (erroPerfil) {
    console.error(erroPerfil);
    tbody.innerHTML = `
      <tr><td colspan="4">Erro ao carregar usuários</td></tr>
    `;
    return;
  }

  const mapaUsuarios = {};
  perfis.forEach(p => mapaUsuarios[p.id] = p.nome);

  // 3️⃣ Render
  tbody.innerHTML = "";

  solicitacoes.forEach(s => {
    tbody.innerHTML += `
      <tr>
        <td>${mapaUsuarios[s.user_id] || "Usuário"}</td>
        <td>${s.tipo}</td>
        <td>${s.status}</td>
        <td>
          <button class="btn btn-green" onclick="aprovarSolicitacao('${s.id}')">
            Aprovar
          </button>
          <button class="btn btn-red" onclick="rejeitarSolicitacao('${s.id}')">
            Rejeitar
          </button>
        </td>
      </tr>
    `;
  });
}


/* =====================================================
   APROVAR SOLICITAÇÃO DE PERFIL – ADM
===================================================== */
async function aprovarSolicitacao(solicitacaoId, userId) {
  if (!confirm('Aprovar esta solicitação?')) return;

  try {
    const { data: solicitacao, error } = await supabase
      .from('solicitacoes_perfil')
      .select('dados')
      .eq('id', solicitacaoId)
      .single();

    if (error || !solicitacao) {
      alert('Erro ao buscar dados da solicitação');
      return;
    }

    await supabase
      .from('profiles')
      .update(solicitacao.dados)
      .eq('id', userId);

    await supabase
      .from('solicitacoes_perfil')
      .update({
        status: 'aprovado',
        aprovado_em: new Date().toISOString()
      })
      .eq('id', solicitacaoId);

    alert('Solicitação aprovada');
    carregarSolicitacoesPerfil();

  } catch (e) {
    alert('Erro: ' + e.message);
  }
}

/* =====================================================
   REJEITAR SOLICITAÇÃO DE PERFIL – ADM
===================================================== */
async function rejeitarSolicitacao(solicitacaoId) {
  const motivo = prompt('Motivo da rejeição:');
  if (!motivo) return;

  try {
    await supabase
      .from('solicitacoes_perfil')
      .update({
        status: 'rejeitado',
        motivo_rejeicao: motivo
      })
      .eq('id', solicitacaoId);

    alert('Solicitação rejeitada');
    carregarSolicitacoesPerfil();

  } catch (e) {
    alert('Erro: ' + e.message);
  }
}



/* =====================================================
   BUSCAR USUÁRIOS – ADM (VIEW CORRETA + VER DETALHES)
===================================================== */
async function buscarUsuariosAdm() {
  const input = document.getElementById('buscarUsuarioAdm');
  const tabela = document.getElementById('lista-usuarios');

  if (!input || !tabela) return;

  const termo = input.value.trim();

  if (!termo) {
    carregarUsuarios();
    return;
  }

  tabela.innerHTML = `
    <tr>
      <td colspan="4">Buscando usuários...</td>
    </tr>
  `;

  const { data, error } = await supabase
    .from('admin_users_view')
    .select('id, nome, email, telefone, cpf, role')
    .or(`nome.ilike.%${termo}%,email.ilike.%${termo}%,telefone.ilike.%${termo}%,cpf.ilike.%${termo}%`)
    .order('user_created_at', { ascending: false });

  if (error) {
    alert('ERRO BUSCA: ' + error.message);
    tabela.innerHTML = `
      <tr>
        <td colspan="4">Erro ao buscar usuário</td>
      </tr>
    `;
    return;
  }

  if (!data || data.length === 0) {
    tabela.innerHTML = `
      <tr>
        <td colspan="4">Nenhum usuário encontrado</td>
      </tr>
    `;
    return;
  }

  tabela.innerHTML = '';

  data.forEach(user => {
    tabela.innerHTML += `
      <tr>
        <td>${user.nome || user.email || '-'}</td>
        <td>${user.id}</td>
        <td>${user.role || 'user'}</td>
        <td>
          <a href="usuario.html?id=${user.id}" class="btn btn-sm btn-blue">
            Ver
          </a>
        </td>
      </tr>
    `;
  });
}

/* =====================================================
   EXPORTAR FUNÇÕES PARA ESCOPO GLOBAL
===================================================== */
window.renderFormBanner = renderFormBanner;
window.excluirBanner = excluirBanner;
window.toggleAtivoBanner = toggleAtivoBanner;
window.salvarBanner = salvarBanner;
window.criarBanner = criarBanner;
