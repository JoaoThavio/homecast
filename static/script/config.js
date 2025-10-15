// Arquivo: /static/script/settings.js - VERSÃO FINAL CORRIGIDA

document.addEventListener('DOMContentLoaded', () => {

    // --- SELEÇÃO DE ELEMENTOS ---
    const entradaUrl = document.getElementById('serverUrl');
    const botaoSalvar = document.getElementById('saveBtn');
    const elementoStatus = document.getElementById('status-config');

    // Ao carregar a página, mostra a URL que está salva na sessão
    const urlSalva = sessionStorage.getItem('urlServidorSalva');
    if (urlSalva) {
        entradaUrl.value = urlSalva;
    }

    // Adiciona o evento de clique no botão de Salvar IP
    botaoSalvar.addEventListener('click', async () => {
        const novaUrl = entradaUrl.value.trim().replace(/\/$/, ''); // Remove a barra final

        if (!novaUrl) {
            elementoStatus.textContent = 'Por favor, digite uma URL.';
            elementoStatus.className = 'error'; // Usando classes para estilo
            return;
        }

        elementoStatus.textContent = 'Testando conexão...';
        elementoStatus.className = 'neutral';

        try {
            // Tenta fazer a "verificação de saúde" na nova URL
            const urlSaude = `${novaUrl}/api/saude`;
            const resposta = await fetch(urlSaude);

            if (!resposta.ok) {
                throw new Error(`Servidor respondeu com status ${resposta.status}`);
            }
            
            const dadosSaude = await resposta.json();
            sessionStorage.removeItem('destaquesDaSessao');

            // Se funcionou, salva a URL na SESSÃO e mostra sucesso
            sessionStorage.setItem('urlServidorSalva', novaUrl);
            elementoStatus.textContent = `Conectado! Servidor com ${dadosSaude.count} músicas. Salvo!`;
            elementoStatus.className = 'success';

        } catch (erro) {
            // Se falhou, mostra uma mensagem de erro
            console.error("Falha no teste de conexão:", erro);
            elementoStatus.textContent = 'Falha ao conectar. Verifique a URL e se o servidor está no ar.';
            elementoStatus.className = 'error';
        }
    });
});