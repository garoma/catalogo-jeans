// CONFIGURAÇÃO
const WHATSAPP_NUMERO = '5581991257099';

// Conexão com o Supabase (chave publishable: pode ficar no frontend).
const SUPABASE_URL = 'https://oyifkuyoamelxyowkjgj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_vv0VFXkuXlcxozVnGtSMNw_xW40qv3r';
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// PRODUTOS
const produtos = [
    {
        nome: "Colete de Manga",
        descricao: "Colete jeans feminino de manga curta, moderno e elegante. Perfeito para compor looks casuais e estilosos em diversas ocasiões. Confortável, versátil e fácil de combinar com shorts, saias ou calças, trazendo um toque fashion ao visual.",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto7-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto7-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto7-3.jpeg"},
            {tipo: "img", src: "images/produtos/produto8-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto8-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto8-3.jpeg"}
        ],
        tamanhos: "P, M, G, GG",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Mon",
        descricao: "Calça jeans moderna com cintura alta que valoriza a silhueta e proporciona um caimento elegante. Confeccionada em jeans azul escuro, é versátil e fácil de combinar, perfeita para looks casuais ou mais sofisticados com muito conforto e estilo. 👖✨",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto9-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto9-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto9-3.jpeg"},
            {tipo: "img", src: "images/produtos/produto10-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto10-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto10-3.jpeg"}
        ],
        tamanhos: "34, 36, 38, 40, 42, 44",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Skinny",
        descricao: "Calça jeans skinny feminina com modelagem que valoriza a silhueta, oferecendo um caimento perfeito ao corpo. Confeccionada em jeans de alta qualidade, possui toque macio, excelente elasticidade e conforto para o uso diário.",
        preco: "R$ 28,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto1-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto1-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto1-3.jpeg"},
            {tipo: "img", src: "images/produtos/produto2-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto2-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto2-3.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Saia Jeans Curta",
        descricao: "Saia jeans feminina curta com modelagem moderna e caimento impecável, ideal para valorizar a silhueta com conforto e estilo. Confeccionada em jeans de alta qualidade, possui estrutura firme, toque macio e excelente durabilidade.",
        preco: "R$ 20,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto3-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto3-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto4-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto4-2.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Pantalona de Elástico",
        descricao: "Calça jeans feminina wide leg com modelagem moderna e caimento impecável. Possui cintura média/alta que valoriza a silhueta e pernas amplas que garantem conforto e estilo. Confeccionada em jeans de alta qualidade, ideal para compor looks casuais ou fashionistas.",
        preco: "R$ 30,00",
        midias: [{tipo: "video", src: "images/videos/produto1.mp4"}],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Wide Leg",
        descricao: "Calça jeans wide leg com excelente caimento traseiro, valorizando o quadril e garantindo ajuste perfeito. Modelagem moderna com acabamento de qualidade, ideal para quem busca estilo aliado ao conforto.",
        preco: "R$ 35,00",
        midias: 
            [{tipo: "video", src: "images/videos/produto2.mp4"},
            [{tipo: "video", src: "images/videos/produto3.mp4"}],
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Short Meia Cocha Feminino",
        descricao: "Short jeans feminino com modelagem justa e confortável, ideal para looks modernos e sensuais. Confeccionado em jeans de qualidade, valoriza as curvas sem perder o conforto.",
        preco: "R$ 22,00",
        midias: [{tipo: "video", src: "images/videos/produto4.mp4"}],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Flare",
        descricao: "Calça jeans feminina flare, com modelagem que alonga a silhueta e proporciona um visual elegante. Possui cintura média/alta e acabamento impecável, ideal para quem busca sofisticação no dia a dia.",
        preco: "R$ 28,00",
        midias: [
            { tipo: "video", src: "images/videos/produto5.mp4" },
            { tipo: "video", src: "images/videos/produto6.mp4" }
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
];

let carrinho = [];
let currentProduct = null;
let modalPosition = 0;
let categoriaAtual = "Todos";

const CHAVE_PEDIDOS = "joker_pedidos_v1";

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
    const nome = produto.nome.toLowerCase();
    if (nome.includes("colete")) return "Coletes";
    if (nome.includes("saia")) return "Saias";
    if (nome.includes("short")) return "Shorts";
    return "Calças";
}

function obterPedidos() {
    try {
        const pedidos = JSON.parse(localStorage.getItem(CHAVE_PEDIDOS) || "[]");
        // Compatibilidade: pedidos antigos também passam a contar como vendas concluídas.
        let precisaAtualizar = false;
        pedidos.forEach(pedido => {
            if (Object.prototype.hasOwnProperty.call(pedido, "status")) {
                delete pedido.status;
                precisaAtualizar = true;
            }
        });
        if (precisaAtualizar) {
            localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(pedidos));
        }
        return pedidos;
    } catch (erro) {
        console.error("Não foi possível ler os pedidos salvos.", erro);
        return [];
    }
}

function salvarPedidos(pedidos) {
    try {
        localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(pedidos));
        return true;
    } catch (erro) {
        alert("Não foi possível salvar o pedido. O armazenamento do navegador pode estar cheio.");
        console.error(erro);
        return false;
    }
}

/**
 * Registra o pedido no PostgreSQL centralizado usando a função RPC criada no Supabase.
 * O pedido só segue para o WhatsApp se o banco confirmar a gravação.
 */
async function registrarPedidoNoSupabase(pedido) {
    const { data, error } = await supabaseClient.rpc("registrar_pedido", {
        p_pedido: {
            numero: pedido.numero,
            data: pedido.data,
            total: pedido.total,
            itens: pedido.itens.map(item => ({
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


function init() {
    renderProdutos();
    atualizarCarrinho();

    document.getElementById("pesquisa-produto").addEventListener("input", renderProdutos);

    document.querySelectorAll(".categoria").forEach(botao => {
        botao.addEventListener("click", () => {
            categoriaAtual = botao.dataset.categoria;
            document.querySelectorAll(".categoria").forEach(b => b.classList.remove("ativa"));
            botao.classList.add("ativa");
            renderProdutos();
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
            fecharCarrinho();
            fecharAnalise();
        }
    });

    document.getElementById("modal").addEventListener("click", event => {
        if (event.target.id === "modal") closeModal();
    });

    document.getElementById("filtro-inicio").value = "";
    document.getElementById("filtro-fim").value = "";
    atualizarListaPedidos();
}

function renderProdutos() {
    const grid = document.getElementById("produtos-grid");
    const pesquisa = document.getElementById("pesquisa-produto").value.toLowerCase().trim();

    const filtrados = produtos.map((produto, index) => ({ produto, index }))
        .filter(({ produto }) => {
            const categoriaOk = categoriaAtual === "Todos" || categoriaProduto(produto) === categoriaAtual;
            return categoriaOk && produto.nome.toLowerCase().includes(pesquisa);
        });

    document.getElementById("quantidade-produtos").textContent = `${filtrados.length} modelos`;
    document.getElementById("sem-produtos").hidden = filtrados.length > 0;

    grid.innerHTML = filtrados.map(({ produto, index }) => {
        const primeiraMidia = produto.midias[0];
        const midia = primeiraMidia.tipo === "img"
            ? `<img src="${primeiraMidia.src}" alt="${produto.nome}" loading="lazy">`
            : `<video src="${primeiraMidia.src}" muted playsinline preload="metadata"></video><span class="selo-video">▶ Vídeo</span>`;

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
            ${produto.midias.map(midia => midia.tipo === "video"
                ? `<video src="${midia.src}" controls controlsList="nodownload" playsinline preload="metadata"></video>`
                : `<img src="${midia.src}" alt="${produto.nome}">`).join("")}
        </div>`;

    const quantidade = pecasPorGrade(produto);
    document.getElementById("modal-info").innerHTML = `
        <h2>${produto.nome}</h2>
        <p>${produto.descricao}</p>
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

    const grades = Number(document.getElementById("tamanho-select").value);
    if (!grades) {
        alert("Selecione a quantidade de grades.");
        return;
    }

    const produto = produtos[currentProduct];
    carrinho.push({
        id: Date.now() + Math.random(),
        produtoId: currentProduct,
        nome: produto.nome,
        cor,
        preco: precoNumerico(produto.preco),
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

// Cria e salva o pedido ANTES de abrir o WhatsApp.
async function finalizarPedido() {
    if (carrinho.length === 0) {
        alert("Seu pedido está vazio.");
        return;
    }

    const botaoFinalizar = document.querySelector(".btn-finalizar");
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

        const total = itens.reduce((soma, item) => soma + item.subtotal, 0);
        const pedido = {
            id: `JJ-${agora.getTime()}`,
            // Referência única para evitar números repetidos entre dispositivos.
            numero: `JJ-${agora.getTime()}`,
            data: agora.toISOString(),
            itens,
            quantidadeTotalPecas: itens.reduce((soma, item) => soma + item.quantidadePecas, 0),
            total
        };

        // Primeiro grava no banco centralizado. Se falhar, mantém o carrinho aberto.
        const idBanco = await registrarPedidoNoSupabase(pedido);
        pedido.idBanco = idBanco;

        // Cópia local de apoio para manter o painel/backup atual sem mudar esta etapa.
        // A gravação oficial do pedido é a que foi feita no Supabase.
        const pedidosLocais = obterPedidos();
        pedidosLocais.push(pedido);
        if (!salvarPedidos(pedidosLocais)) {
            console.warn("Pedido salvo no Supabase, mas não foi possível criar a cópia local.");
        }

        let mensagem = `*🛍️ NOVO PEDIDO - JOKER JEANS*\nPedido: *#${pedido.numero}*\n\n`;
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
        atualizarListaPedidos();

        window.location.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
    } catch (erro) {
        alert("Não foi possível registrar o pedido no banco de dados. Verifique sua conexão e tente novamente. Seu carrinho foi mantido.");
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
    document.getElementById("categorias").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ================================
// PAINEL DE ANÁLISE DE VENDAS
// ================================

function abrirAnalise() {
    document.getElementById("painel-analise").classList.add("active");
    document.body.style.overflow = "hidden";
    atualizarListaPedidos();
    limparResultadoAnalise();
}

function fecharAnalise() {
    const painel = document.getElementById("painel-analise");
    if (!painel.classList.contains("active")) return;
    painel.classList.remove("active");
    if (!document.getElementById("cart-sidebar").classList.contains("active") &&
        document.getElementById("modal").style.display !== "block") {
        document.body.style.overflow = "";
    }
}

function limparResultadoAnalise() {
    document.getElementById("resultado-analise").innerHTML =
        `<p class="analise-instrucao">Escolha uma pergunta para consultar os pedidos finalizados.</p>`;
}

function pedidosNoPeriodo() {
    const inicio = document.getElementById("filtro-inicio").value;
    const fim = document.getElementById("filtro-fim").value;

    return obterPedidos().filter(pedido => {
        const data = new Date(pedido.data);
        if (inicio && data < new Date(`${inicio}T00:00:00`)) return false;
        if (fim && data > new Date(`${fim}T23:59:59`)) return false;
        return true;
    });
}

function agregarProdutos(pedidos) {
    // Inicializa todos os produtos, inclusive os que ainda não venderam.
    const mapa = new Map(produtos.map(produto => [produto.nome, {
        nome: produto.nome,
        pecas: 0,
        faturamento: 0
    }]));

    pedidos.forEach(pedido => {
        pedido.itens.forEach(item => {
            const nome = item.produto;
            if (!mapa.has(nome)) {
                mapa.set(nome, { nome, pecas: 0, faturamento: 0 });
            }
            const registro = mapa.get(nome);
            registro.pecas += Number(item.quantidadePecas || 0);
            registro.faturamento += Number(item.subtotal || 0);
        });
    });

    return [...mapa.values()].sort((a, b) => b.pecas - a.pecas);
}

function executarAnalise(tipo) {
    const pedidos = pedidosNoPeriodo();
    const resultado = document.getElementById("resultado-analise");
    const agregados = agregarProdutos(pedidos);
    const periodo = periodoTexto();

    if (pedidos.length === 0) {
        resultado.innerHTML = `
            <div class="resultado-vazio">
                <strong>Nenhuma venda encontrada.</strong>
                <p>Finalize um pedido pelo catálogo para começar a consultar as vendas.</p>
            </div>`;
        return;
    }

    if (tipo === "mais" || tipo === "menos" || tipo === "mais-periodo" || tipo === "menos-periodo") {
        const ordenados = tipo.includes("menos")
            ? [...agregados].sort((a, b) => a.pecas - b.pecas)
            : agregados;

        const item = ordenados[0];
        const titulo = tipo.includes("menos") ? "Produto com menor venda" : "Produto com maior venda";
        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>${titulo}</span>
                <h3>${item.nome}</h3>
                <strong>${item.pecas} peças vendidas</strong>
                <p>Faturamento registrado: ${dinheiro(item.faturamento)}</p>
                <small>Período: ${periodo}</small>
            </div>
            ${renderRanking(agregados)}`;
        return;
    }

    if (tipo === "estoque") {
        const item = agregados[0];
        resultado.innerHTML = `
            <div class="resultado-destaque">
                <span>Sugestão inicial de reposição</span>
                <h3>${item.nome}</h3>
                <strong>${item.pecas} peças vendidas</strong>
                <p>É o produto com maior saída entre os pedidos finalizados no período selecionado.</p>
                <small>Recomendação: avalie aumentar a reposição deste modelo, considerando também seu estoque atual, custo e margem.</small>
            </div>
            ${renderRanking(agregados)}`;
    }
}

function periodoTexto() {
    const inicio = document.getElementById("filtro-inicio").value;
    const fim = document.getElementById("filtro-fim").value;
    if (!inicio && !fim) return "Todo o histórico";
    return `${inicio ? formatarData(inicio) : "início"} até ${fim ? formatarData(fim) : "hoje"}`;
}

function formatarData(valor) {
    if (!valor) return "";
    return new Date(`${valor}T12:00:00`).toLocaleDateString("pt-BR");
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

function atualizarListaPedidos() {
    const pedidos = obterPedidos().sort((a, b) => new Date(b.data) - new Date(a.data));
    const container = document.getElementById("lista-pedidos");
    document.getElementById("total-pedidos-local").textContent = `${pedidos.length} pedidos registrados neste dispositivo`;

    if (!pedidos.length) {
        container.innerHTML = `<p class="analise-instrucao">Ainda não existem pedidos registrados neste dispositivo.</p>`;
        return;
    }

    container.innerHTML = pedidos.map(pedido => `
        <article class="pedido-registro">
            <div class="pedido-registro-topo">
                <strong>Pedido #${pedido.numero}</strong>
                <span class="pedido-concluido">Venda concluída</span>
            </div>
            <small>${new Date(pedido.data).toLocaleString("pt-BR")}</small>
            <p>${pedido.itens.map(item => `${item.produto} — ${item.cor || "Cor não informada"} (${item.quantidadePecas} peças)`).join(" • ")}</p>
            <strong>${dinheiro(pedido.total)}</strong>
        </article>`).join("");
}

function exportarPedidos() {
    const dados = obterPedidos();
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `joker-jeans-pedidos-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importarPedidos(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = () => {
        try {
            const importados = JSON.parse(leitor.result);
            if (!Array.isArray(importados)) throw new Error("Formato inválido");
            const atuais = obterPedidos();
            const mapa = new Map(atuais.map(p => [p.id, p]));
            importados.forEach(p => {
                if (p && p.id && Array.isArray(p.itens)) mapa.set(p.id, p);
            });
            if (salvarPedidos([...mapa.values()])) {
                atualizarListaPedidos();
                alert("Backup importado. Os pedidos foram mesclados com os registros existentes.");
            }
        } catch (erro) {
            alert("Não foi possível importar. Selecione um backup JSON válido da Joker Jeans.");
        }
        event.target.value = "";
    };
    leitor.readAsText(arquivo);
}

init();
