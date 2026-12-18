// ==========================================
// CONFIGURAÇÕES DA API
// ==========================================

const API_URL = "https://rickandmortyapi.com/api/character";

// ==========================================
// ELEMENTOS DO HTML
// ==========================================

// Pesquisa e personagens
const campoPesquisa = document.getElementById("campoPesquisa");
const btnPesquisar = document.getElementById("btnPesquisar");
const characterGrid = document.getElementById("characterGrid");

// Paginação
const botaoAnterior = document.getElementById("anterior");
const botaoProxima = document.getElementById("proxima");
const paginaAtual = document.getElementById("paginaAtual");

// Filtro
const filtroStatus = document.getElementById("filtroStatus");

// Modal
const modalPersonagem = document.getElementById("modalPersonagem");
const detalhesPersonagem = document.getElementById("detalhesPersonagem");
const fecharModal = document.getElementById("fecharModal");

// ==========================================
// VARIÁVEIS DE CONTROLE
// ==========================================

let pagina = 1;
let totalPaginas = 1;

// ==========================================
// FUNÇÃO PARA CARREGAR PERSONAGENS
// ==========================================

async function carregarPersonagens() {
  try {
    // Bloqueia os botões durante o carregamento
    botaoProxima.disabled = true;
    botaoAnterior.disabled = true;
    btnPesquisar.disabled = true;

    // Captura os valores da pesquisa e do filtro
    const nome = campoPesquisa.value.trim();
    const status = filtroStatus.value;

    // Organiza os parâmetros da consulta
    const parametros = new URLSearchParams();

    parametros.append("page", pagina);

    if (nome !== "") {
      parametros.append("name", nome);
    }

    if (status !== "") {
      parametros.append("status", status);
    }

    // Mostra o indicador de carregamento
    characterGrid.innerHTML = `
            <p class="carregando">Carregando personagens...</p>
        `;

    // Consulta a API
    const resposta = await fetch(`${API_URL}?${parametros}`);

    // Verifica excesso de requisições
    if (resposta.status === 429) {
      throw new Error("Muitas requisições. Aguarde um pouco.");
    }

    // Verifica se nenhum personagem foi encontrado
    if (resposta.status === 404) {
      characterGrid.innerHTML = `
                <div class="mensagem-vazia">
                    <h3>Nenhum personagem encontrado!</h3>
                    <p>Tente pesquisar outro nome ou alterar os filtros.</p>
                </div>
            `;

      paginaAtual.textContent = "Nenhum resultado";

      botaoAnterior.disabled = true;
      botaoProxima.disabled = true;

      return;
    }

    // Verifica outros erros da API
    if (!resposta.ok) {
      throw new Error("Não foi possível carregar os personagens.");
    }

    // Converte a resposta para JSON
    const dados = await resposta.json();

    // Atualiza o total de páginas
    totalPaginas = dados.info.pages;

    // Verifica se existem personagens encontrados
    if (dados.results.length === 0) {
      characterGrid.innerHTML = `
                <div class="mensagem-vazia">
                    <h3>Nenhum personagem encontrado!</h3>
                    <p>Tente pesquisar outro nome ou alterar os filtros.</p>
                </div>
            `;

      paginaAtual.textContent = "Nenhum resultado";

      botaoAnterior.disabled = true;
      botaoProxima.disabled = true;

      return;
    }

    // Limpa o indicador de carregamento
    characterGrid.innerHTML = "";

    // ======================================
    // CRIAÇÃO DINÂMICA DOS CARDS
    // ======================================

    dados.results.forEach((personagem) => {
      const card = document.createElement("div");

      card.classList.add("card");

      // Define a classe de acordo com o status
      const statusClasse = personagem.status.toLowerCase();

      // Insere as informações do personagem
      card.innerHTML = `
                <img src="${personagem.image}" alt="${personagem.name}">
                <h3>${personagem.name}</h3>

                <p class="status ${statusClasse}">
                    Status: ${personagem.status}
                </p>

                <p>Espécie: ${personagem.species}</p>
            `;

      // Abre o modal ao clicar no card
      card.addEventListener("click", () => {
        detalhesPersonagem.innerHTML = `
                    <img src="${personagem.image}" alt="${personagem.name}">

                    <h2>${personagem.name}</h2>

                    <p>Status: ${personagem.status}</p>
                    <p>Espécie: ${personagem.species}</p>
                    <p>Gênero: ${personagem.gender}</p>
                    <p>Origem: ${personagem.origin.name}</p>
                    <p>Última localização: ${personagem.location.name}</p>
                    <p>Episódios: ${personagem.episode.length}</p>
                `;

        modalPersonagem.style.display = "flex";
      });

      // Adiciona o card ao HTML
      characterGrid.appendChild(card);
    });

    // ======================================
    // ATUALIZAÇÃO DA PAGINAÇÃO
    // ======================================

    paginaAtual.textContent = `Página ${pagina} de ${totalPaginas}`;

    botaoAnterior.disabled = pagina === 1;
    botaoProxima.disabled = pagina === totalPaginas;
  } catch (erro) {
    // Exibe o erro no console
    console.error("Erro:", erro);

    // Verifica se ocorreu uma falha de conexão
    if (erro instanceof TypeError) {
      characterGrid.innerHTML = `
                <p class="mensagem-vazia">
                    Falha de conexão com a API. Aguarde e tente novamente.
                </p>
            `;
    } else {
      characterGrid.innerHTML = `
                <p class="mensagem-vazia">
                    ${erro.message}
                </p>
            `;
    }

    paginaAtual.textContent = "Falha na consulta";

    botaoAnterior.disabled = true;
    botaoProxima.disabled = true;
  } finally {
    // Libera o botão de pesquisa
    btnPesquisar.disabled = false;
  }
}

// ==========================================
// EVENTOS DA PAGINAÇÃO
// ==========================================

// Próxima página
botaoProxima.addEventListener("click", () => {
  if (pagina < totalPaginas) {
    pagina++;
    carregarPersonagens();
  }
});

// Página anterior
botaoAnterior.addEventListener("click", () => {
  if (pagina > 1) {
    pagina--;
    carregarPersonagens();
  }
});

// ==========================================
// EVENTOS DA PESQUISA
// ==========================================

// Botão pesquisar
btnPesquisar.addEventListener("click", () => {
  pagina = 1;
  carregarPersonagens();
});

// Pesquisa usando a tecla Enter
campoPesquisa.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    pagina = 1;
    carregarPersonagens();
  }
});

// ==========================================
// EVENTO DO FILTRO
// ==========================================

filtroStatus.addEventListener("change", () => {
  pagina = 1;
  carregarPersonagens();
});

// ==========================================
// EVENTOS DO MODAL
// ==========================================

// Fecha pelo botão X
fecharModal.addEventListener("click", () => {
  modalPersonagem.style.display = "none";
});

// Fecha ao clicar fora da janela
modalPersonagem.addEventListener("click", (evento) => {
  if (evento.target === modalPersonagem) {
    modalPersonagem.style.display = "none";
  }
});

// Fecha apertando ESC
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    modalPersonagem.style.display = "none";
  }
});

// ==========================================
// INICIALIZAÇÃO DO SITE
// ==========================================

carregarPersonagens();
