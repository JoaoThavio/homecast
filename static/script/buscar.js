// Arquivo: /static/script/buscar.js - VERSÃO FINAL COM PLAYER CONTÍNUO
document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURAÇÃO E SELEÇÃO DE ELEMENTOS ---
    const URL_PADRAO = 'https://server-music-joao.onrender.com'; 
    const PLACEHOLDER_IMG = '/static/assets/fundo-img.png'; 
    const listaResultadosEl = document.getElementById('lista-resultados');
    const searchInput = document.getElementById('searchInput');
    const audioEl = document.getElementById('audio');
    const tocandoAgoraImagemEl = document.getElementById('nowPlayingImage');
    const tocandoAgoraTextoEl = document.getElementById('nowPlayingText');

    let todasAsMusicas = [];
    let musicaAtual = null; // <-- MUDANÇA: Adicionada variável para guardar a música atual

    // --- LÓGICA PRINCIPAL ---
    async function iniciarBusca() {
        const servidor = sessionStorage.getItem('urlServidorSalva') || URL_PADRAO;
        try {
            const musicas = await fetch(`${servidor}/api/musicas`).then(res => res.json());
            todasAsMusicas = musicas;
        } catch (erro) {
            listaResultadosEl.innerHTML = '<li>Não foi possível carregar o acervo.</li>';
        }
    }

    searchInput.addEventListener('input', () => {
        const termo = searchInput.value.toLowerCase();
        const servidor = sessionStorage.getItem('urlServidorSalva') || URL_PADRAO;
        if (!termo) {
            listaResultadosEl.innerHTML = '';
            return;
        }
        const resultados = todasAsMusicas.filter(musica => 
            musica.title.toLowerCase().includes(termo) ||
            musica.artist.toLowerCase().includes(termo)
        );
        renderizarMusicas(resultados, servidor);
    });
 
    function renderizarMusicas(musicas, baseUrl) {
        listaResultadosEl.innerHTML = '';
        if (musicas.length === 0) {
            listaResultadosEl.innerHTML = '<li>Nenhum resultado encontrado.</li>';
            return;
        }
        musicas.forEach(musica => {
            const songCard = document.createElement('div');
            songCard.className = 'song-card';
            const img = document.createElement('img');
            img.src = musica.imageUrl ? `${baseUrl}${musica.imageUrl}` : PLACEHOLDER_IMG;
            img.alt = musica.title;
            const title = document.createElement('div');
            title.className = 'title';
            title.textContent = musica.title;
            const artist = document.createElement('div');
            artist.className = 'artist';
            artist.textContent = musica.artist;
            songCard.addEventListener('click', () => tocarMusica(musica, songCard, baseUrl));
            songCard.appendChild(img);
            songCard.appendChild(title);
            songCard.appendChild(artist);
            listaResultadosEl.appendChild(songCard);
        });
    }

    function tocarMusica(musica, cardElement, baseUrl) {
        musicaAtual = musica; // <-- MUDANÇA: Define a música que está tocando agora
        document.querySelectorAll('.song-card.playing').forEach(card => card.classList.remove('playing'));
        cardElement.classList.add('playing');
        audioEl.src = `${baseUrl}${musica.url}`;
        audioEl.play();
        tocandoAgoraImagemEl.src = musica.imageUrl ? `${baseUrl}${musica.imageUrl}` : PLACEHOLDER_IMG;
        tocandoAgoraImagemEl.style.visibility = 'visible';
        tocandoAgoraTextoEl.textContent = `${musica.title} - ${musica.artist}`;
        salvarNoHistorico(musica);
    }

    function salvarNoHistorico(musica) {
        const historico = JSON.parse(sessionStorage.getItem('historicoMusicas')) || [];
        const indexExistente = historico.findIndex(item => item.id === musica.id);
        if (indexExistente > -1) {
            historico.splice(indexExistente, 1);
        }
        historico.unshift(musica);
        sessionStorage.setItem('historicoMusicas', JSON.stringify(historico));
    }

    // --- LÓGICA DO PLAYER CONTÍNUO (ADICIONADA) ---
    function salvarEstadoDoPlayer() {
        if (!musicaAtual) return;
        const estado = {
            musica: musicaAtual,
            tempo: audioEl.currentTime,
            estaPausado: audioEl.paused,
            baseUrl: sessionStorage.getItem('urlServidorSalva') || URL_PADRAO
        };
        sessionStorage.setItem('estadoDoPlayer', JSON.stringify(estado));
    }

    function restaurarEstadoDoPlayer() {
        const estadoSalvo = sessionStorage.getItem('estadoDoPlayer');
        if (estadoSalvo) {
            const estado = JSON.parse(estadoSalvo);
            musicaAtual = estado.musica;
            tocandoAgoraImagemEl.src = estado.musica.imageUrl ? `${estado.baseUrl}${estado.musica.imageUrl}` : PLACEHOLDER_IMG;
            tocandoAgoraImagemEl.style.visibility = 'visible';
            tocandoAgoraTextoEl.textContent = `${estado.musica.title} - ${estado.musica.artist}`;
            audioEl.src = `${estado.baseUrl}${estado.musica.url}`;
            audioEl.currentTime = estado.tempo;
            if (!estado.estaPausado) {
                audioEl.play().catch(e => console.log("Autoplay bloqueado.", e));
            }
        }
    }

    // --- INICIALIZAÇÃO ---
    audioEl.addEventListener('timeupdate', salvarEstadoDoPlayer); // <-- MUDANÇA: Adicionado "ouvinte"
    iniciarBusca();
    restaurarEstadoDoPlayer(); // <-- MUDANÇA: Adicionada chamada para restaurar o player
});