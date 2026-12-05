
// const CACHE_NAME = "joker-jeans-v1";
const CACHE_NAME = "joker-jeans-v2";

const ARQUIVOS_CACHE = [
    "./",
    "./index.html",
    "./css/style.css",
    "./js/script.js",
    "./manifest.json",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

// Instalação: armazena os arquivos essenciais
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ARQUIVOS_CACHE))
            .then(() => self.skipWaiting())
    );
});

// Ativação: remove versões antigas do cache
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(chaves => {
            return Promise.all(
                chaves
                    .filter(chave => chave !== CACHE_NAME)
                    .map(chave => caches.delete(chave))
            );
        }).then(() => self.clients.claim())
    );
});

// Requisições
self.addEventListener("fetch", event => {
    const requisicao = event.request;
    const url = new URL(requisicao.url);

    if (requisicao.method !== "GET") return;
    if (url.origin !== self.location.origin) return;

    // Navegação: sempre tenta buscar a versão mais recente
    if (requisicao.mode === "navigate") {
        event.respondWith(
            fetch(requisicao)
                .catch(() => caches.match("./index.html"))
        );
        return;
    }

    // CSS e JavaScript: prioriza sempre a versão da rede
    if (
        url.pathname.endsWith(".css") ||
        url.pathname.endsWith(".js")
    ) {
        event.respondWith(
            fetch(requisicao)
                .then(resposta => {
                    if (resposta.ok) {
                        const copia = resposta.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(requisicao, copia);
                        });
                    }

                    return resposta;
                })
                .catch(() => caches.match(requisicao))
        );

        return;
    }

    // Demais arquivos: utiliza o cache quando disponível
    event.respondWith(
        caches.match(requisicao)
            .then(respostaCache => {
                return respostaCache || fetch(requisicao);
            })
    );
});
