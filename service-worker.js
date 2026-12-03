
const CACHE_NAME = "joker-jeans-v1";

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

// Requisições: não armazena dados do Supabase ou de outros domínios
self.addEventListener("fetch", event => {
    const requisicao = event.request;
    const url = new URL(requisicao.url);

    if (requisicao.method !== "GET") return;
    if (url.origin !== self.location.origin) return;

    // Navegação: tenta buscar a página na rede primeiro
    if (requisicao.mode === "navigate") {
        event.respondWith(
            fetch(requisicao)
                .then(resposta => {
                    return resposta;
                })
                .catch(() => caches.match("./index.html"))
        );
        return;
    }

    // Arquivos estáticos: usa o cache quando disponível
    event.respondWith(
        caches.match(requisicao).then(respostaCache => {
            return respostaCache || fetch(requisicao);
        })
    );
});
