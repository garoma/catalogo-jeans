// CONFIGURAÇÃO - Altere aqui suas informações
const WHATSAPP_NUMERO = '5581991257099'; // Coloque seu número aqui

// PRODUTOS - Adicione seus produtos aqui
const produtos = [
    {
        nome: "Colete de Manga – Azul Claro",
        descricao: "Colete jeans feminino de manga curta, moderno e elegante. Perfeito para compor looks casuais e estilosos em diversas ocasiões. Confortável, versátil e fácil de combinar com shorts, saias ou calças, trazendo um toque fashion ao visual.",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto7-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto7-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto7-3.jpeg"}
        ],
        tamanhos: "P, M, G, GG",
        //grades: Array.from({ length: 30 }, (_, i) => `${i + 1} (4 pcs)`)
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Colete de Manga – Azul Escuro",
        descricao: "Colete jeans feminino de manga curta, moderno e elegante. Perfeito para compor looks casuais e estilosos em diversas ocasiões. Confortável, versátil e fácil de combinar com shorts, saias ou calças, trazendo um toque fashion ao visual.",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto8-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto8-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto8-3.jpeg"}
        ],
        tamanhos: "P, M, G, GG",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Mon  – Azul Claro",
        descricao: "Calça jeans moderna com cintura alta que valoriza a silhueta e proporciona um caimento elegante. Confeccionada em jeans azul escuro, é versátil e fácil de combinar, perfeita para looks casuais ou mais sofisticados com muito conforto e estilo. 👖✨",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto9-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto9-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto9-3.jpeg"}
        ],
        tamanhos: "34, 36, 38, 40, 42, 44",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Mon – Azul Escuro",
        descricao: "Calça jeans moderna com cintura alta que valoriza a silhueta e proporciona um caimento elegante. Confeccionada em jeans azul escuro, é versátil e fácil de combinar, perfeita para looks casuais ou mais sofisticados com muito conforto e estilo. 👖✨",
        preco: "R$ 35,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto10-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto10-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto10-3.jpeg"}
        ],
        tamanhos: "34, 36, 38, 40, 42, 44",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Skinny – Azul Claro",
        descricao: "Calça jeans skinny feminina com modelagem que valoriza a silhueta, oferecendo um caimento perfeito ao corpo. Confeccionada em jeans de alta qualidade, possui toque macio, excelente elasticidade e conforto para o uso diário.",
        preco: "R$ 28,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto1-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto1-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto1-3.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Skinny – Azul Escuro",
        descricao: "Calça jeans skinny feminina com modelagem que valoriza a silhueta, oferecendo um caimento perfeito ao corpo. Confeccionada em jeans de alta qualidade, possui toque macio, excelente elasticidade e conforto para o uso diário.",
        preco: "R$ 28,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto2-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto2-2.jpeg"},
            {tipo: "img", src: "images/produtos/produto2-3.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Saia Jeans Curta – Azul Médio",
        descricao: "Saia jeans feminina curta com modelagem moderna e caimento impecável, ideal para valorizar a silhueta com conforto e estilo. Confeccionada em jeans de alta qualidade, possui estrutura firme, toque macio e excelente durabilidade.",
        preco: "R$ 20,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto3-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto3-2.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Saia Jeans Curta – Azul Escuro",
        descricao: "Saia jeans feminina curta com modelagem moderna e caimento impecável, ideal para valorizar a silhueta com conforto e estilo. Confeccionada em jeans de alta qualidade, possui estrutura firme, toque macio e excelente durabilidade.",
        preco: "R$ 20,00",
        midias: [
            {tipo: "img", src: "images/produtos/produto4-1.jpeg"},
            {tipo: "img", src: "images/produtos/produto4-2.jpeg"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Pantalona de Elástico Azul Claro",
        descricao: "Calça jeans feminina wide leg com modelagem moderna e caimento impecável. Possui cintura média/alta que valoriza a silhueta e pernas amplas que garantem conforto e estilo. Confeccionada em jeans de alta qualidade, ideal para compor looks casuais ou fashionistas.",
        preco: "R$ 30,00",
        midias: [
            {tipo: "video", src: "images/videos/produto1.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Wide Leg Azul Claro (Costas)",
        descricao: "Calça jeans wide leg com excelente caimento traseiro, valorizando o quadril e garantindo ajuste perfeito. Modelagem moderna com acabamento de qualidade, ideal para quem busca estilo aliado ao conforto.",
        preco: "R$ 35,00",
        midias: [
            {tipo: "video", src: "images/videos/produto2.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Wide Leg Azul Médio",
        descricao: "Calça jeans feminina wide leg em tom azul médio clássico. Possui cintura média/alta e modelagem elegante, perfeita para composições sofisticadas ou casuais. Ideal para uso diário ou ocasiões especiais.",
        preco: "R$ 35,00",
        midias: [
            {tipo: "video", src: "images/videos/produto3.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Short Meia Cocha Feminino",
        descricao: "Short jeans feminino com modelagem justa e confortável, ideal para looks modernos e sensuais. Confeccionado em jeans de qualidade, valoriza as curvas sem perder o conforto.",
        preco: "R$ 22,00",
        midias: [
            {tipo: "video", src: "images/videos/produto4.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Flare Azul Médio",
        descricao: "Calça jeans feminina flare, com modelagem que alonga a silhueta e proporciona um visual elegante. Possui cintura média/alta e acabamento impecável, ideal para quem busca sofisticação no dia a dia.",
        preco: "R$ 28,00",
        midias: [
            {tipo: "video", src: "images/videos/produto5.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
    {
        nome: "Calça Jeans Flare Azul Claro",
        descricao: "Calça jeans flare feminina com caimento perfeito e visual moderno. A modelagem proporciona elegância e conforto, sendo ideal para compor looks fashion e versáteis.",
        preco: "R$ 28,00",
        midias: [
            {tipo: "video", src: "images/videos/produto6.mp4"}
        ],
        tamanhos: "36, 38, 40, 42, 44, 46",
        grades: Array.from({ length: 30 }, (_, i) => `${i + 1}`)
    },
];


// ========================================
// JOKER JEANS - NOVA EXPERIÊNCIA DE COMPRA
// ========================================

let carrinho = [];
let currentProduct = null;
let modalPosition = 0;
let categoriaAtual = "Todos";

const dinheiro = valor =>
    valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

function precoNumerico(preco) {
    return Number(
        String(preco)
            .replace("R$", "")
            .replace(/\s/g, "")
            .replace(/\./g, "")
            .replace(",", ".")
    ) || 0;
}

// Quantidade de peças em cada grade
function pecasPorGrade(produto) {
    return produto.tamanhos
        .split(",")
        .map(t => t.trim())
        .filter(Boolean).length;
}

function categoriaProduto(produto) {
    const nome = produto.nome.toLowerCase();

    if (nome.includes("colete")) return "Coletes";
    if (nome.includes("saia")) return "Saias";
    if (nome.includes("short")) return "Shorts";

    return "Calças";
}

// ========================================
// INICIALIZAÇÃO
// ========================================

function init() {
    renderProdutos();
    atualizarCarrinho();

    document.getElementById("pesquisa-produto")
        .addEventListener("input", renderProdutos);

    document.querySelectorAll(".categoria").forEach(botao => {
        botao.addEventListener("click", () => {
            categoriaAtual = botao.dataset.categoria;

            document.querySelectorAll(".categoria")
                .forEach(b => b.classList.remove("ativa"));

            botao.classList.add("ativa");
            renderProdutos();
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
            fecharCarrinho();
        }
    });
}

// ========================================
// LISTAGEM DOS PRODUTOS
// ========================================

function renderProdutos() {
    const grid = document.getElementById("produtos-grid");
    const pesquisa = document.getElementById("pesquisa-produto")
        .value.toLowerCase().trim();

    const filtrados = produtos
        .map((produto, index) => ({ produto, index }))
        .filter(({ produto }) => {
            const correspondeCategoria =
                categoriaAtual === "Todos" ||
                categoriaProduto(produto) === categoriaAtual;

            const correspondePesquisa =
                produto.nome.toLowerCase().includes(pesquisa);

            return correspondeCategoria && correspondePesquisa;
        });

    document.getElementById("quantidade-produtos").textContent =
        `${filtrados.length} modelos`;

    document.getElementById("sem-produtos").hidden =
        filtrados.length > 0;

    grid.innerHTML = filtrados.map(({ produto, index }) => {
        const primeiraMidia = produto.midias[0];

        const imagem = primeiraMidia.tipo === "img"
            ? `<img src="${primeiraMidia.src}"
                    alt="${produto.nome}"
                    loading="lazy">`
            : `<video src="${primeiraMidia.src}"
                     muted
                     playsinline
                     preload="metadata"></video>
               <span class="selo-video">▶ Vídeo</span>`;

        return `
            <article class="produto-card"
                onclick="openModal(${index})">

                <div class="produto-imagem">
                    ${imagem}
                </div>

                <div class="produto-info">
                    <h3>${produto.nome}</h3>

                    <div class="preco">
                        ${produto.preco}
                        <small>/ peça</small>
                    </div>

                    <button class="btn-ver-mais"
                        onclick="event.stopPropagation(); openModal(${index})">
                        Ver produto
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

// ========================================
// DETALHES DO PRODUTO
// ========================================

function openModal(index) {
    currentProduct = index;
    modalPosition = 0;

    const produto = produtos[index];

    const modal = document.getElementById("modal");
    const carousel = document.getElementById("modal-carousel");
    const info = document.getElementById("modal-info");

    carousel.innerHTML = `
        <button class="carousel-btn prev"
            onclick="moveModalCarousel(-1)">‹</button>

        <button class="carousel-btn next"
            onclick="moveModalCarousel(1)">›</button>

        <div class="carousel-images" id="modal-images">
            ${produto.midias.map(midia => {
                if (midia.tipo === "video") {
                    return `
                        <video src="${midia.src}"
                            controls
                            controlsList="nodownload"
                            playsinline
                            preload="metadata"></video>
                    `;
                }

                return `
                    <img src="${midia.src}"
                        alt="${produto.nome}">
                `;
            }).join("")}
        </div>
    `;

    const quantidade = pecasPorGrade(produto);

    info.innerHTML = `
        <h2>${produto.nome}</h2>

        <p>${produto.descricao}</p>

        <div class="info-grade">
            <strong>Numeração:</strong> ${produto.tamanhos}
            <br>
            <strong>Grade:</strong> ${quantidade} peças
        </div>

        <div class="preco">
            ${produto.preco}
            <small>/ peça</small>
        </div>

        <div class="tamanho-select">
            <label for="tamanho-select">
                Quantidade de grades
            </label>

            <select id="tamanho-select">
                <option value="">Selecione a quantidade</option>
                ${produto.grades.map(grade => `
                    <option value="${parseInt(grade, 10)}">
                        ${grade} ${parseInt(grade, 10) === 1 ? "grade" : "grades"}
                    </option>
                `).join("")}
            </select>
        </div>

        <button class="btn-adicionar"
            onclick="adicionarAoCarrinho()">
            Adicionar ao pedido
        </button>
    `;

    atualizarModalDots();

    modal.style.display = "block";
    document.body.style.overflow = "hidden";

    pauseAllVideos();
}

function closeModal() {
    const modal = document.getElementById("modal");

    if (modal.style.display !== "block") return;

    pauseAllVideos();
    modal.style.display = "none";
    document.body.style.overflow = "";
}

function moveModalCarousel(direction) {
    const total = produtos[currentProduct].midias.length;

    if (total <= 1) return;

    pauseAllVideos();

    modalPosition =
        (modalPosition + direction + total) % total;

    document.getElementById("modal-images").style.transform =
        `translateX(-${modalPosition * 100}%)`;

    atualizarModalDots();
}

function atualizarModalDots() {
    const container = document.getElementById("modal-dots");
    const midias = produtos[currentProduct].midias;

    container.innerHTML = midias.map((_, index) => `
        <span class="dot ${index === modalPosition ? "active" : ""}"
            onclick="selecionarMidia(${index})">
        </span>
    `).join("");

    const botoes = document.querySelectorAll(
        "#modal-carousel .carousel-btn"
    );

    botoes.forEach(botao => {
        botao.style.display = midias.length > 1 ? "flex" : "none";
    });
}

function selecionarMidia(index) {
    pauseAllVideos();

    modalPosition = index;

    document.getElementById("modal-images").style.transform =
        `translateX(-${index * 100}%)`;

    atualizarModalDots();
}

function pauseAllVideos() {
    document.querySelectorAll("video").forEach(video => {
        video.pause();
    });
}

// ========================================
// ADICIONAR AO CARRINHO
// ========================================

function adicionarAoCarrinho() {
    const select = document.getElementById("tamanho-select");
    const grades = Number(select.value);

    if (!grades) {
        alert("Selecione a quantidade de grades.");
        return;
    }

    const produto = produtos[currentProduct];
    const quantidadePecas = pecasPorGrade(produto);

    const item = {
        id: Date.now() + Math.random(),
        produtoId: currentProduct,
        nome: produto.nome,
        preco: precoNumerico(produto.preco),
        grades: grades,
        pecasPorGrade: quantidadePecas,
        imagem: produto.midias.find(m => m.tipo === "img")?.src || "",
        temVideo: produto.midias[0].tipo === "video"
    };

    carrinho.push(item);

    atualizarCarrinho();
    closeModal();

    abrirCarrinho();
}

// ========================================
// CARRINHO
// ========================================

function calcularTotalItem(item) {
    return item.grades *
        item.pecasPorGrade *
        item.preco;
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinho();
}

function atualizarCarrinho() {
    const cartItems = document.getElementById("cart-items");

    const quantidadeGrades = carrinho.reduce(
        (total, item) => total + item.grades,
        0
    );

    document.getElementById("cart-count").textContent =
        quantidadeGrades;

    if (carrinho.length === 0) {
        cartItems.innerHTML = `
            <p class="cart-empty">
                Seu pedido está vazio.
                <br><br>
                Escolha seus modelos para começar.
            </p>
        `;

        document.getElementById("cart-total").textContent =
            dinheiro(0);

        return;
    }

    cartItems.innerHTML = carrinho.map(item => {
        const total = calcularTotalItem(item);
        const pecas = item.grades * item.pecasPorGrade;

        const imagem = item.imagem
            ? `<img src="${item.imagem}"
                    class="cart-item-img"
                    alt="${item.nome}">`
            : `<div class="cart-item-img"
                    style="display:flex;align-items:center;justify-content:center">
                    🎥
               </div>`;

        return `
            <div class="cart-item">

                ${imagem}

                <div class="cart-item-info">
                    <h4>${item.nome}</h4>

                    <p>${item.grades} ${item.grades === 1 ? "grade" : "grades"}</p>

                    <p>${pecas} peças • ${dinheiro(item.preco)} cada</p>

                    <p class="cart-item-price">
                        ${dinheiro(total)}
                    </p>
                </div>

                <button class="cart-item-remove"
                    onclick="removerDoCarrinho(${item.id})"
                    aria-label="Remover produto">
                    ×
                </button>
            </div>
        `;
    }).join("");

    const total = carrinho.reduce(
        (soma, item) => soma + calcularTotalItem(item),
        0
    );

    document.getElementById("cart-total").textContent =
        dinheiro(total);
}

// ========================================
// ABRIR E FECHAR CARRINHO
// ========================================

function abrirCarrinho() {
    document.getElementById("cart-sidebar")
        .classList.add("active");

    document.getElementById("cart-overlay")
        .classList.add("active");

    document.body.style.overflow = "hidden";
}

function fecharCarrinho() {
    document.getElementById("cart-sidebar")
        .classList.remove("active");

    document.getElementById("cart-overlay")
        .classList.remove("active");

    if (document.getElementById("modal").style.display !== "block") {
        document.body.style.overflow = "";
    }
}

function toggleCart() {
    const sidebar = document.getElementById("cart-sidebar");

    if (sidebar.classList.contains("active")) {
        fecharCarrinho();
    } else {
        abrirCarrinho();
    }
}

// ========================================
// FINALIZAR PELO WHATSAPP
// ========================================

function finalizarPedido() {
    if (carrinho.length === 0) {
        alert("Seu pedido está vazio.");
        return;
    }

    let mensagem = "*🛍️ NOVO PEDIDO - JOKER JEANS*\n\n";

    carrinho.forEach((item, index) => {
        const pecas = item.grades * item.pecasPorGrade;
        const total = calcularTotalItem(item);

        mensagem += `*${index + 1}. ${item.nome}*\n`;
        mensagem += `Grades: ${item.grades}\n`;
        mensagem += `Peças por grade: ${item.pecasPorGrade}\n`;
        mensagem += `Quantidade total: ${pecas} peças\n`;
        mensagem += `Preço por peça: ${dinheiro(item.preco)}\n`;
        mensagem += `Subtotal: ${dinheiro(total)}\n\n`;
    });

    const total = carrinho.reduce(
        (soma, item) => soma + calcularTotalItem(item),
        0
    );

    const quantidadeTotal = carrinho.reduce(
        (soma, item) =>
            soma + item.grades * item.pecasPorGrade,
        0
    );

    mensagem += `*TOTAL DE PEÇAS: ${quantidadeTotal}*\n`;
    mensagem += `*TOTAL DO PEDIDO: ${dinheiro(total)}*\n\n`;
    mensagem += "Aguardo confirmação do pedido. Obrigado!";

    const url =
        `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;

    window.location.href = url;
}

// ========================================
// NAVEGAÇÃO
// ========================================

function irParaInicio() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function irParaCategorias() {
    document.getElementById("categorias")
        .scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
}

// ========================================
// EVENTOS
// ========================================

document.getElementById("modal").addEventListener("click", event => {
    if (event.target.id === "modal") {
        closeModal();
    }
});

// INICIAR APLICAÇÃO
init();
