// Arquivo: /static/script/historico.js - VERSÃO FINAL COM PLAYER CONTÍNUO
document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURAÇÃO E SELEÇÃO DE ELEMENTOS ---
    const URL_PADRAO = 'https://server-music-joao.onrender.com';
    const PLACEHOLDER_IMG = '/static/assets/fundo-img.png';
    const listaHistoricoEl = document.getElementById('lista-historico');
    const audioEl = document.getElementById('audio');
    const tocandoAgoraImagemEl = document.getElementById('nowPlayingImage');
    const tocandoAgoraTextoEl = document.getElementById('nowPlayingText');

    let musicaAtual = null; // <-- MUDANÇA: Adicionada variável para guardar a música atual

    // --- LÓGICA PRINCIPAL ---
    function carregarHistorico() {
        const historico = JSON.parse(sessionStorage.getItem('historicoMusicas')) || [];
        if (historico.length === 0) {
            listaHistoricoEl.innerHTML = '<li>Você ainda não ouviu nenhuma música nesta sessão.</li>';
            return;
        }
        const servidor = sessionStorage.getItem('urlServidorSalva') || URL_PADRAO;
        renderizarMusicas(historico, servidor);
    }

    function renderizarMusicas(musicas, baseUrl) {
        listaHistoricoEl.innerHTML = '';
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
            listaHistoricoEl.appendChild(songCard);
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
        // Não salvamos no histórico aqui para não reordenar a lista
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

    // No seu arquivo /static/script/historico.js

    // SUBSTITUA A FUNÇÃO ANTIGA POR ESTA VERSÃO SIMPLIFICADA
    function carregarHistorico() {
        // Seleciona o elemento do resumo
        const countMusicasEl = document.getElementById('countMusicas');

        // Pega o histórico
        const historico = JSON.parse(sessionStorage.getItem('historicoMusicas')) || [];

        // --- LÓGICA DE CÁLCULO (AGORA SÓ CONTA AS MÚSICAS) ---
        const totalMusicas = historico.length;

        // --- ATUALIZA A TELA ---
        countMusicasEl.textContent = totalMusicas;

        // Se o histórico estiver vazio, mostra a mensagem, senão, renderiza as músicas
        if (historico.length === 0) {
            document.getElementById('mensagemVazio').style.display = 'block';
            listaHistoricoEl.style.display = 'none';
        } else {
            document.getElementById('mensagemVazio').style.display = 'none';
            listaHistoricoEl.style.display = 'grid'; // Ou o display que você usa
            const servidor = sessionStorage.getItem('urlServidorSalva') || URL_PADRAO;
            renderizarMusicas(historico, servidor);
        }
    }

    // --- INICIALIZAÇÃO ---
    audioEl.addEventListener('timeupdate', salvarEstadoDoPlayer); // <-- MUDANÇA: Adicionado "ouvinte"
    carregarHistorico();
    restaurarEstadoDoPlayer(); // <-- MUDANÇA: Adicionada chamada para restaurar o player
});