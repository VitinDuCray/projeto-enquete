// script.js
const pollEl = document.getElementById('poll');

async function fetchVotes() {
    try {
        const res = await fetch('/votes');
        if (!res.ok) throw new Error('Falha ao buscar votos');
        return await res.json();
    } catch (err) {
        console.error(err);
        return [];
    }
}

function renderOptions(votes) {
    pollEl.innerHTML = '';
    const total = votes.reduce((s, v) => s + Number(v.total_votos), 0);

    votes.forEach(v => {
        const optionEl = document.createElement('div');
        optionEl.className = 'option';

        // botão de votar
        const btn = document.createElement('button');
        btn.className = 'vote-btn';
        btn.textContent = `Votar em ${v.opcao_nome}`;
        btn.onclick = () => handleVote(v.opcao_nome);

        // resultado (barra)
        const resultWrap = document.createElement('div');
        resultWrap.className = 'result';

        const bar = document.createElement('div');
        bar.className = 'bar';
        const fill = document.createElement('div');
        fill.className = 'fill';
        const percent = total === 0 ? 0 : Math.round((v.total_votos / total) * 100);
        fill.style.width = `${percent}%`;
        bar.appendChild(fill);

        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = `${v.total_votos} (${percent}%)`;

        resultWrap.appendChild(bar);
        resultWrap.appendChild(meta);

        optionEl.appendChild(btn);
        optionEl.appendChild(resultWrap);

        pollEl.appendChild(optionEl);
    });
}

let isVoting = false;
async function handleVote(opcao) {
    if (isVoting) return;
    isVoting = true;
    try {
        const res = await fetch('/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ opcao })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Erro' }));
            alert('Erro: ' + (err.error || 'Falha ao votar'));
        } else {
            const updated = await res.json();
            renderOptions(updated);
        }
    } catch (err) {
        console.error(err);
        alert('Erro de conexão');
    } finally {
        isVoting = false;
    }
}

// Atualiza periodicamente (p/ "quase realtime") e ao carregar
async function updateLoop() {
    const votes = await fetchVotes();
    renderOptions(votes);
}
updateLoop();
// Atualiza a cada 5s para ver mudanças de outros dispositivos
setInterval(updateLoop, 5000);

