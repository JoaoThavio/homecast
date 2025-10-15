// Arquivo: /static/script/app.js
// Responsável pela página principal, AGORA COM PLAYER CONTÍNUO

document.addEventListener('DOMContentLoaded', () => {

  // ===================================================================
  // Seleção de Elementos
  // ===================================================================
  const listaMusicasEl = document.getElementById('lista-musicas');
  const audioEl = document.getElementById('audio');
  const tocandoAgoraImagemEl = document.getElementById('nowPlayingImage');
  const tocandoAgoraTextoEl = document.getElementById('nowPlayingText');

  // ===================================================================
  // Configuração e Variáveis de Estado 
  // ===================================================================
  const URL_PADRAO = 'https://server-music-joao.onrender.com';
  const PLACEHOLDER_IMG = '/static/assets/fundo-img.png'; // <-- MUDANÇA: Adicionada a constante que faltava
  let musicaAtual = null;

  // ===================================================================
  // Funções Principais (Carregar, Renderizar, Tocar)
  // ===================================================================
  async function carregarMusicas() {
    const urlSalva = sessionStorage.getItem('urlServidorSalva');
    const URL_A_USAR = urlSalva || URL_PADRAO;
    const destaquesSalvos = sessionStorage.getItem('destaquesDaSessao');

    if (destaquesSalvos) {
      console.log("Carregando destaques da sessão...");
      const musicas = JSON.parse(destaquesSalvos);
      renderizarMusicas(musicas, URL_A_USAR);
      return;
    }

    console.log(`Sorteando novos destaques para a sessão em: ${URL_A_USAR}`);
    try {
      const todasAsMusicas = await fetch(`${URL_A_USAR}/api/musicas`).then(res => res.json());
      for (let i = todasAsMusicas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [todasAsMusicas[i], todasAsMusicas[j]] = [todasAsMusicas[j], todasAsMusicas[i]];
      }
      const musicasAleatorias = todasAsMusicas.slice(0, 4);
      sessionStorage.setItem('destaquesDaSessao', JSON.stringify(musicasAleatorias));
      renderizarMusicas(musicasAleatorias, URL_A_USAR);
    } catch (erro) {
      console.error("Falha ao conectar ou buscar músicas:", erro);
      listaMusicasEl.innerHTML = `<li>Falha ao conectar. Verifique o endereço e o servidor.</li>`;
    }
  }

  function renderizarMusicas(musicas, baseUrl) {
    listaMusicasEl.innerHTML = '';
    musicas.forEach(musica => {
      const songCard = document.createElement('div');
      songCard.className = 'song-card';
      const img = document.createElement('img');
      
      // <-- MUDANÇA: Adicionada a lógica para usar a imagem padrão se a música não tiver capa
      img.src = musica.imageUrl ? `${baseUrl}${musica.imageUrl}` : PLACEHOLDER_IMG;
      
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
      listaMusicasEl.appendChild(songCard);
    });
  }

  function tocarMusica(musica, cardElement, baseUrl) {
    musicaAtual = musica;
    document.querySelectorAll('.song-card.playing').forEach(card => {
      card.classList.remove('playing');
    });
    cardElement.classList.add('playing');

    const urlMusica = `${baseUrl}${musica.url}`;
    audioEl.src = urlMusica;
    audioEl.play();

    // <-- MUDANÇA: Lógica do placeholder também aplicada aqui no player
    tocandoAgoraImagemEl.src = musica.imageUrl ? `${baseUrl}${musica.imageUrl}` : PLACEHOLDER_IMG;
    tocandoAgoraImagemEl.style.visibility = 'visible';
    tocandoAgoraTextoEl.textContent = `${musica.title} - ${musica.artist}`;

    const historico = JSON.parse(sessionStorage.getItem('historicoMusicas')) || [];
    const indexExistente = historico.findIndex(item => item.id === musica.id);
    if (indexExistente > -1) {
      historico.splice(indexExistente, 1);
    }
    historico.unshift(musica);
    sessionStorage.setItem('historicoMusicas', JSON.stringify(historico));
  }

  // ===================================================================
  // Lógica do Player Contínuo
  // ===================================================================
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
        
        // <-- MUDANÇA: Lógica do placeholder também aplicada na restauração do player
        tocandoAgoraImagemEl.src = estado.musica.imageUrl ? `${estado.baseUrl}${estado.musica.imageUrl}` : PLACEHOLDER_IMG;
        
        tocandoAgoraImagemEl.style.visibility = 'visible';
        tocandoAgoraTextoEl.textContent = `${estado.musica.title} - ${estado.musica.artist}`;
        audioEl.src = `${estado.baseUrl}${estado.musica.url}`;
        audioEl.currentTime = estado.tempo;
        if (!estado.estaPausado) {
            audioEl.play().catch(e => console.log("Autoplay bloqueado pelo navegador.", e));
        }
    }
  }

  // ===================================================================
  // Inicialização
  // ===================================================================
  audioEl.addEventListener('timeupdate', salvarEstadoDoPlayer);
  carregarMusicas();
  restaurarEstadoDoPlayer();
});