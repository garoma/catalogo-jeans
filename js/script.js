
// CONFIGURAÇÃO
const WHATSAPP_NUMERO = '5581991257099';

// Conexão com o Supabase
const SUPABASE_URL = 'https://oyifkuyoamelxyowkjgj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_vv0VFXkuXlcxozVnGtSMNw_xW40qv3r';

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// const USUARIO_ANALISE = "joker";
// const SENHA_ANALISE = "maria1010";
let produtos = [];
let sessaoAdmin = false;
let abrirGestaoAposLogin = false;

// =====================================
// CONTROLE DE SESSÃO ADMINISTRATIVA
// =====================================

const CHAVE_SESSAO_ADMIN = "joker_admin_expira_em";
const CHAVE_SESSAO_TEMPORARIA = "joker_admin_sessao_temporaria";

let temporizadorSessaoAdmin = null;

function limparPreferenciaSessaoAdmin() {
    localStorage.removeItem(CHAVE_SESSAO_ADMIN);
    sessionStorage.removeItem(CHAVE_SESSAO_TEMPORARIA);

    if (temporizadorSessaoAdmin) {
        clearTimeout(temporizadorSessaoAdmin);
        temporizadorSessaoAdmin = null;
    }
}

function registrarPreferenciaSessaoAdmin(manterConectado) {

    if (temporizadorSessaoAdmin) {
        clearTimeout(temporizadorSessaoAdmin);
    }

    sessionStorage.setItem(CHAVE_SESSAO_TEMPORARIA, "true");

    if (!manterConectado) {
        localStorage.removeItem(CHAVE_SESSAO_ADMIN);
        return;
    }

    const expiracao = Date.now() + (24 * 60 * 60 * 1000);

    localStorage.setItem(CHAVE_SESSAO_ADMIN, String(expiracao));

    temporizadorSessaoAdmin = setTimeout(
        encerrarSessaoAdminExpirada,
        24 * 60 * 60 * 1000
    );
}


async function encerrarSessaoAdminExpirada() {

    limparPreferenciaSessaoAdmin();

    await supabaseClient.auth.signOut();

    sessaoAdmin = false;

    mostrarAreaAnalise(false);

    const loginGestao = document.getElementById("login-gestao-pedidos");
    const conteudoGestao = document.getElementById("conteudo-gestao-pedidos");

    if (loginGestao) loginGestao.hidden = false;
    if (conteudoGestao) conteudoGestao.hidden = true;

    // Também encerra o acesso à Gestão de Produtos.
    const loginProdutos = document.getElementById("login-gestao-produtos");
    const conteudoProdutos = document.getElementById("conteudo-gestao-produtos");

    if (loginProdutos) loginProdutos.hidden = false;
    if (conteudoProdutos) conteudoProdutos.hidden = true;

    const senhaProdutos = document.getElementById("login-produtos-senha");
    const mensagemProdutos = document.getElementById("login-produtos-mensagem");

    if (senhaProdutos) senhaProdutos.value = "";
    if (mensagemProdutos) mensagemProdutos.textContent = "";
}

async function validarAcessoAdminSalvo() {

    const expiracaoSalva = localStorage.getItem(CHAVE_SESSAO_ADMIN);
    const sessaoTemporaria =
        sessionStorage.getItem(CHAVE_SESSAO_TEMPORARIA) === "true";

    // Se existe prazo de 24 horas e ele venceu, encerra o acesso.
    if (expiracaoSalva !== null) {

        const expiracao = Number(expiracaoSalva);

        if (!Number.isFinite(expiracao) || Date.now() >= expiracao) {

            limparPreferenciaSessaoAdmin();

            await supabaseClient.auth.signOut();

            sessaoAdmin = false;
            return false;
        }

        // Restaura o temporizador após atualizar ou reabrir a página.
        if (temporizadorSessaoAdmin) {
            clearTimeout(temporizadorSessaoAdmin);
        }

        temporizadorSessaoAdmin = setTimeout(
            encerrarSessaoAdminExpirada,
            expiracao - Date.now()
        );

    } else if (!sessaoTemporaria) {

        // Sem opção marcada e sem sessão temporária, exige login.
        await supabaseClient.auth.signOut();

        sessaoAdmin = false;
        return false;
    }

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error || !data.session) {
            limparPreferenciaSessaoAdmin();
            sessaoAdmin = false;
            return false;
        }

        // Confirma novamente a autorização no servidor.
        const { data: resultado, error: erroFuncao } =
            await supabaseClient.functions.invoke(
                "listar-pedidos-analise"
            );

        if (erroFuncao || !resultado?.sucesso) {

            await supabaseClient.auth.signOut();

            limparPreferenciaSessaoAdmin();

            sessaoAdmin = false;
            return false;
        }

        sessaoAdmin = true;
        return true;

    } catch (erro) {

        console.error("Erro ao validar sessão administrativa:", erro);

        sessaoAdmin = false;
        return false;
    }
}

let carrinho = [];
let currentProduct = null;
let modalPosition = 0;
let categoriaAtual = "Todos";

const CHAVE_PEDIDOS = "joker_pedidos_v1";
let pedidosCache = [];

const dinheiro = valor => Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
});

function precoNumerico(preco) {
    return Number(String(preco).replace("R$", "").replace(/\s/g, "")
        .replace(/\./g, "").replace(",", ".")) || 0;
}

function pecasPorGrade(produto) {
    return produto.tamanhos.split(",").map(t => t.trim()).filter(Boolean).length;
}

function categoriaProduto(produto) {
    if (produto.categoria) {
        return produto.categoria;
    }

    // Compatibilidade com produtos antigos
    const nome = produto.nome.toLowerCase();

    if (nome.includes("colete")) return "Coletes";
    if (nome.includes("saia")) return "Saias";
    if (nome.includes("short")) return "Shorts";

    return "Calças";
}

function obterPedidos() {
    return pedidosCache;
}

function salvarPedidos(pedidos) {
    pedidosCache = pedidos;
    return true;
}

/**
 * Registra o pedido no PostgreSQL centralizado.
 */
async function registrarPedidoNoSupabase(pedido) {
    const { data, error } = await supabaseClient.rpc("registrar_pedido", {
        p_pedido: {
            numero: pedido.numero,
            data: pedido.data,
            total: pedido.total,

            clienteNome: pedido.clienteNome,
            clienteTelefone: pedido.clienteTelefone,

            itens: pedido.itens.map(item => ({
                produtoId: item.produtoId,
                produto: item.produto,
                cor: item.cor,
                tamanhos: item.tamanhos,
                grades: item.grades,
                pecasPorGrade: item.pecasPorGrade,
                quantidadePecas: item.quantidadePecas,
                precoUnitario: item.precoUnitario,
                subtotal: item.subtotal
            }))
        }
    });

    if (error) {
        console.error("Erro ao gravar pedido no Supabase:", error);
        throw error;
    }

    return data;
}

async function restaurarSessaoAdmin() {
    const mensagem = document.getElementById("login-mensagem");

    try {
        // 1. Recuperar a sessão salva pelo Supabase Auth
        const { data, error } = await supabaseClient.auth.getSession();

        if (error || !data.session) {
            sessaoAdmin = false;
            mostrarAreaAnalise(false);
            return;
        }

        // 2. Confirmar autorização na Edge Function
        const { data: resultado, error: erroFuncao } =
            await supabaseClient.functions.invoke(
                "listar-pedidos-analise"
            );

        if (erroFuncao || !resultado?.sucesso) {
            console.warn("Sessão sem autorização administrativa:", erroFuncao);

            await supabaseClient.auth.signOut();

            sessaoAdmin = false;
            mostrarAreaAnalise(false);

            if (mensagem) {
                mensagem.textContent =
                    "Sua sessão expirou ou não possui autorização administrativa.";
            }

            return;
        }

        // 3. Sessão válida e administrador autorizado
        sessaoAdmin = true;
        mostrarAreaAnalise(true);

        // 4. Carregar os pedidos
        await atualizarListaPedidos();

    } catch (erro) {
        console.error("Erro ao restaurar sessão:", erro);

        sessaoAdmin = false;
        mostrarAreaAnalise(false);
    }
}

// =====================================
// MODAL FLUTUANTE DAS ANÁLISES
// =====================================

function criarModalRespostaAnalise() {
    let modal = document.getElementById("modal-resposta-analise");

    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "modal-resposta-analise";

    modal.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 20000;
        background: rgba(0, 0, 0, 0.65);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
    `;

    modal.innerHTML = `
        <div style="
            background: #fff;
            width: 100%;
            max-width: 650px;
            max-height: 85vh;
            overflow-y: auto;
            border-radius: 14px;
            padding: 22px;
            box-sizing: border-box;
            position: relative;
        ">
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 12px;
                margin-bottom: 18px;
            ">
                <h3 style="margin: 0;">Resultado da análise</h3>

                <button
                    type="button"
                    id="fechar-modal-resposta-analise"
                    style="
                        border: none;
                        background: #eee;
                        border-radius: 50%;
                        width: 36px;
                        height: 36px;
                        font-size: 24px;
                        cursor: pointer;
                    "
                    aria-label="Fechar"
                >&times;</button>
            </div>

            <div id="conteudo-modal-resposta-analise"></div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            fecharModalRespostaAnalise();
        }
    });

    document.getElementById("fechar-modal-resposta-analise")
        .addEventListener("click", fecharModalRespostaAnalise);

    return modal;
}

function abrirModalRespostaAnalise() {
    const resultado = document.getElementById("resultado-analise");

    if (!resultado) return;

    const modal = criarModalRespostaAnalise();

    document.getElementById("conteudo-modal-resposta-analise")
        .innerHTML = resultado.innerHTML;

    modal.style.display = "flex";
}

function fecharModalRespostaAnalise() {
    const modal = document.getElementById("modal-resposta-analise");

    if (modal) {
        modal.style.display = "none";
    }
}




async function init() {

    // Primeiro carrega os produtos do Supabase.
    await carregarProdutos();

    // Depois inicializa o carrinho.
    atualizarCarrinho();

    // Pesquisa de produtos.
    document.getElementById("pesquisa-produto")
        .addEventListener("input", renderProdutos);

    // Filtro de categorias.
    document.querySelectorAll(".categoria").forEach(botao => {
        botao.addEventListener("click", () => {
            categoriaAtual = botao.dataset.categoria;

            document.querySelectorAll(".categoria")
                .forEach(b => b.classList.remove("ativa"));

            botao.classList.add("ativa");

            renderProdutos();
        });
    });

    // Atalhos do teclado.
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
            fecharCarrinho();
            fecharAnalise();
        }
    });

    // Abre o modal depois que a análise terminar.
document.getElementById("painel-analise")
    .addEventListener("click", event => {

        const alvo = event.target instanceof Element
            ? event.target
            : event.target.parentElement;

        const botao = alvo?.closest(
            'button[onclick^="executarAnalise("]'
        );

        if (!botao) return;

        setTimeout(() => {
            abrirModalRespostaAnalise();
        }, 0);
    });

    // ESC fecha somente o modal de resposta,
    // sem fechar o painel de análise.
    document.addEventListener("keydown", event => {

        if (event.key !== "Escape") return;

        const modal = document.getElementById("modal-resposta-analise");

        if (modal && modal.style.display === "flex") {
            fecharModalRespostaAnalise();
            event.stopImmediatePropagation();
        }

    }, true);

    // Fechar modal clicando fora.
    document.getElementById("modal")
        .addEventListener("click", event => {
            if (event.target.id === "modal") {
                closeModal();
            }
        });

    // Filtros de análise.
    document.getElementById("filtro-inicio").value = "";
    document.getElementById("filtro-fim").value = "";

    mostrarAreaAnalise(sessaoAdmin);

    // Atualiza os pedidos.
    atualizarListaPedidos();
}


function renderProdutos() {
    const grid = document.getElementById("produtos-grid");
    const pesquisa = document.getElementById("pesquisa-produto").value.toLowerCase().trim();

    const filtrados = produtos.map((produto, index) => ({ produto, index }))
        .filter(({ produto }) => {
            const categoriaOk = categoriaAtual === "Todos" || categoriaProduto(produto) === categoriaAtual;
            return categoriaOk && (produto.nome || "").toLowerCase().includes(pesquisa);
        });

    document.getElementById("quantidade-produtos").textContent = `${filtrados.length} modelos`;
    document.getElementById("sem-produtos").hidden = filtrados.length > 0;

    grid.innerHTML = filtrados.map(({ produto, index }) => {
        const primeiraMidia = produto.midias?.[0];

        let midia = "";

        if (primeiraMidia) {
            const url = obterUrlMidiaJoker(primeiraMidia.src);

            midia = primeiraMidia.tipo === "img"
                ? `<img src="${url}" alt="${produto.nome}" loading="lazy">`
                : `<video src="${url}" muted playsinline preload="metadata"></video>
                   <span class="selo-video">▶ Vídeo</span>`;
        }

        return `
            <article class="produto-card" onclick="openModal(${index})">
                <div class="produto-imagem">${midia}</div>
                <div class="produto-info">
                    <h3>${produto.nome}</h3>
                    <p class="produto-cores">Nas cores Delavê e Stone</p>
                    <div class="preco">${produto.preco}<small>/ peça</small></div>
                    <button class="btn-ver-mais" onclick="event.stopPropagation(); openModal(${index})">Ver produto</button>
                </div>
            </article>`;
    }).join("");
}


function openModal(index) {
    currentProduct = index;
    modalPosition = 0;
    const produto = produtos[index];

    document.getElementById("modal-carousel").innerHTML = `
        <button class="carousel-btn prev" onclick="moveModalCarousel(-1)">‹</button>
        <button class="carousel-btn next" onclick="moveModalCarousel(1)">›</button>
        <div class="carousel-images" id="modal-images">
            ${produto.midias.map(midia => {
                const url = obterUrlMidiaJoker(midia.src);

                return midia.tipo === "video"
                    ? `<video src="${url}" controls controlsList="nodownload" playsinline preload="metadata"></video>`
                    : `<img src="${url}" alt="${produto.nome}">`;
            }).join("")}
        </div>`;

    const quantidade = pecasPorGrade(produto);

    document.getElementById("modal-info").innerHTML = `
        <h2>${produto.nome}</h2>
        <div class="info-grade"><strong>Numeração:</strong> ${produto.tamanhos}<br><strong>Grade:</strong> ${quantidade} peças</div>
        <div class="preco">${produto.preco}<small>/ peça</small></div>
        <div class="tamanho-select">
            <label for="cor-select">Cor desejada</label>
            <select id="cor-select" required>
                <option value="">Selecione a cor</option>
                <option value="Delavê">Delavê</option>
                <option value="Stone">Stone</option>
            </select>
        </div>
        <div class="tamanho-select">
            <label for="tamanho-select">Quantidade de grades</label>
            <select id="tamanho-select">
                <option value="">Selecione a quantidade</option>
                ${produto.grades.map(grade => `<option value="${parseInt(grade, 10)}">${grade} ${parseInt(grade, 10) === 1 ? "grade" : "grades"}</option>`).join("")}
            </select>
        </div>
        <button class="btn-adicionar" onclick="adicionarAoCarrinho()">Adicionar ao pedido</button>`;

    atualizarModalDots();
    document.getElementById("modal").style.display = "block";
    document.body.style.overflow = "hidden";
    pauseAllVideos();
}


function obterUrlMidiaJoker(caminho) {

    if (!caminho) return "";

    // Mantém URLs completas.
    if (/^https?:\/\//i.test(caminho)) {
        return caminho;
    }

    // Remove barras iniciais e espaços.
    const caminhoLimpo = caminho.trim().replace(/^\/+/, "");

    // Codifica cada parte do caminho, preservando as barras.
    const caminhoCodificado = caminhoLimpo
        .split("/")
        .map(parte => encodeURIComponent(parte))
        .join("/");

    return `https://garoma.github.io/catalogo-jeans/${caminhoCodificado}`;
}

function closeModal() {
    const modal = document.getElementById("modal");
    if (modal.style.display !== "block") return;
    pauseAllVideos();
    modal.style.display = "none";
    if (!document.getElementById("cart-sidebar").classList.contains("active")) {
        document.body.style.overflow = "";
    }
}

function moveModalCarousel(direction) {
    const total = produtos[currentProduct].midias.length;
    if (total <= 1) return;
    pauseAllVideos();
    modalPosition = (modalPosition + direction + total) % total;
    document.getElementById("modal-images").style.transform = `translateX(-${modalPosition * 100}%)`;
    atualizarModalDots();
}

function atualizarModalDots() {
    const midias = produtos[currentProduct].midias;
    document.getElementById("modal-dots").innerHTML = midias.map((_, index) =>
        `<span class="dot ${index === modalPosition ? "active" : ""}" onclick="selecionarMidia(${index})"></span>`
    ).join("");

    document.querySelectorAll("#modal-carousel .carousel-btn").forEach(botao => {
        botao.style.display = midias.length > 1 ? "flex" : "none";
    });
}

function selecionarMidia(index) {
    pauseAllVideos();
    modalPosition = index;
    document.getElementById("modal-images").style.transform = `translateX(-${index * 100}%)`;
    atualizarModalDots();
}

function pauseAllVideos() {
    document.querySelectorAll("video").forEach(video => video.pause());
}


function adicionarAoCarrinho() {
    const cor = document.getElementById("cor-select").value;

    if (!cor) {
        alert("Selecione a cor desejada: Delavê ou Stone.");
        return;
    }

    const grades = Number(
        document.getElementById("tamanho-select").value
    );

    if (!grades) {
        alert("Selecione a quantidade de grades.");
        return;
    }

    const produto = produtos[currentProduct];

    carrinho.push({
        id: Date.now() + Math.random(),

        // ID verdadeiro do produto no Supabase
        produtoId: produto.produtoId,

        nome: produto.nome,
        cor,

        // Preço numérico vindo do banco
        preco: produto.precoNumerico,

        grades,
        pecasPorGrade: pecasPorGrade(produto),
        tamanhos: produto.tamanhos,

        imagem: produto.midias.find(m => m.tipo === "img")?.src || ""
    });

    atualizarCarrinho();
    closeModal();
    abrirCarrinho();
}

function calcularTotalItem(item) {
    return item.grades * item.pecasPorGrade * item.preco;
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinho();
}

function atualizarCarrinho() {
    const cartItems = document.getElementById("cart-items");
    const quantidadeGrades = carrinho.reduce((total, item) => total + item.grades, 0);

    document.getElementById("cart-count").textContent = quantidadeGrades;

    if (carrinho.length === 0) {
        cartItems.innerHTML = `<p class="cart-empty">Seu pedido está vazio.<br><br>Escolha seus modelos para começar.</p>`;
        document.getElementById("cart-total").textContent = dinheiro(0);
        return;
    }

    cartItems.innerHTML = carrinho.map(item => {
        const total = calcularTotalItem(item);
        const pecas = item.grades * item.pecasPorGrade;

        const imagem = item.imagem
            ? `<img src="${item.imagem}" class="cart-item-img" alt="${item.nome}">`
            : `<div class="cart-item-img cart-video-placeholder">🎥</div>`;

        return `
            <div class="cart-item">
                ${imagem}
                <div class="cart-item-info">
                    <h4>${item.nome}</h4>
                    <p>Cor: <strong>${item.cor || "Não informada"}</strong></p>
                    <p>${item.grades} ${item.grades === 1 ? "grade" : "grades"}</p>
                    <p>${pecas} peças • ${dinheiro(item.preco)} cada</p>
                    <p class="cart-item-price">${dinheiro(total)}</p>
                </div>
                <button class="cart-item-remove" onclick="removerDoCarrinho(${item.id})" aria-label="Remover produto">×</button>
            </div>`;
    }).join("");

    document.getElementById("cart-total").textContent =
        dinheiro(carrinho.reduce((soma, item) => soma + calcularTotalItem(item), 0));
}

function abrirCarrinho() {
    document.getElementById("cart-sidebar").classList.add("active");
    document.getElementById("cart-overlay").classList.add("active");
    document.body.style.overflow = "hidden";
}

function fecharCarrinho() {
    document.getElementById("cart-sidebar").classList.remove("active");
    document.getElementById("cart-overlay").classList.remove("active");

    if (document.getElementById("modal").style.display !== "block" &&
        !document.getElementById("painel-analise").classList.contains("active")) {
        document.body.style.overflow = "";
    }
}

function toggleCart() {
    const sidebar = document.getElementById("cart-sidebar");
    sidebar.classList.contains("active") ? fecharCarrinho() : abrirCarrinho();
}

// Registra o pedido no Supabase antes de abrir o WhatsApp.
async function finalizarPedido() {
    if (carrinho.length === 0) {
        alert("Seu pedido está vazio.");
        return;
    }

    const nomeInput = document.getElementById("cliente-nome");
    const telefoneInput = document.getElementById("cliente-telefone");

    const clienteNome = nomeInput.value.trim();
    const clienteTelefone = telefoneInput.value.replace(/\D/g, "");

    if (!clienteNome) {
        alert("Informe o nome do comprador.");
        nomeInput.focus();
        return;
    }

    if (clienteTelefone.length < 10 || clienteTelefone.length > 13) {
        alert("Informe um WhatsApp válido com DDD.");
        telefoneInput.focus();
        return;
    }

    const botaoFinalizar = document.getElementById("btn-finalizar-pedido");

    if (botaoFinalizar) {
        if (botaoFinalizar.disabled) return;

        botaoFinalizar.disabled = true;
        botaoFinalizar.textContent = "Registrando pedido...";
    }

    try {
        const agora = new Date();

        const itens = carrinho.map(item => ({
            produtoId: item.produtoId,
            produto: item.nome,
            cor: item.cor || "Não informada",
            tamanhos: item.tamanhos,
            grades: item.grades,
            pecasPorGrade: item.pecasPorGrade,
            quantidadePecas: item.grades * item.pecasPorGrade,
            precoUnitario: item.preco,
            subtotal: calcularTotalItem(item)
        }));

        const total = itens.reduce(
            (soma, item) => soma + item.subtotal,
            0
        );

        const pedido = {
            id: `JJ-${agora.getTime()}`,
            numero: `JJ-${agora.getTime()}`,
            data: agora.toISOString(),

            clienteNome,
            clienteTelefone,

            itens,

            quantidadeTotalPecas: itens.reduce(
                (soma, item) => soma + item.quantidadePecas,
                0
            ),

            total
        };

        // Grava primeiro no banco centralizado.
        const idBanco = await registrarPedidoNoSupabase(pedido);

        pedido.idBanco = idBanco;

        // Mantém a cópia local para compatibilidade.
        const pedidosLocais = obterPedidos();
        pedidosLocais.push(pedido);
        salvarPedidos(pedidosLocais);

        let mensagem = `*🛍️ NOVO PEDIDO - JOKER JEANS*\n`;
        mensagem += `Pedido: *#${pedido.numero}*\n`;
        mensagem += `Cliente: *${clienteNome}*\n`;
        mensagem += `WhatsApp: ${clienteTelefone}\n\n`;

        itens.forEach((item, index) => {
            mensagem += `*${index + 1}. ${item.produto}*\n`;
            mensagem += `Cor: ${item.cor}\n`;
            mensagem += `Grades: ${item.grades}\n`;
            mensagem += `Peças por grade: ${item.pecasPorGrade}\n`;
            mensagem += `Quantidade: ${item.quantidadePecas} peças\n`;
            mensagem += `Preço por peça: ${dinheiro(item.precoUnitario)}\n`;
            mensagem += `Subtotal: ${dinheiro(item.subtotal)}\n\n`;
        });

        mensagem += `*TOTAL DE PEÇAS: ${pedido.quantidadeTotalPecas}*\n`;
        mensagem += `*TOTAL DO PEDIDO: ${dinheiro(total)}*\n\n`;
        mensagem += "Pedido registrado com sucesso.";

        carrinho = [];
        atualizarCarrinho();
        fecharCarrinho();

        await atualizarListaPedidos();

        window.location.href =
            `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;

    } catch (erro) {
        console.error(erro);

        alert(
            "Não foi possível registrar o pedido. " +
            "Verifique sua conexão. Seu carrinho foi mantido."
        );

    } finally {
        if (botaoFinalizar) {
            botaoFinalizar.disabled = false;
            botaoFinalizar.textContent = "Finalizar pelo WhatsApp";
        }
    }
}

function irParaInicio() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function irParaCategorias() {
    document.getElementById("categorias").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function irParaInicio() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function irParaCategorias() {
    document.getElementById("categorias").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ================================
// PAINEL DE ANÁLISE DE VENDAS
// ================================

async function abrirAnalise() {

    const painel = document.getElementById("painel-analise");

    painel.classList.add("active");

    document.body.style.overflow = "hidden";

    limparResultadoAnalise();

    document.getElementById("login-analise-senha").value = "";
    document.getElementById("login-analise-mensagem").textContent = "";

    const logado = await validarAcessoAdminSalvo();

    mostrarAreaAnalise(logado);

    if (logado) {
        await atualizarListaPedidos();
    }
}

async function entrarPainelAnalise(event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const senha = document.getElementById("login-senha").value;
    const mensagem = document.getElementById("login-mensagem");

    mensagem.textContent = "Validando acesso...";
    mensagem.style.color = "";

    try {
        // 1. Autenticar no Supabase Auth
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: senha
        });

        if (error || !data.session) {
            mensagem.textContent = "E-mail ou senha incorretos.";
            return;
        }

        // 2. Verificar autorização administrativa
        const { data: resultado, error: erroFuncao } =
            await supabaseClient.functions.invoke(
                "listar-pedidos-analise"
            );

        if (erroFuncao || !resultado?.sucesso) {
            await supabaseClient.auth.signOut();

            sessaoAdmin = false;
            sessionStorage.removeItem("joker_admin_logado");

            mensagem.textContent =
                "Usuário autenticado, mas sem autorização administrativa.";

            return;
        }

        // 3. Acesso administrativo autorizado
        sessaoAdmin = true;

        registrarPreferenciaSessaoAdmin(
            document.getElementById("manter-conectado-analise").checked
        );

        sessionStorage.setItem("joker_admin_logado", "true");

        mensagem.textContent = "";

        mostrarAreaAnalise(true);

        // 4. Se o login foi solicitado pela Gestão de Pedidos,
        // abre essa tela automaticamente.
        if (abrirGestaoAposLogin) {

            abrirGestaoAposLogin = false;

            document.getElementById("painel-analise")
                .classList.remove("active");

            await abrirGestaoPedidos();

            return;
        }

        // 5. Login normal: permanece na Análise
        await atualizarListaPedidos();

    } catch (erro) {
        console.error("Erro no login administrativo:", erro);

        mensagem.textContent =
            "Não foi possível acessar o painel. Tente novamente.";
    }
}

function mostrarAreaAnalise(logado) {
    document.getElementById("login-analise").hidden = logado;
    document.querySelector(".analise-conteudo").hidden = !logado;

    const btnSair = document.getElementById("btn-sair-analise");

    if (btnSair) {
        btnSair.hidden = !logado;
    }
}

async function sairPainelAnalise() {
    try {
        await supabaseClient.auth.signOut();
        limparPreferenciaSessaoAdmin();

        sessaoAdmin = false;

        mostrarAreaAnalise(false);

        limparResultadoAnalise();

        //document.getElementById("login-email").value = "";
        document.getElementById("login-senha").value = "";

    } catch (erro) {
        console.error("Erro ao sair do painel:", erro);
        alert("Não foi possível encerrar a sessão.");
    }
}

function fecharAnalise() {
    const painel = document.getElementById("painel-analise");

    if (!painel.classList.contains("active")) return;

    painel.classList.remove("active");

    // Limpar campos de login ao sair de Análises
    //document.getElementById("login-analise-email").value = "";
    document.getElementById("login-analise-senha").value = "";
    document.getElementById("login-analise-mensagem").textContent = "";

    if (!document.getElementById("cart-sidebar").classList.contains("active") &&
        document.getElementById("modal").style.display !== "block") {
        document.body.style.overflow = "";
    }
}

function limparResultadoAnalise() {
    document.getElementById("resultado-analise").innerHTML =
        `<p class="analise-instrucao">Escolha uma pergunta para consultar os pedidos finalizados.</p>`;
}

// ================================
// GESTÃO DE PRODUTOS
// ================================


async function abrirGestaoProdutos() {
    document.getElementById("painel-gestao-produtos")
        .classList.add("active");

    document.body.style.overflow = "hidden";

    const login = document.getElementById("login-gestao-produtos");
    const conteudo = document.getElementById("conteudo-gestao-produtos");

    login.hidden = false;
    conteudo.hidden = true;

    document.getElementById("login-produtos-senha").value = "";
    document.getElementById("login-produtos-mensagem").textContent = "";

    // Verifica se existe uma sessão administrativa válida.
    const acessoValido = await validarAcessoAdminSalvo();

    if (acessoValido) {
        try {
            await carregarGestaoProdutos();

            login.hidden = true;
            conteudo.hidden = false;

        } catch (erro) {
            console.error("Erro ao abrir gestão de produtos:", erro);
        }
    }
    ajustarCheckboxProdutos();
}

function fecharGestaoProdutos() {
    document.getElementById("painel-gestao-produtos")
        .classList.remove("active");

    document.body.style.overflow = "";
}

async function entrarGestaoProdutos(event) {
    event.preventDefault();

    const email = document.getElementById("login-produtos-email").value.trim();
    const senha = document.getElementById("login-produtos-senha").value;
    const mensagem = document.getElementById("login-produtos-mensagem");
    const botao = document.getElementById("btn-entrar-produtos");

    const manterConectado =
        document.getElementById("manter-conectado-produtos").checked;

    mensagem.textContent = "Validando acesso...";
    botao.disabled = true;

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password: senha
        });

        if (error || !data.session) {
            mensagem.textContent = "Usuário ou senha incorretos.";
            return;
        }

        const { data: resultado, error: erroFuncao } =
            await supabaseClient.functions.invoke("listar-pedidos-analise");

        if (erroFuncao || !resultado?.sucesso) {
            await supabaseClient.auth.signOut();

            mensagem.textContent =
                "Usuário autenticado, mas sem autorização administrativa.";

            return;
        }

        sessaoAdmin = true;

        // Registra a preferência de conexão por até 24 horas.
        registrarPreferenciaSessaoAdmin(manterConectado);

        await carregarGestaoProdutos();

        document.getElementById("login-gestao-produtos").hidden = true;
        document.getElementById("conteudo-gestao-produtos").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        console.error("Erro no login dos produtos:", erro);
        mensagem.textContent = "Não foi possível acessar. Tente novamente.";

    } finally {
        botao.disabled = false;
    }
}

async function sairGestaoProdutos() {
    limparPreferenciaSessaoAdmin();

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Não foi possível sair do painel.");
        return;
    }

    sessaoAdmin = false;

    document.getElementById("conteudo-gestao-produtos").hidden = true;
    document.getElementById("login-gestao-produtos").hidden = false;
    document.getElementById("login-produtos-senha").value = "";
    document.getElementById("login-produtos-mensagem").textContent = "";

    document.getElementById("manter-conectado-produtos").checked = false;
}

function ajustarCheckboxProdutos() {
    const cb = document.getElementById("manter-conectado-produtos");

    if (!cb) return;

    const pai = cb.parentElement;

    pai.style.setProperty("display", "flex", "important");
    pai.style.setProperty("flex-direction", "row", "important");
    pai.style.setProperty("align-items", "center", "important");
    pai.style.setProperty("justify-content", "flex-start", "important");
    pai.style.setProperty("white-space", "nowrap", "important");
    pai.style.setProperty("gap", "8px", "important");

    cb.style.setProperty("width", "16px", "important");
    cb.style.setProperty("min-width", "16px", "important");
    cb.style.setProperty("max-width", "16px", "important");
    cb.style.setProperty("flex", "0 0 16px", "important");
    cb.style.setProperty("margin", "0", "important");
}

function fecharGestaoProdutos() {
    document.getElementById("painel-gestao-produtos")
        .classList.remove("active");

    document.body.style.overflow = "";
}

async function carregarGestaoProdutos() {
    const lista = document.getElementById("lista-gestao-produtos");

    lista.innerHTML = "<p>Carregando produtos...</p>";

    try {
        const { data, error } = await supabaseClient.functions.invoke(
            "gerenciar-produtos",
            {
                body: {
                    acao: "listar"
                }
            }
        );

        if (error) {
            console.error("Erro na Edge Function:", error);
            throw error;
        }

        if (!data || !data.sucesso) {
            throw new Error(data?.erro || "Não foi possível listar os produtos.");
        }

        renderizarGestaoProdutos(data.produtos || []);

    } catch (erro) {
        console.error("Erro ao carregar gestão de produtos:", erro);

        lista.innerHTML =
            "<p>Não foi possível carregar os produtos.</p>";
    }
}

function renderizarGestaoProdutos(listaProdutos) {
    const lista = document.getElementById("lista-gestao-produtos");

    if (!listaProdutos.length) {
        lista.innerHTML = "<p>Nenhum produto cadastrado.</p>";
        return;
    }

    lista.innerHTML = listaProdutos.map(produto => `
        <article class="produto-admin-card">
            <div>
                <strong>${escaparTextoPedido(produto.codigo)} -
                    ${escaparTextoPedido(produto.nome)}</strong>

                <p>${escaparTextoPedido(produto.categoria || "")}</p>

                <p>${dinheiro(produto.preco_venda)}</p>

                <small>
                    ${produto.ativo ? "Ativo" : "Inativo"}
                </small>
            </div>

            <div class="produto-admin-acoes-card">
                <button type="button"
                    onclick="editarProduto('${produto.id}')">
                    Editar
                </button>

                <button type="button"
                    onclick="alterarAtivoProduto('${produto.id}', ${!produto.ativo})">
                    ${produto.ativo ? "Desativar" : "Ativar"}
                </button>
            </div>
        </article>
    `).join("");
}

function novoProduto() {
    limparFormularioProduto();

    document.getElementById("titulo-form-produto").textContent =
        "Novo produto";

    document.getElementById("formulario-gestao-produtos").hidden = false;
}

async function editarProduto(id) {
    const { data, error } = await supabaseClient
        .from("produtos")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {
        console.error(error);
        alert("Não foi possível carregar o produto.");
        return;
    }

    document.getElementById("produto-admin-id").value = data.id;
    document.getElementById("produto-admin-codigo").value = data.codigo || "";
    document.getElementById("produto-admin-nome").value = data.nome || "";
    document.getElementById("produto-admin-descricao").value = data.descricao || "";
    document.getElementById("produto-admin-categoria").value = data.categoria || "";
    document.getElementById("produto-admin-preco").value = data.preco_venda ?? "";
    document.getElementById("produto-admin-tamanhos").value = data.tamanhos || "";
    document.getElementById("produto-admin-grades").value = data.grades_maximas || 30;

    // Recupera as mídias existentes.
    midiasProdutoAtuais = Array.isArray(data.midias)
        ? data.midias
        : [];

    // Limpa uma seleção anterior.
    limparSelecaoImagensProduto();

    // Mostra os caminhos das imagens existentes.
    document.getElementById("produto-admin-midias").value =
        JSON.stringify(midiasProdutoAtuais, null, 2);

    // Mostra a pré-visualização das imagens existentes.
    const preview = document.getElementById(
        "preview-produto-imagens"
    );

    midiasProdutoAtuais.forEach((midia, index) => {
        if (midia.tipo !== "img") return;

        const bloco = document.createElement("div");
        bloco.className = "produto-preview-item";

        const imagem = document.createElement("img");
        imagem.src = midia.src;
        imagem.alt = `Imagem cadastrada ${index + 1}`;
        imagem.loading = "lazy";

        const legenda = document.createElement("small");
        legenda.textContent = `Imagem cadastrada ${index + 1}`;

        bloco.appendChild(imagem);
        bloco.appendChild(legenda);

        preview.appendChild(bloco);
    });

    document.getElementById("titulo-form-produto").textContent =
        "Alterar produto";

    document.getElementById("produto-admin-mensagem").textContent = "";

    document.getElementById("formulario-gestao-produtos").hidden = false;

    document.getElementById("formulario-gestao-produtos")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
}

function obterMidiasFormulario() {
    const texto = document.getElementById("produto-admin-midias").value;

    return texto.split("\n")
        .map(linha => linha.trim())
        .filter(Boolean)
        .map(linha => {
            const separador = linha.indexOf("|");

            if (separador === -1) {
                throw new Error(
                    "Formato de mídia inválido. Use img|caminho ou video|caminho."
                );
            }

            const tipo = linha.substring(0, separador).trim().toLowerCase();
            const src = linha.substring(separador + 1).trim();

            if (!["img", "video"].includes(tipo) || !src) {
                throw new Error(
                    "Mídia inválida. Confira o tipo e o caminho informado."
                );
            }

            return { tipo, src };
        });
}


// Mantenha apenas uma declaração de cada variável global.
let midiasProdutoAtuais = [];
let imagensProdutoSelecionadas = [];

// Converte arquivo para Base64 puro.
function arquivoParaBase64(arquivo) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();

        leitor.onload = () => {
            const resultado = leitor.result;
            resolve(resultado.split(",")[1]);
        };

        leitor.onerror = () => {
            reject(new Error("Não foi possível ler a imagem."));
        };

        leitor.readAsDataURL(arquivo);
    });
}

// Pré-visualiza as imagens selecionadas.
function previsualizarImagensProduto(event) {

    const arquivos = Array.from(event.target.files || []);

    const preview = document.getElementById("preview-produto-imagens");
    const status = document.getElementById("status-upload-produto");
    const campoMidias = document.getElementById("produto-admin-midias");

    let midias = [];

    try {
        midias = JSON.parse(campoMidias.value || "[]");
        if (!Array.isArray(midias)) midias = [];
    } catch {
        midias = [];
    }

    // Remove caminhos da seleção anterior que ainda não foram enviados
    midias = midias.filter(
        caminho => !caminhosImagensPendentes.includes(caminho)
    );

    caminhosImagensPendentes = [];
    imagensProdutoSelecionadas = [];

    preview.innerHTML = "";
    status.textContent = "";

    const codigo = document.getElementById(
        "produto-admin-codigo"
    ).value.trim() || "produto";

    arquivos.forEach((arquivo, indice) => {

        const nomeArquivo = gerarNomeImagem(
            arquivo,
            codigo,
            indice + 1
        );

        const caminho = `images/produtos/${nomeArquivo}`;

        // Guarda o arquivo e seu nome definitivo
        imagensProdutoSelecionadas.push({
            arquivo,
            nomeArquivo,
            caminho,
            enviada: false
        });

        caminhosImagensPendentes.push(caminho);

        if (!midias.includes(caminho)) {
            midias.push(caminho);
        }

        const imagem = document.createElement("img");

        imagem.src = URL.createObjectURL(arquivo);
        imagem.alt = arquivo.name;

        imagem.style.width = "100px";
        imagem.style.height = "100px";
        imagem.style.objectFit = "cover";
        imagem.style.borderRadius = "8px";
        imagem.style.margin = "5px";

        preview.appendChild(imagem);
    });

    campoMidias.value = JSON.stringify(midias, null, 2);

    if (arquivos.length > 0) {
        status.textContent =
            `${arquivos.length} imagem(ns) selecionada(s).`;
    }
}

// Gerar nome seguro para imagem
function gerarNomeImagem(arquivo, codigo, indice) {

    const extensao = arquivo.name
        .split(".")
        .pop()
        .toLowerCase();

    const codigoSeguro = String(codigo)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase();

    return `${codigoSeguro}-${Date.now()}-${indice}.${extensao}`;
}

// Envia as imagens para a Edge Function existente.
async function enviarImagensProduto(codigo, midias) {

    const status = document.getElementById("status-upload-produto");

    if (!codigo || !codigo.trim()) {
        throw new Error("Informe o código do produto antes de enviar as imagens.");
    }

    const codigoArquivo = codigo
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "-");

    for (let i = 0; i < imagensProdutoSelecionadas.length; i++) {

        const item = imagensProdutoSelecionadas[i];

        // Não enviar novamente imagens já enviadas.
        if (item.enviada) {
            if (
                item.midia &&
                !midias.some(m => m.src === item.midia.src)
            ) {
                midias.push(item.midia);
            }

            continue;
        }

        const arquivo = item.arquivo;

        if (arquivo.size > 4 * 1024 * 1024) {
            throw new Error(
                `A imagem ${arquivo.name} ultrapassa 4 MB.`
            );
        }

        const extensoes = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
        };

        const extensao = extensoes[arquivo.type];

        if (!extensao) {
            throw new Error(
                `Formato não permitido: ${arquivo.name}`
            );
        }

        status.textContent =
            `Enviando imagem ${i + 1} de ${imagensProdutoSelecionadas.length}...`;

        const contentBase64 = await arquivoParaBase64(arquivo);

        // Nome identificável pelo código do produto.
        const nomeArquivo =
            `${codigoArquivo}-${Date.now()}-${String(i + 1).padStart(2, "0")}.${extensao}`;

        const { data, error } = await supabaseClient.functions.invoke(
            "upload-imagens-github",
            {
                body: {
                    nomeArquivo,
                    contentBase64,
                    contentType: arquivo.type
                }
            }
        );

        if (error) {
            throw new Error(
                `Erro no upload de ${arquivo.name}: ${error.message}`
            );
        }

        if (!data?.sucesso || !data?.caminho) {
            throw new Error(
                data?.erro || "O GitHub não confirmou o envio."
            );
        }

        item.midia = {
            tipo: "img",
            src: data.caminho
        };

        item.enviada = true;

        if (!midias.some(m => m.src === data.caminho)) {
            midias.push(item.midia);
        }

        document.getElementById("produto-admin-midias").value =
            JSON.stringify(midias, null, 2);
    }

    status.textContent = imagensProdutoSelecionadas.length > 0
        ? "Todas as imagens foram enviadas para o GitHub!"
        : "";

    return midias;
}

// Limpa a seleção somente depois que o produto for salvo.
function limparSelecaoImagensProduto() {

    imagensProdutoSelecionadas.forEach(item => {
        if (item.previewUrl) {
            URL.revokeObjectURL(item.previewUrl);
        }
    });

    imagensProdutoSelecionadas = [];

    const input = document.getElementById("produto-admin-imagens");
    const preview = document.getElementById("preview-produto-imagens");
    const status = document.getElementById("status-upload-produto");

    if (input) {
        input.value = "";
    }

    if (preview) {
        preview.innerHTML = "";
    }

    if (status) {
        status.textContent = "";
    }
}

// Envia uma imagem para a Edge Function do GitHub.
async function enviarImagemGitHub(arquivo) {
    if (arquivo.size > 4 * 1024 * 1024) {
        throw new Error(
            `A imagem ${arquivo.name} ultrapassa o limite de 4 MB.`
        );
    }

    const base64 = await arquivoParaBase64(arquivo);

    const { data, error } = await supabaseClient.functions.invoke(
        "upload-imagens-github",
        {
            body: {
                base64,
                tipo: arquivo.type
            }
        }
    );

    if (error) {
        let detalhe = error.message;

        try {
            const resposta = await error.context.json();
            detalhe = resposta.erro || detalhe;
        } catch {
            // Mantém a mensagem original.
        }

        throw new Error(detalhe);
    }

    if (!data?.sucesso || !data?.caminho) {
        throw new Error(
            data?.erro || "Não foi possível enviar a imagem."
        );
    }

    return {
        tipo: "img",
        src: data.caminho
    };
}

// Envia todas as imagens selecionadas.
async function enviarImagensSelecionadas() {
    const input = document.getElementById("produto-admin-imagens");
    const status = document.getElementById(
        "produto-admin-status-imagens"
    );

    const arquivos = Array.from(input.files || []);
    const novasMidias = [];

    for (let i = 0; i < arquivos.length; i++) {
        status.textContent =
            `Enviando imagem ${i + 1} de ${arquivos.length}...`;

        const midia = await enviarImagemGitHub(arquivos[i]);
        novasMidias.push(midia);
    }

    status.textContent = arquivos.length
        ? "Imagens enviadas para o GitHub!"
        : "";

    return novasMidias;
}

async function salvarProduto(event) {
    event.preventDefault();

    if (!sessaoAdmin) {
        alert("Faça login novamente.");
        return;
    }

    const botao = document.getElementById("btn-salvar-produto");
    const mensagem = document.getElementById("produto-admin-mensagem");

    botao.disabled = true;
    mensagem.textContent = "Preparando produto...";

    try {
        const id = document.getElementById("produto-admin-id").value;

        const produto = {
            codigo: document.getElementById("produto-admin-codigo").value.trim(),
            nome: document.getElementById("produto-admin-nome").value.trim(),
            descricao: document.getElementById("produto-admin-descricao").value.trim(),
            categoria: document.getElementById("produto-admin-categoria").value,
            preco_venda: Number(document.getElementById("produto-admin-preco").value),
            tamanhos: document.getElementById("produto-admin-tamanhos").value.trim(),
            grades_maximas: Number(document.getElementById("produto-admin-grades").value)
        };

        if (
            !produto.codigo ||
            !produto.nome ||
            !produto.tamanhos ||
            !produto.categoria ||
            !Number.isFinite(produto.preco_venda) ||
            produto.preco_venda < 0 ||
            !Number.isInteger(produto.grades_maximas) ||
            produto.grades_maximas < 1
        ) {
            throw new Error("Confira os campos obrigatórios do produto.");
        }

        // Preserva as imagens que já estavam cadastradas.
        const midias = [...midiasProdutoAtuais];

        // Envia as imagens novas para o GitHub.
        mensagem.textContent = "Enviando imagens...";

        produto.midias = await enviarImagensProduto(
            produto.codigo,
            midias
        );

        // Atualiza o campo visual com os caminhos confirmados.
        document.getElementById("produto-admin-midias").value =
            JSON.stringify(produto.midias, null, 2);

        // Salva o produto no Supabase.
        mensagem.textContent = "Salvando produto...";

        const acao = id ? "atualizar" : "criar";

        const { data, error } =
            await supabaseClient.functions.invoke(
                "gerenciar-produtos",
                {
                    body: {
                        acao,
                        id: id || null,
                        produto
                    }
                }
            );

        if (error) {
            let detalhe = error.message;

            try {
                const resposta = await error.context.json();
                detalhe = resposta.erro || detalhe;
            } catch {
                // Mantém a mensagem original.
            }

            throw new Error(detalhe);
        }

        if (!data?.sucesso) {
            throw new Error(
                data?.erro || "Não foi possível salvar o produto."
            );
        }

        mensagem.textContent = id
            ? "Produto alterado com sucesso!"
            : "Produto cadastrado com sucesso!";

        // Atualiza a lista e o catálogo.
        await carregarGestaoProdutos();
        await carregarProdutos();

        // Limpa somente depois da confirmação do cadastro.
        limparSelecaoImagensProduto();
        midiasProdutoAtuais = [];

        limparFormularioProduto();

        document.getElementById(
            "formulario-gestao-produtos"
        ).hidden = true;

    } catch (erro) {
        console.error("Erro ao salvar produto:", erro);

        mensagem.textContent =
            erro.message || "Não foi possível salvar o produto.";

    } finally {
        botao.disabled = false;
    }
}

async function alterarAtivoProduto(id, ativo) {
    const acao = ativo ? "ativar" : "desativar";

    if (!sessaoAdmin) {
        alert("Faça login novamente.");
        return;
    }

    if (!confirm(`Confirma ${acao} este produto?`)) {
        return;
    }

    try {
        const { data, error } = await supabaseClient.functions.invoke(
            "gerenciar-produtos",
            {
                body: {
                    acao: "alterar_status",
                    id,
                    ativo
                }
            }
        );

        if (error) {
            let detalhe = error.message;

            try {
                const resposta = await error.context.json();
                detalhe = resposta.erro || detalhe;
            } catch {
                // Mantém a mensagem original.
            }

            throw new Error(detalhe);
        }

        if (!data?.sucesso) {
            throw new Error(data?.erro || "Não foi possível alterar o produto.");
        }

        alert(`Produto ${ativo ? "ativado" : "desativado"} com sucesso!`);

        await carregarGestaoProdutos();
        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao alterar produto:", erro);
        alert("Não foi possível alterar o produto: " + erro.message);
    }
}

function cancelarEdicaoProduto() {
    limparFormularioProduto();

    document.getElementById("formulario-gestao-produtos").hidden = true;
}


function limparFormularioProduto() {

    const campos = [
        "produto-admin-id",
        "produto-admin-codigo",
        "produto-admin-nome",
        "produto-admin-descricao",
        "produto-admin-categoria",
        "produto-admin-preco",
        "produto-admin-tamanhos",
        "produto-admin-midias"
    ];

    campos.forEach(id => {
        const elemento = document.getElementById(id);

        if (elemento) {
            elemento.value = "";
        } else {
            console.warn("Campo não encontrado:", id);
        }
    });

    const grades = document.getElementById("produto-admin-grades");

    if (grades) {
        grades.value = "30";
    }

    midiasProdutoAtuais = [];

    limparSelecaoImagensProduto();

    const mensagem = document.getElementById("produto-admin-mensagem");

    if (mensagem) {
        mensagem.textContent = "";
    }
}

// ================================
// GESTÃO DE PEDIDOS
// ================================


async function abrirGestaoPedidos() {

    const painel = document.getElementById("painel-gestao-pedidos");
    const login = document.getElementById("login-gestao-pedidos");
    const conteudo = document.getElementById("conteudo-gestao-pedidos");

    painel.classList.add("active");

    document.body.style.overflow = "hidden";

    document.getElementById("login-gestao-senha").value = "";
    document.getElementById("login-gestao-mensagem").textContent = "";

    const logado = await validarAcessoAdminSalvo();

    if (logado) {

        login.hidden = true;
        conteudo.hidden = false;

        await carregarGestaoPedidos();

    } else {

        conteudo.hidden = true;
        login.hidden = false;

        sessaoAdmin = false;
    }
}

async function entrarGestaoPedidos(event) {

    event.preventDefault();

    const email = document.getElementById("login-gestao-email").value.trim();
    const senha = document.getElementById("login-gestao-senha").value;

    const mensagem = document.getElementById("login-gestao-mensagem");
    const botao = document.getElementById("btn-entrar-gestao");

    mensagem.textContent = "Validando acesso...";
    mensagem.style.color = "";
    botao.disabled = true;

    try {

        // 1. Autenticação no Supabase Auth.
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: senha
            });

        if (error || !data.session) {
            mensagem.textContent = "Usuário ou senha incorretos.";
            return;
        }

        // 2. Validação administrativa no servidor.
        const { data: resultado, error: erroFuncao } =
            await supabaseClient.functions.invoke(
                "listar-pedidos-analise"
            );

        if (erroFuncao || !resultado?.sucesso) {

            await supabaseClient.auth.signOut();

            sessaoAdmin = false;

            mensagem.textContent =
                "Usuário autenticado, mas sem autorização administrativa.";

            return;
        }

        // 3. Administrador autorizado.
        sessaoAdmin = true;

        registrarPreferenciaSessaoAdmin(
            document.getElementById("manter-conectado-gestao").checked
        );

        // 4. Carregar os pedidos.
        await carregarGestaoPedidos();

        // 5. Esconder login e liberar conteúdo.
        document.getElementById("login-gestao-pedidos").hidden = true;

        document.getElementById("conteudo-gestao-pedidos").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {

        console.error("Erro no login da Gestão de Pedidos:", erro);

        mensagem.textContent =
            "Não foi possível acessar. Tente novamente.";

    } finally {

        botao.disabled = false;
    }
}

async function sairGestaoPedidos() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Não foi possível encerrar a sessão.");
        console.error(error);
        return;
    }

    sessaoAdmin = false;

    document.getElementById("conteudo-gestao-pedidos").hidden = true;
    document.getElementById("login-gestao-pedidos").hidden = false;

    document.getElementById("login-gestao-email").value = "";
    document.getElementById("login-gestao-senha").value = "";
    document.getElementById("login-gestao-mensagem").textContent = "";
}

function fecharGestaoPedidos() {

    document.getElementById("painel-gestao-pedidos")
        .classList.remove("active");

    document.body.style.overflow = "";

    // Limpar os campos ao sair do gerenciador
    //document.getElementById("login-gestao-email").value = "";
    document.getElementById("login-gestao-senha").value = "";
    document.getElementById("login-gestao-mensagem").textContent = "";
}

function escaparTextoPedido(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

async function carregarGestaoPedidos() {

    const lista = document.getElementById("lista-gestao-pedidos");

    if (!lista) {
        throw new Error("Elemento lista-gestao-pedidos não encontrado.");
    }

    lista.innerHTML = "<p>Carregando pedidos...</p>";

    try {

        // Busca os pedidos no Supabase.
        await carregarPedidosSupabase();

        // Atualiza a apresentação dos pedidos.
        renderizarListaGestaoPedidos();

    } catch (erro) {

        console.error("Erro ao carregar pedidos:", erro);

        lista.innerHTML = `
            <p style="color:#b42318">
                Não foi possível carregar os pedidos.
            </p>
        `;

        throw erro;
    }
}

function renderizarListaGestaoPedidos() {
    const lista = document.getElementById("lista-gestao-pedidos");
    const resumo = document.getElementById("resumo-gestao-pedidos");
    const campo = document.getElementById("filtro-pedidos");

    if (!lista || !resumo) return;

    const pedidos = [...pedidosCache].sort(
        (a, b) => new Date(b.data) - new Date(a.data)
    );

    const abertos = pedidos.filter(p => p.status === "aberto").length;
    const realizados = pedidos.filter(p => p.status === "realizado").length;
    const cancelados = pedidos.filter(p => p.status === "cancelado").length;

    resumo.innerHTML = `
        <div class="resumo-pedidos">
            <p>Em aberto: <strong>${abertos}</strong></p>
            <p>Realizados: <strong>${realizados}</strong></p>
            <p>Cancelados: <strong>${cancelados}</strong></p>
        </div>`;

    const termo = (campo?.value || "").trim().toLowerCase();

    const filtrados = pedidos.filter(p => {
        const numero = String(p.numero || "").toLowerCase();
        const nome = String(p.clienteNome || "").toLowerCase();
        const telefone = String(p.clienteTelefone || "").toLowerCase();

        return numero.includes(termo) ||
            nome.includes(termo) ||
            telefone.includes(termo);
    });

    if (!filtrados.length) {
        lista.innerHTML =
            `<p class="analise-instrucao">Nenhum pedido encontrado.</p>`;
        return;
    }

    lista.innerHTML = filtrados.map(pedido => {
        const status = pedido.status || "sem status";

        const etiqueta = {
            aberto: "Pedido em aberto",
            realizado: "Venda realizada",
            cancelado: "Pedido cancelado"
        }[status] || status;

        const itens = (pedido.itens || []).map(item =>
            `${escaparTextoPedido(item.produto)} — ${escaparTextoPedido(item.cor || "Cor não informada")} (${item.quantidadePecas} peças)`
        ).join(" • ");

        const data = pedido.data
            ? new Date(pedido.data).toLocaleString("pt-BR")
            : "Data não informada";

        return `
            <article class="pedido-registro">

                <div class="pedido-registro-topo">
                    <strong>Pedido #${escaparTextoPedido(pedido.numero)}</strong>
                    <span>${escaparTextoPedido(etiqueta)}</span>
                </div>

                <small>${escaparTextoPedido(data)}</small>

                <p>
                    <strong>Cliente:</strong>
                    ${escaparTextoPedido(pedido.clienteNome)}
                </p>

                <p>
                    <strong>Telefone:</strong>
                    ${escaparTextoPedido(pedido.clienteTelefone)}
                </p>

                <p>${itens}</p>

                <strong>${dinheiro(pedido.total)}</strong>

                ${status === "aberto" ? `
                    <div class="acoes-pedido">
                        <button
                            type="button"
                            onclick="alterarStatusPedido('${escaparTextoPedido(pedido.id)}', 'realizado')">
                            Concluir pedido
                        </button>

                        <button
                            type="button"
                            onclick="alterarStatusPedido('${escaparTextoPedido(pedido.id)}', 'cancelado')">
                            Cancelar pedido
                        </button>
                    </div>
                ` : ""}

            </article>
        `;
    }).join("");
}


// Busca os pedidos e seus itens no banco central.

async function carregarPedidosSupabase() {

    // Consulta protegida pela Edge Function
    const { data, error } = await supabaseClient.functions.invoke(
        "listar-pedidos-analise"
    );

    if (error) {
        console.error("Erro ao consultar Edge Function:", error);
        throw error;
    }

    if (!data || !data.sucesso) {
        throw new Error(
            data?.erro || "Não foi possível carregar os pedidos."
        );
    }

    pedidosCache = (data.pedidos || []).map(p => ({

        id: p.id,
        idBanco: p.id,
        numero: p.numero,
        data: p.data_pedido,
        total: Number(p.total || 0),

        status: p.status || "",
        clienteId: p.cliente_id || null,
        clienteNome: p.cliente_nome || "",
        clienteTelefone: p.cliente_telefone || "",

        itens: (p.pedido_itens || []).map(i => ({
            id: i.id,
            produtoId: i.produto_id || null,
            produto: i.produto,
            cor: i.cor,
            tamanhos: i.grade,
            grades: Number(i.quantidade_grades || 0),
            pecasPorGrade: Number(i.pecas_por_grade || 0),
            quantidadePecas: Number(i.quantidade_pecas || 0),
            precoUnitario: Number(i.preco_unitario || 0),
            subtotal: Number(i.subtotal || 0)
        }))
    }));

    return pedidosCache;
}

function agregarProdutos(pedidos) {
    const mapa = new Map(produtos.map(produto => [
        produto.nome,
        {
            nome: produto.nome,
            pecas: 0,
            faturamento: 0
        }
    ]));

    pedidos.forEach(pedido => {
        pedido.itens.forEach(item => {
            const nome = item.produto;

            if (!mapa.has(nome)) {
                mapa.set(nome, {
                    nome,
                    pecas: 0,
                    faturamento: 0
                });
            }

            const registro = mapa.get(nome);

            registro.pecas += Number(item.quantidadePecas || 0);
            registro.faturamento += Number(item.subtotal || 0);
        });
    });

    return [...mapa.values()].sort((a, b) => b.pecas - a.pecas);
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function totalPecas(pedidos) {
    return pedidos.reduce((total, pedido) =>
        total + pedido.itens.reduce((soma, item) =>
            soma + Number(item.quantidadePecas || 0), 0
        ), 0);
}

function totalVendas(pedidos) {
    return pedidos.reduce((total, pedido) =>
        total + Number(pedido.total || 0), 0);
}

function agruparClientes(pedidos) {
    const mapa = new Map();

    pedidos.forEach(pedido => {
        const chave = pedido.clienteTelefone || pedido.clienteNome;
        if (!chave) return;

        if (!mapa.has(chave)) {
            mapa.set(chave, {
                nome: pedido.clienteNome || "Cliente",
                pedidos: 0,
                faturamento: 0,
                ultimaCompra: null,
                primeiraCompra: null
            });
        }

        const cliente = mapa.get(chave);
        const data = dataSemHorario(pedido.data);

        cliente.pedidos++;
        cliente.faturamento += Number(pedido.total || 0);

        if (data) {
            if (!cliente.ultimaCompra || data > cliente.ultimaCompra) {
                cliente.ultimaCompra = data;
            }

            if (!cliente.primeiraCompra || data < cliente.primeiraCompra) {
                cliente.primeiraCompra = data;
            }
        }
    });

    return [...mapa.values()];
}

function percentualVariacao(atual, anterior) {
    if (anterior === 0) {
        return atual > 0 ? null : 0;
    }

    return ((atual - anterior) / anterior) * 100;
}

function renderListaAnalise(titulo, itens) {
    if (!itens.length) return "<p>Nenhum resultado encontrado.</p>";

    return `
        <div class="ranking-produtos">
            <h4>${titulo}</h4>
            ${itens.map((item, index) => `
                <div class="ranking-linha">
                    <span>${index + 1}. ${escaparHTML(item.nome)}</span>
                    <strong>${escaparHTML(item.valor)}</strong>
                </div>
            `).join("")}
        </div>`;
}

function renderComparacao(pedidosAtuais, pedidosAnteriores) {
    const atual = totalVendas(pedidosAtuais);
    const anterior = totalVendas(pedidosAnteriores);
    const variacao = percentualVariacao(atual, anterior);

    let texto = "Não há histórico anterior suficiente para comparação.";

    if (anterior > 0) {
        texto = variacao > 0
            ? `Seu faturamento cresceu ${variacao.toFixed(1).replace(".", ",")}%.`
            : variacao < 0
                ? `Seu faturamento caiu ${Math.abs(variacao).toFixed(1).replace(".", ",")}%.`
                : "Seu faturamento permaneceu igual.";
    }

    return `
        <div class="resultado-destaque">
            <span>Comparação entre períodos equivalentes</span>
            <h3>${dinheiro(atual)}</h3>
            <p>Período anterior: ${dinheiro(anterior)}</p>
            <strong>${texto}</strong>
        </div>`;
}

function executarAnaliseExtra(tipo) {
    const resultado = document.getElementById("resultado-analise");
    const pedidos = pedidosNoPeriodo();
    const periodo = periodoTexto();

    const perguntas = [
        "faturamento", "quantidade", "ticket", "evolucao",
        "melhor-dia", "vendas-mensais", "preco-medio",
        "melhores-clientes", "clientes-recorrentes",
        "clientes-inativos", "ticket-cliente",
        "concentracao-clientes", "novos-clientes",
        "crescimento", "concentracao-produtos",
        "diagnostico", "comparacao", "produtos-sem-venda",
        "ranking-faturamento", "ranking-pecas", "categorias",
        "produtos-juntos", "oportunidade-clientes",
        "ticket-oportunidade", "oportunidade-produtos",
        "plano-30-dias", "prioridades", "risco-comercial"
    ];

    if (!perguntas.includes(tipo)) return false;

    if (!pedidos.length) {
        resultado.innerHTML = `
            <div class="resultado-vazio">
                <strong>Nenhuma venda finalizada encontrada.</strong>
                <p>Não existem vendas no período: ${periodo}.</p>
            </div>`;
        return true;
    }

    const faturamento = totalVendas(pedidos);
    const pecas = totalPecas(pedidos);
    const ticket = faturamento / pedidos.length;
    const produtosPeriodo = agregarProdutos(pedidos)
        .filter(item => item.pecas > 0);

    const intervalo = obterIntervaloComparacao();

    const anteriores = intervalo.valido
        ? filtrarPedidosPorDatas(
            pedidosCache,
            intervalo.anteriorInicio,
            intervalo.anteriorFim
        )
        : [];

    const vendasAnteriores = agregarProdutos(anteriores);

    const clientes = agruparClientes(pedidos)
        .sort((a, b) => b.faturamento - a.faturamento);

    const todosClientes = agruparClientes(pedidosFinalizados());

    const topProdutos = [...produtosPeriodo]
        .sort((a, b) => b.faturamento - a.faturamento);

    switch (tipo) {

        case "faturamento":
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Faturamento realizado</span>
                    <h3>${dinheiro(faturamento)}</h3>
                    <p>${pedidos.length} pedidos finalizados</p>
                    <small>${periodo}</small>
                    <p>Esse é o valor total registrado nas vendas concluídas.</p>
                </div>`;
            break;

        case "quantidade":
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Volume de vendas</span>
                    <h3>${pecas} peças</h3>
                    <p>${pedidos.length} pedidos finalizados</p>
                    <p>Essa é a quantidade efetivamente vendida no período.</p>
                </div>`;
            break;

        case "ticket":
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Ticket médio</span>
                    <h3>${dinheiro(ticket)}</h3>
                    <p>Faturamento dividido pela quantidade de pedidos.</p>
                    <p>Observe se esse valor está aumentando ou diminuindo
                    nas próximas comparações.</p>
                </div>`;
            break;

        case "preco-medio":
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Valor médio por peça</span>
                    <h3>${dinheiro(pecas ? faturamento / pecas : 0)}</h3>
                    <p>Faturamento dividido pela quantidade de peças.</p>
                </div>`;
            break;

        case "evolucao":
        case "comparacao":
            resultado.innerHTML = renderComparacao(pedidos, anteriores);
            break;

        case "melhor-dia": {
            const dias = new Map();

            pedidos.forEach(pedido => {
                const data = dataSemHorario(pedido.data);
                if (!data) return;

                const chave = data.toISOString().slice(0, 10);
                dias.set(chave, (dias.get(chave) || 0) +
                    Number(pedido.total || 0));
            });

            const ranking = [...dias.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([data, valor]) => ({
                    nome: formatarData(data),
                    valor: dinheiro(valor)
                }));

            resultado.innerHTML = renderListaAnalise(
                "Dias com maior faturamento", ranking
            );
            break;
        }

        case "vendas-mensais": {
            const meses = new Map();

            pedidos.forEach(pedido => {
                const data = dataSemHorario(pedido.data);
                if (!data) return;

                const chave = `${data.getFullYear()}-${String(
                    data.getMonth() + 1
                ).padStart(2, "0")}`;

                meses.set(chave, (meses.get(chave) || 0) +
                    Number(pedido.total || 0));
            });

            const ranking = [...meses.entries()]
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([mes, valor]) => ({
                    nome: mes.split("-").reverse().join("/"),
                    valor: dinheiro(valor)
                }));

            resultado.innerHTML = renderListaAnalise(
                "Faturamento por mês", ranking
            );
            break;
        }

        case "melhores-clientes":
        case "clientes-recorrentes":
        case "ticket-cliente": {
            let lista = clientes;

            if (tipo === "clientes-recorrentes") {
                lista = clientes.filter(c => c.pedidos > 1);
            }

            lista = lista.slice(0, 10).map(cliente => ({
                nome: `${cliente.nome} (${cliente.pedidos} pedidos)`,
                valor: tipo === "ticket-cliente"
                    ? dinheiro(cliente.faturamento / cliente.pedidos)
                    : dinheiro(cliente.faturamento)
            }));

            resultado.innerHTML = renderListaAnalise(
                "Desempenho dos clientes", lista
            );
            break;
        }

        case "clientes-inativos": {
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            const inativos = todosClientes
                .filter(c => c.ultimaCompra)
                .map(c => ({
                    nome: c.nome,
                    dias: Math.floor(
                        (hoje - c.ultimaCompra) / 86400000
                    )
                }))
                .filter(c => c.dias >= 30)
                .sort((a, b) => b.dias - a.dias)
                .slice(0, 10)
                .map(c => ({
                    nome: c.nome,
                    valor: `${c.dias} dias sem comprar`
                }));

            resultado.innerHTML = `
                <p>Clientes sem compras há pelo menos 30 dias,
                considerando todo o histórico disponível.</p>
                ${renderListaAnalise("Clientes para reativação", inativos)}`;
            break;
        }

        case "novos-clientes": {
            const periodo = obterPeriodoSelecionado();

            const novos = todosClientes.filter(c =>
                c.primeiraCompra &&
                c.primeiraCompra >= periodo.inicio &&
                c.primeiraCompra <= periodo.fim
            );

            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Novos clientes</span>
                    <h3>${novos.length}</h3>
                    <p>Clientes cuja primeira compra registrada ocorreu
                    no período selecionado.</p>
                </div>`;
            break;
        }

        case "concentracao-clientes": {
            const principais = clientes.slice(0, 5);
            const valor = principais.reduce(
                (s, c) => s + c.faturamento, 0
            );
            const percentual = faturamento
                ? valor / faturamento * 100
                : 0;

            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Concentração de faturamento</span>
                    <h3>${percentual.toFixed(1).replace(".", ",")}%</h3>
                    <p>Participação dos cinco maiores clientes no faturamento.</p>
                    <p>Quanto maior a concentração, maior a dependência
                    comercial desses compradores.</p>
                </div>`;
            break;
        }

        case "crescimento": {
            const mapaAnterior = new Map(
                vendasAnteriores.map(p => [p.nome, p])
            );

            const lista = produtosPeriodo.map(p => {
                const anterior = mapaAnterior.get(p.nome);
                const quantidadeAnterior = anterior?.pecas || 0;

                return {
                    nome: p.nome,
                    atual: p.pecas,
                    anterior: quantidadeAnterior,
                    diferenca: p.pecas - quantidadeAnterior
                };
            })
            .filter(p => p.diferenca > 0)
            .sort((a, b) => b.diferenca - a.diferenca)
            .slice(0, 10)
            .map(p => ({
                nome: p.nome,
                valor: `+${p.diferenca} peças`
            }));

            resultado.innerHTML = `
                ${anteriores.length
                    ? renderListaAnalise("Produtos em crescimento", lista)
                    : "<p>Não há histórico anterior suficiente para comparar.</p>"}`;
            break;
        }

        case "concentracao-produtos": {
            const principais = [...produtosPeriodo]
                .sort((a, b) => b.faturamento - a.faturamento)
                .slice(0, 5);

            const valor = principais.reduce(
                (s, p) => s + p.faturamento, 0
            );

            const percentual = faturamento
                ? valor / faturamento * 100
                : 0;

            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Concentração de vendas</span>
                    <h3>${percentual.toFixed(1).replace(".", ",")}%</h3>
                    <p>Participação dos cinco produtos de maior faturamento.</p>
                    <p>Uma concentração elevada merece atenção para
                    diversificar as vendas.</p>
                </div>`;
            break;
        }

        case "diagnostico": {
            const anterior = totalVendas(anteriores);
            const variacao = percentualVariacao(faturamento, anterior);

            const concentracao = topProdutos.slice(0, 5)
                .reduce((s, p) => s + p.faturamento, 0);

            const participacao = faturamento
                ? concentracao / faturamento * 100
                : 0;

            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Diagnóstico comercial</span>
                    <h3>${dinheiro(faturamento)}</h3>
                    <p>${pecas} peças vendidas em ${pedidos.length} pedidos.</p>
                    <p>Ticket médio: ${dinheiro(ticket)}</p>
                    <p>Participação dos cinco maiores produtos:
                    ${participacao.toFixed(1).replace(".", ",")}%</p>
                    <p>${anterior > 0
                        ? `Variação do faturamento: ${variacao.toFixed(1).replace(".", ",")}%`
                        : "Ainda não há histórico anterior suficiente."}</p>
                </div>
                <p><strong>Orientação:</strong> acompanhe a evolução do
                faturamento, a concentração de produtos e a frequência
                de compras dos clientes.</p>`;
            break;
        }

        case "produtos-sem-venda": {
            const vendidos = new Set(
                produtosPeriodo.map(p => p.nome.toLowerCase())
            );

            const semVenda = produtos
                .filter(p => !vendidos.has(p.nome.toLowerCase()))
                .map(p => ({
                    nome: p.nome,
                    valor: "Nenhuma venda no período"
                }));

            resultado.innerHTML = `
                <p>Produtos cadastrados que não tiveram vendas
                registradas no período. Isso não significa que estejam
                parados em estoque.</p>
                ${renderListaAnalise("Produtos sem vendas", semVenda)}`;
            break;
        }

        case "ranking-faturamento":
        case "ranking-pecas": {
            const lista = [...produtosPeriodo]
                .sort((a, b) => tipo === "ranking-faturamento"
                    ? b.faturamento - a.faturamento
                    : b.pecas - a.pecas)
                .map(p => ({
                    nome: p.nome,
                    valor: tipo === "ranking-faturamento"
                        ? dinheiro(p.faturamento)
                        : `${p.pecas} peças`
                }));

            resultado.innerHTML = renderListaAnalise(
                "Ranking de produtos", lista
            );
            break;
        }

        case "categorias": {
            const mapa = new Map();

            pedidos.forEach(pedido => pedido.itens.forEach(item => {
                const produto = produtos.find(p =>
                    p.nome === item.produto
                );

                const categoria = produto
                    ? categoriaProduto(produto)
                    : "Outros";

                mapa.set(categoria, (mapa.get(categoria) || 0) +
                    Number(item.subtotal || 0));
            }));

            const lista = [...mapa.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([nome, valor]) => ({
                    nome,
                    valor: dinheiro(valor)
                }));

            resultado.innerHTML = renderListaAnalise(
                "Faturamento por categoria", lista
            );
            break;
        }

        case "produtos-juntos": {
            const pares = new Map();

            pedidos.forEach(pedido => {
                const nomes = [...new Set(
                    pedido.itens.map(i => i.produto).filter(Boolean)
                )].sort();

                for (let i = 0; i < nomes.length; i++) {
                    for (let j = i + 1; j < nomes.length; j++) {
                        const chave = `${nomes[i]} + ${nomes[j]}`;
                        pares.set(chave, (pares.get(chave) || 0) + 1);
                    }
                }
            });

            const lista = [...pares.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([nome, quantidade]) => ({
                    nome,
                    valor: `${quantidade} pedidos juntos`
                }));

            resultado.innerHTML = `
                <p>Combinações de produtos que apareceram no mesmo pedido.</p>
                ${renderListaAnalise("Produtos comprados juntos", lista)}`;
            break;
        }

        case "oportunidade-clientes": {
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            const lista = todosClientes
                .filter(c => c.ultimaCompra)
                .map(c => ({
                    nome: c.nome,
                    dias: Math.floor(
                        (hoje - c.ultimaCompra) / 86400000
                    )
                }))
                .filter(c => c.dias >= 30 && c.dias <= 90)
                .sort((a, b) => b.dias - a.dias)
                .slice(0, 10)
                .map(c => ({
                    nome: c.nome,
                    valor: `${c.dias} dias sem comprar`
                }));

            resultado.innerHTML = renderListaAnalise(
                "Clientes para possível recompra", lista
            );
            break;
        }

        case "ticket-oportunidade":
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Ticket médio atual</span>
                    <h3>${dinheiro(ticket)}</h3>
                    <p>Oportunidade: oferecer produtos complementares
                    e apresentar combinações de itens que já aparecem
                    juntos nos pedidos.</p>
                    <p>Não é possível afirmar quanto o ticket pode crescer
                    sem uma meta comercial definida.</p>
                </div>`;
            break;

        case "oportunidade-produtos":
            resultado.innerHTML = `
                ${renderListaAnalise(
                    "Produtos que merecem atenção na divulgação",
                    topProdutos.slice(0, 5).map(p => ({
                        nome: p.nome,
                        valor: `${p.pecas} peças vendidas`
                    }))
                )}
                <p>Priorize a divulgação dos produtos que já demonstraram
                procura nas vendas realizadas.</p>`;
            break;

        case "plano-30-dias":
        case "prioridades":
        case "risco-comercial": {
            const anterior = totalVendas(anteriores);
            const variacao = percentualVariacao(faturamento, anterior);

            const maiorProduto = topProdutos[0];
            const maiorCliente = clientes[0];

            const acoes = [];

            if (variacao !== null && anterior > 0 && variacao < 0) {
                acoes.push("Investigue a queda de faturamento e os produtos responsáveis.");
            }

            if (maiorProduto) {
                acoes.push(`Acompanhe o desempenho e a reposição de ${maiorProduto.nome}.`);
            }

            if (maiorCliente) {
                acoes.push(`Mantenha relacionamento comercial com seus principais clientes, como ${maiorCliente.nome}.`);
            }

            acoes.push("Trabalhe a recompra de clientes que estão há mais tempo sem comprar.");
            acoes.push("Acompanhe semanalmente o faturamento e a quantidade de peças vendidas.");

            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Plano de ação comercial</span>
                    <h3>Próximos passos</h3>
                    <p>Baseado nas vendas finalizadas de ${periodo}.</p>
                </div>
                ${renderListaAnalise(
                    "Ações recomendadas",
                    acoes.map(acao => ({
                        nome: acao,
                        valor: "Ação"
                    }))
                )}`;
            break;
        }
    }

    return true;
}


function executarAnalise(tipo) {
    const pedidos = pedidosNoPeriodo();
    const resultado = document.getElementById("resultado-analise");
    const agregados = agregarProdutos(pedidos);
    const periodo = periodoTexto();

    if (executarAnaliseExtra(tipo)) {
        return;
    }

    if (pedidos.length === 0 && tipo !== "queda") {
        resultado.innerHTML = `
            <div class="resultado-vazio">
                <strong>Nenhuma venda encontrada.</strong>
                <p>Não existem pedidos no período selecionado.</p>
            </div>`;
        return;
    }

    // 1. CAMPEÕES DE VENDA
    if (tipo === "campeoes") {
        const campeoes = [...agregados]
            .filter(item => item.pecas > 0)
            .sort((a, b) => b.pecas - a.pecas);

        if (!campeoes.length) {
            resultado.innerHTML = "<p>Nenhuma peça vendida no período.</p>";
            return;
        }

        const item = campeoes[0];

        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Seu campeão de vendas</span>
                <h3>${item.nome}</h3>
                <strong>${item.pecas} peças vendidas</strong>
                <p>Faturamento: ${dinheiro(item.faturamento)}</p>
                <small>Período: ${periodo}</small>
                <p><strong>Orientação:</strong> acompanhe a procura por este produto
                e avalie manter estoque suficiente para não perder vendas.</p>
            </div>
            ${renderRanking(campeoes)}`;
        return;
    }

    // 2. PRODUTOS PERDENDO VENDAS
    if (tipo === "queda") {
        const intervalo = obterIntervaloComparacao();

        if (!intervalo.valido) {
            resultado.innerHTML = `
                <div class="resultado-vazio">
                    <strong>Período inválido.</strong>
                    <p>A data inicial não pode ser posterior à data final.</p>
                </div>`;
            return;
        }

        const pedidosAtuais = filtrarPedidosPorDatas(
            pedidosCache,
            intervalo.inicio,
            intervalo.fim
        );

        const pedidosAnteriores = filtrarPedidosPorDatas(
            pedidosCache,
            intervalo.anteriorInicio,
            intervalo.anteriorFim
        );

        const vendasAtuais = agregarProdutos(pedidosAtuais);
        const vendasAnteriores = agregarProdutos(pedidosAnteriores);

        const mapaAnterior = new Map(
            vendasAnteriores.map(item => [item.nome, item])
        );

        const emQueda = vendasAtuais
            .map(item => {
                const anterior = mapaAnterior.get(item.nome);
                const pecasAntes = anterior ? anterior.pecas : 0;
                const diferenca = item.pecas - pecasAntes;

                return {
                    ...item,
                    pecasAntes,
                    diferenca,
                    percentual: pecasAntes > 0
                        ? ((diferenca / pecasAntes) * 100)
                        : null
                };
            })
            .filter(item => item.pecasAntes > 0 && item.diferenca < 0)
            .sort((a, b) => a.diferenca - b.diferenca);

        if (!pedidosAnteriores.length) {
            resultado.innerHTML = `
                <div class="resultado-vazio">
                    <strong>Não há histórico anterior suficiente.</strong>
                    <p>Precisamos de vendas no período anterior para identificar
                    quais produtos estão perdendo vendas.</p>
                </div>`;
            return;
        }

        if (!emQueda.length) {
            resultado.innerHTML = `
                <div class="resultado-destaque">
                    <span>Comparação de vendas</span>
                    <h3>Nenhuma queda identificada</h3>
                    <p>Não encontramos produtos com redução de peças vendidas
                    em relação ao período anterior.</p>
                </div>`;
            return;
        }

        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Produtos que merecem atenção</span>
                <h3>${emQueda.length} produto(s) em queda</h3>
                <p>Comparação entre os dois períodos de mesma duração.</p>
                <small>
                    Atual: ${formatarData(intervalo.inicio)} até ${formatarData(intervalo.fim)}<br>
                    Anterior: ${formatarData(intervalo.anteriorInicio)} até ${formatarData(intervalo.anteriorFim)}
                </small>
            </div>
            <div class="ranking-produtos">
                ${emQueda.map(item => `
                    <div class="ranking-linha">
                        <span>
                            <strong>${item.nome}</strong><br>
                            <small>${item.pecasAntes} para ${item.pecas} peças</small>
                        </span>
                        <strong>${item.percentual.toFixed(1).replace(".", ",")}%</strong>
                    </div>
                `).join("")}
            </div>
            <p><strong>Orientação:</strong> avalie preço, divulgação, procura
            e disponibilidade desses produtos antes de investir mais neles.</p>`;
        return;
    }

    // 3. COMO VENDER MAIS PARA OS CLIENTES
    if (tipo === "clientes") {
        const mapaClientes = new Map();

        pedidos.forEach(pedido => {
            const telefone = pedido.clienteTelefone || "";
            const nome = pedido.clienteNome || "";

            // Sem telefone ou nome não é possível identificar o cliente.
            const identificador = telefone || nome;

            if (!identificador) return;

            if (!mapaClientes.has(identificador)) {
                mapaClientes.set(identificador, {
                    nome: nome || "Cliente",
                    pedidos: 0,
                    faturamento: 0
                });
            }

            const cliente = mapaClientes.get(identificador);
            cliente.pedidos++;
            cliente.faturamento += Number(pedido.total || 0);
        });

        const clientes = [...mapaClientes.values()]
            .sort((a, b) => b.faturamento - a.faturamento);

        if (!clientes.length) {
            resultado.innerHTML = `
                <div class="resultado-vazio">
                    <strong>Dados dos clientes não disponíveis.</strong>
                    <p>Precisamos carregar nome e telefone dos clientes
                    junto com os pedidos para gerar essa análise.</p>
                </div>`;
            return;
        }

        const recorrentes = clientes.filter(cliente => cliente.pedidos > 1);
        const faturamentoClientes = clientes.reduce(
            (total, cliente) => total + cliente.faturamento, 0
        );

        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Oportunidade de relacionamento</span>
                <h3>${clientes.length} clientes identificados</h3>
                <strong>${recorrentes.length} clientes fizeram mais de um pedido</strong>
                <p>Faturamento desses clientes: ${dinheiro(faturamentoClientes)}</p>
                <small>Período: ${periodo}</small>
            </div>
            <p><strong>O que fazer:</strong> priorize o relacionamento com quem
            já comprou mais de uma vez. Apresente novidades, reposições e
            ofertas relacionadas aos produtos que costumam comprar.</p>
            <div class="ranking-produtos">
                <h4>Clientes com maior faturamento</h4>
                ${clientes.slice(0, 5).map(cliente => `
                    <div class="ranking-linha">
                        <span>${cliente.nome} (${cliente.pedidos} pedidos)</span>
                        <strong>${dinheiro(cliente.faturamento)}</strong>
                    </div>
                `).join("")}
            </div>`;
        return;
    }

    // 4. ONDE INVESTIR
    if (tipo === "investimento") {
        const maisVendidos = agregados
            .filter(item => item.pecas > 0)
            .sort((a, b) => b.pecas - a.pecas);

        if (!maisVendidos.length) {
            resultado.innerHTML = "<p>Não há vendas suficientes para sugerir investimentos.</p>";
            return;
        }

        const item = maisVendidos[0];

        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Principal candidato a investimento</span>
                <h3>${item.nome}</h3>
                <strong>${item.pecas} peças vendidas</strong>
                <p>Faturamento: ${dinheiro(item.faturamento)}</p>
                <small>Período: ${periodo}</small>
            </div>
            <p>Este produto apresentou a maior saída no período analisado.</p>
            <p><strong>Antes de aumentar a compra ou produção:</strong>
            confira o estoque disponível, o custo, a margem de lucro e
            a velocidade de reposição.</p>
            <p><em>Importante: esta é uma indicação baseada nas vendas.
            O painel ainda não está cruzando esses dados com o estoque atual.</em></p>
            ${renderRanking(maisVendidos)}`;
        return;
    }

    // 5. O QUE FAZER AGORA
    if (tipo === "recomendacoes") {
        const vendidos = agregados
            .filter(item => item.pecas > 0)
            .sort((a, b) => b.pecas - a.pecas);

        const totalPecas = vendidos.reduce(
            (total, item) => total + item.pecas, 0
        );

        const totalFaturamento = vendidos.reduce(
            (total, item) => total + item.faturamento, 0
        );

        const totalPedidos = pedidos.length;
        const campeao = vendidos[0];

        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Resumo do negócio</span>
                <h3>Seu panorama de vendas</h3>
                <strong>${totalPecas} peças vendidas</strong>
                <p>Faturamento: ${dinheiro(totalFaturamento)}</p>
                <p>Pedidos: ${totalPedidos}</p>
                <small>Período: ${periodo}</small>
            </div>
            <div class="ranking-produtos">
                <h4>Minhas recomendações</h4>
                ${campeao ? `
                    <div class="ranking-linha">
                        <span>1. Acompanhe o campeão: ${campeao.nome}</span>
                        <strong>${campeao.pecas} peças</strong>
                    </div>` : ""}
                <div class="ranking-linha">
                    <span>2. Trabalhe a recompra dos clientes existentes.</span>
                </div>
                <div class="ranking-linha">
                    <span>3. Confira o estoque dos produtos mais vendidos.</span>
                </div>
                <div class="ranking-linha">
                    <span>4. Analise os produtos com queda de vendas.</span>
                </div>
                <div class="ranking-linha">
                    <span>5. Registre os custos para acompanhar a margem de lucro.</span>
                </div>
            </div>`;
        return;
    }
}

function dataSemHorario(valor) {
    const partes = String(valor).substring(0, 10).split("-");

    if (partes.length !== 3) return null;

    return new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        Number(partes[2])
    );
}

function filtrarPedidosPorDatas(pedidos, inicio, fim) {
    return pedidos.filter(pedido => {
        const data = dataSemHorario(pedido.data);

        if (!data) return false;

        return data >= inicio && data <= fim;
    });
}


function normalizarStatus(status) {
    return String(status || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// Somente vendas efetivamente finalizadas.

function pedidosFinalizados() {

    const statusValidos = [
        "realizado",
        "realizada",

        // Compatibilidade com registros antigos
        "finalizado",
        "finalizada",
        "concluido",
        "concluida",
        "completed"
    ];

    return pedidosCache.filter(pedido =>
        statusValidos.includes(
            normalizarStatus(pedido.status)
        )
    );
}

function subtrairMeses(data, meses) {
    const resultado = new Date(data);
    const diaOriginal = resultado.getDate();

    resultado.setDate(1);
    resultado.setMonth(resultado.getMonth() - meses);

    const ultimoDia = new Date(
        resultado.getFullYear(),
        resultado.getMonth() + 1,
        0
    ).getDate();

    resultado.setDate(Math.min(diaOriginal, ultimoDia));
    resultado.setHours(0, 0, 0, 0);

    return resultado;
}

function obterPeriodoSelecionado() {
    const tipo = document.getElementById("filtro-periodo")?.value || "30";

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let inicio = new Date(hoje);
    const fim = new Date(hoje);

    if (tipo === "30") {
        inicio.setDate(inicio.getDate() - 29);
    } else if (tipo === "90") {
        inicio.setDate(inicio.getDate() - 89);
    } else if (tipo === "6m") {
        inicio = subtrairMeses(hoje, 6);
        //inicio.setDate(inicio.getDate() + 1);
    } else if (tipo === "12m") {
        inicio = subtrairMeses(hoje, 12);
        //inicio.setDate(inicio.getDate() + 1);
    } else {
        const inicioInput = document.getElementById("filtro-inicio").value;
        const fimInput = document.getElementById("filtro-fim").value;

        inicio = inicioInput
            ? dataSemHorario(inicioInput)
            : null;

        const fimPersonalizado = fimInput
            ? dataSemHorario(fimInput)
            : null;

        if (!inicio || !fimPersonalizado || inicio > fimPersonalizado) {
            return { valido: false };
        }

        return {
            valido: true,
            inicio,
            fim: fimPersonalizado,
            tipo
        };
    }

    return { valido: true, inicio, fim, tipo };
}

function pedidosNoPeriodo() {
    const periodo = obterPeriodoSelecionado();

    if (!periodo.valido) return [];

    return filtrarPedidosPorDatas(
        pedidosFinalizados(),
        periodo.inicio,
        periodo.fim
    );
}


function filtrarPedidosPorDatas(pedidos, inicio, fim) {
    return pedidos.filter(pedido => {

        const status = normalizarStatus(pedido.status);

        if (![
            "realizado",
            "realizada",

            // Compatibilidade com registros antigos
            "finalizado",
            "finalizada",
            "concluido",
            "concluida",
            "completed"
        ].includes(status)) {
            return false;
        }

        const data = dataSemHorario(pedido.data);

        return data && data >= inicio && data <= fim;
    });
}

function obterIntervaloComparacao() {
    const periodo = obterPeriodoSelecionado();

    if (!periodo.valido) return { valido: false };

    const dias = Math.round(
        (periodo.fim - periodo.inicio) / 86400000
    ) + 1;

    const anteriorFim = new Date(periodo.inicio);
    anteriorFim.setDate(anteriorFim.getDate() - 1);

    const anteriorInicio = new Date(anteriorFim);
    anteriorInicio.setDate(anteriorInicio.getDate() - dias + 1);

    return {
        valido: true,
        inicio: periodo.inicio,
        fim: periodo.fim,
        anteriorInicio,
        anteriorFim
    };
}

function periodoTexto() {
    const periodo = obterPeriodoSelecionado();

    if (!periodo.valido) return "Período inválido";

    return `${formatarData(periodo.inicio)} até ${formatarData(periodo.fim)}`;
}

function alterarPeriodoAnalise() {
    const tipo = document.getElementById("filtro-periodo").value;

    document.getElementById("filtros-personalizados").hidden =
        tipo !== "personalizado";

    limparResultadoAnalise();
}

function aplicarPeriodoPersonalizado() {
    const periodo = obterPeriodoSelecionado();

    if (!periodo.valido) {
        alert("Informe uma data inicial e uma data final válidas.");
        return;
    }

    limparResultadoAnalise();
}


function formatarData(valor) {
    if (!valor) return "";

    const data = valor instanceof Date
        ? valor
        : new Date(`${valor}T12:00:00`);

    if (isNaN(data.getTime())) return "Data inválida";

    return data.toLocaleDateString("pt-BR");
}

function renderRanking(itens) {
    if (!itens.length) return "";

    return `
        <div class="ranking-produtos">
            <h4>Desempenho dos produtos</h4>
            ${itens.map((item, index) => `
                <div class="ranking-linha">
                    <span>${index + 1}. ${item.nome}</span>
                    <strong>${item.pecas} peças</strong>
                </div>`).join("")}
        </div>`;
}

// ================================
// LISTAGEM DE PEDIDOS DO SUPABASE
// ================================

async function atualizarListaPedidos() {
    const container = document.getElementById("lista-pedidos");
    const total = document.getElementById("total-pedidos-local");

    if (!sessaoAdmin) {
        container.innerHTML = "";
        total.textContent = "Aguardando login";
        return;
    }

    container.innerHTML =
        `<p class="analise-instrucao">Carregando pedidos do banco de dados...</p>`;

    try {
        await carregarPedidosSupabase();

        const pedidos = [...pedidosCache].sort(
            (a, b) => new Date(b.data) - new Date(a.data)
        );

        total.textContent = `${pedidos.length} pedidos registrados no banco de dados`;

        if (!pedidos.length) {
            container.innerHTML =
                `<p class="analise-instrucao">Ainda não existem pedidos registrados no banco.</p>`;
            return;
        }

        container.innerHTML = pedidos.map(pedido => `
            <article class="pedido-registro">
                <div class="pedido-registro-topo">
                    <strong>Pedido #${pedido.numero}</strong>
                    <span class="pedido-concluido">Venda concluída</span>
                </div>
                <small>${new Date(pedido.data).toLocaleString("pt-BR")}</small>
                <p>
                    ${pedido.itens.map(item =>
                        `${item.produto} — ${item.cor || "Cor não informada"} (${item.quantidadePecas} peças)`
                    ).join(" • ")}
                </p>
                <strong>${dinheiro(pedido.total)}</strong>
            </article>
        `).join("");

    } catch (erro) {
        console.error("Erro ao carregar pedidos:", erro);

        total.textContent = "Erro na consulta";

        container.innerHTML = `
            <div class="resultado-vazio">
                <strong>Não foi possível consultar os pedidos.</strong>
                <p>Verifique sua conexão, seu login e as permissões do Supabase.</p>
            </div>`;
    }
}

// ================================
// EXPORTAR BACKUP
// ================================

function exportarPedidos() {
    if (!sessaoAdmin) {
        alert("Entre no painel administrativo para exportar os pedidos.");
        return;
    }

    const dados = obterPedidos();

    const blob = new Blob(
        [JSON.stringify(dados, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `joker-jeans-pedidos-${new Date().toISOString().slice(0, 10)}.json`;

    link.click();

    URL.revokeObjectURL(url);
}

async function sairGestaoPedidos() {
    try {
        await supabaseClient.auth.signOut();

        sessaoAdmin = false;

        document.getElementById("conteudo-gestao-pedidos").hidden = true;
        document.getElementById("login-gestao-pedidos").hidden = false;

        document.getElementById("btn-sair-gestao").hidden = true;

        document.getElementById("login-gestao-senha").value = "";
        document.getElementById("login-gestao-mensagem").textContent = "";

    } catch (erro) {
        console.error("Erro ao sair da Gestão de Pedidos:", erro);
        alert("Não foi possível encerrar a sessão.");
    }
}

// ================================
// IMPORTAR BACKUP PARA O SUPABASE
// ================================

async function importarPedidos(event) {
    const arquivo = event.target.files[0];

    if (!arquivo) return;

    if (!sessaoAdmin) {
        alert("Entre no painel administrativo para importar pedidos.");
        event.target.value = "";
        return;
    }

    try {
        const texto = await arquivo.text();
        const importados = JSON.parse(texto);

        if (!Array.isArray(importados)) {
            throw new Error("Formato inválido.");
        }

        await carregarPedidosSupabase();

        const numerosExistentes = new Set(
            pedidosCache.map(p => String(p.numero))
        );

        let importadosComSucesso = 0;
        let ignorados = 0;

        for (const pedido of importados) {
            if (!pedido || !Array.isArray(pedido.itens) || pedido.itens.length === 0) {
                ignorados++;
                continue;
            }

            const numero = String(pedido.numero || pedido.id || "");

            if (!numero || numerosExistentes.has(numero)) {
                ignorados++;
                continue;
            }

            const novoPedido = {
                numero,
                data: pedido.data || pedido.data_pedido || new Date().toISOString(),
                total: Number(pedido.total || 0),
                itens: pedido.itens.map(item => ({
                    produto: item.produto || item.nome || "Produto não identificado",
                    cor: item.cor || "Não informada",
                    tamanhos: item.tamanhos || item.grade || "",
                    grades: Number(item.grades || item.quantidade_grades || 0),
                    pecasPorGrade: Number(item.pecasPorGrade || item.pecas_por_grade || 0),
                    quantidadePecas: Number(item.quantidadePecas || item.quantidade_pecas || 0),
                    precoUnitario: Number(item.precoUnitario || item.preco_unitario || 0),
                    subtotal: Number(item.subtotal || 0)
                }))
            };

            if (!novoPedido.total) {
                novoPedido.total = novoPedido.itens.reduce(
                    (soma, item) => soma + item.subtotal,
                    0
                );
            }

            await registrarPedidoNoSupabase(novoPedido);

            numerosExistentes.add(numero);
            importadosComSucesso++;
        }

        await atualizarListaPedidos();
        limparResultadoAnalise();

        alert(
            `Importação concluída!\n\n` +
            `Pedidos importados: ${importadosComSucesso}\n` +
            `Pedidos ignorados: ${ignorados}`
        );

    } catch (erro) {
        console.error("Erro na importação:", erro);

        alert(
            "Não foi possível importar o backup.\n" +
            "Verifique o arquivo e as permissões do Supabase."
        );

    } finally {
        event.target.value = "";
    }
}


async function alterarStatusPedido(id, novoStatus) {
    const statusPermitidos = ["realizado", "cancelado"];

    if (!statusPermitidos.includes(novoStatus)) {
        alert("Status informado inválido.");
        return;
    }

    const mensagem = novoStatus === "realizado"
        ? "Confirma que este pedido foi realizado?"
        : "Confirma o cancelamento deste pedido?";

    if (!confirm(mensagem)) {
        return;
    }

    try {
        const { data, error } = await supabaseClient.functions.invoke(
            "alterar-status-pedido",
            {
                body: {
                    pedido_id: id,
                    novo_status: novoStatus
                }
            }
        );

        if (error) {
            throw error;
        }

        if (!data || !data.sucesso) {
            throw new Error(data?.erro || "Não foi possível alterar o pedido.");
        }

        alert("Status do pedido atualizado com sucesso!");

        await carregarGestaoPedidos();

    } catch (erro) {
        console.error("Erro ao alterar status do pedido:", erro);
        alert(erro.message || "Erro ao alterar o status do pedido.");
    }
}

// ================================
// INICIALIZAÇÃO
// ================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener(
        "submit",
        entrarPainelAnalise
    );
}

const btnSair = document.getElementById("btn-sair-analise");

if (btnSair) {
    btnSair.addEventListener(
        "click",
        sairPainelAnalise
    );
}

async function carregarProdutos() {
    const grid = document.getElementById("produtos-grid");

    try {
        grid.innerHTML = "<p>Carregando produtos...</p>";

        const { data, error } = await supabaseClient
        .from("produtos")
        .select(`
            id,
            codigo,
            nome,
            descricao,
            categoria,
            preco_venda,
            midias,
            tamanhos,
            grades_maximas,
            ativo
        `)
        .order("codigo");

        if (error) throw error;

        produtos = data.map(item => ({
            produtoId: item.id,
            codigo: item.codigo,
            nome: item.nome,
            descricao: item.descricao,
            categoria: item.categoria,
            preco: Number(item.preco_venda).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            }),
            precoNumerico: Number(item.preco_venda),
            midias: item.midias || [],
            tamanhos: item.tamanhos,
            grades: Array.from(
                { length: item.grades_maximas },
                (_, i) => `${i + 1}`
            )
        }));

        renderProdutos();

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);

        grid.innerHTML = `
            <p>Não foi possível carregar os produtos.
            Tente novamente mais tarde.</p>
        `;
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        console.log("DOM carregado. Iniciando catálogo...");
        init();
    });
} else {
    console.log("Iniciando catálogo...");
    init();
}

