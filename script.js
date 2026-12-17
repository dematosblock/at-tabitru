function getSemanaAtual() {
    const hoje = new Date();
    const dia = hoje.getDay() || 7;
    hoje.setDate(hoje.getDate() - dia + 1);
    return hoje.toISOString().slice(0, 10);
}

let min = parseInt(localStorage.getItem('t_min')) || 0;
let totalHistorico = parseInt(localStorage.getItem('t_historico')) || min;
let recordeSemanal = parseInt(localStorage.getItem('t_recorde')) || min;

const semanaAtual = getSemanaAtual();
if (localStorage.getItem('t_semana') && localStorage.getItem('t_semana') !== semanaAtual) {
    min = 0;
    localStorage.setItem('t_min', '0');
    localStorage.setItem('t_liga', '[]');
}
localStorage.setItem('t_semana', semanaAtual);

let tagUnica = localStorage.getItem('t_tag') || '#' + Math.floor(1000 + Math.random() * 9000);
localStorage.setItem('t_tag', tagUnica);

let apelido = localStorage.getItem('t_apelido') || 'ARMY ' + tagUnica;
let chec = parseInt(localStorage.getItem('t_chec')) || 0;
let pacotes = localStorage.getItem('t_pacotes') !== null ? parseInt(localStorage.getItem('t_pacotes')) : 1;
let colecao = JSON.parse(localStorage.getItem('t_colecao')) || {};
let ligaStream = JSON.parse(localStorage.getItem('t_liga')) || [];

document.getElementById('apelidoInput').value = apelido.startsWith('ARMY #') ? '' : apelido.split(' #')[0];
document.getElementById('salvarApelidoBtn').onclick = () => {
    const val = document.getElementById('apelidoInput').value.trim().replace(/#\d+/, '');
    if (val) {
        apelido = `${val} ${tagUnica}`;
        localStorage.setItem('t_apelido', apelido);
        upPlacar();
        alert(`💜 Registro oficial criado: ${apelido}`);
    }
};

const listaCards = [];
const grupos = [
    { pasta: 'rm', pref: 'rm', nome: 'RM', emoji: '🐨', tipo: 'comum', max: 50 },
    { pasta: 'jin', pref: 'jin', nome: 'Jin', emoji: '🐹', tipo: 'comum', max: 50 },
    { pasta: 'suga', pref: 'suga', nome: 'SUGA', emoji: '🐱', tipo: 'comum', max: 50 },
    { pasta: 'jhope', pref: 'jhope', nome: 'j-hope', emoji: '🐿️', tipo: 'comum', max: 50 },
    { pasta: 'jimin', pref: 'jimin', nome: 'Jimin', emoji: '🐥', tipo: 'comum', max: 50 },
    { pasta: 'v', pref: 'v', nome: 'V', emoji: '🐻', tipo: 'comum', max: 50 },
    { pasta: 'jungkook', pref: 'jk', nome: 'Jungkook', emoji: '🐰', tipo: 'comum', max: 50 },
    { pasta: 'ot7', pref: 'ot7', nome: 'OT7', emoji: '💜', tipo: 'comum', max: 50 },
    { pasta: 'raros', pref: 'raro', nome: 'Raro Oficial', emoji: '✨', tipo: 'raro', max: 50 },
    { pasta: 'supremo', pref: 'supremo', nome: '👑 Juiz Supremo', emoji: '🏆', tipo: 'supremo', max: 50 }
];

grupos.forEach(g => {
    for (let i = 1; i <= g.max; i++) {
        listaCards.push({
            id: `${g.pref.toUpperCase()}_${i}`,
            nome: `${g.nome} #${i}`,
            emoji: g.emoji,
            img: `cards/${g.pasta}/${g.pref} (${i}).jpg`,
            tipo: g.tipo,
            ativo: false
        });
    }
});

listaCards.forEach(c => {
    const tester = new Image();
    tester.onload = () => { c.ativo = true; renderAlbum(); };
    tester.src = c.img;
});

const voz = document.getElementById('vozTabitru');
function tocarSom() {
    voz.currentTime = 0;
    voz.play().catch(() => {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.35);
    });
}
document.getElementById('testarBtn').onclick = tocarSom;
setInterval(() => {
    const agora = new Date();
    const m = agora.getMinutes(), s = agora.getSeconds();
    const fMin = (m < 30 ? 29 - m : 59 - m), fSeg = 59 - s;
    document.getElementById('mutiraoTimer').textContent = `${fMin < 10 ? '0' : ''}${fMin}:${fSeg < 10 ? '0' : ''}${fSeg}`;
    if ((m === 0 || m === 30) && s === 0) document.getElementById('mutiraoMsg').textContent = "⚽ APITO INICIAL! Dê play agora!";
}, 1000);

function atualizarPodio() {
    const desafiosSolo = [
        { nome: 'Trainee Bora', minutos: 30, icone: '🌱' },
        { nome: 'Capitão Encara Era', minutos: 120, icone: '👑' },
        { nome: 'Juiz Tabitru', minutos: 300, icone: '⚽' }
    ];
    const participantes = [{ nome: apelido + ' (Você)', minutos: min, icone: '💜', eu: true }, ...desafiosSolo, ...ligaStream];
    const ord = participantes.sort((a, b) => b.minutos - a.minutos);
    
    const top3 = [ord[1], ord[0], ord[2]], cls = ['prata', 'ouro', 'bronze'], med = ['🥈 2º', '🥇 1º', '🥉 3º'];
    const cont = document.getElementById('podioContainer');
    cont.innerHTML = '';
    top3.forEach((p, i) => {
        if (p) cont.innerHTML += `<div class="degrau ${cls[i]}"><small>${med[i]}</small><span>${p.icone || '🎧'}</span><strong>${p.nome}<br>${p.minutos} min</strong></div>`;
    });

    const lista = document.getElementById('listaRanking');
    lista.innerHTML = '';
    ord.slice(3).forEach((p, idx) => {
        const pos = idx + 4;
        const dest = p.eu ? 'background:rgba(157,78,221,0.45);border:1px solid #e0aaff;font-weight:bold;' : 'background:rgba(15,8,26,0.45);';
        lista.innerHTML += `<div style="${dest}padding:8px 12px;border-radius:10px;margin-top:6px;display:flex;justify-content:space-between;"><span>${pos}º ${p.icone || '🎧'} ${p.nome}</span><span>${p.minutos} min</span></div>`;
    });
}
document.getElementById('gerarMinutosBtn').onclick = () => {
    const cod = `LIGA-${encodeURIComponent(apelido)}-${min}`;
    navigator.clipboard.writeText(cod);
    alert(`📤 Bilhete de ${min} minutos copiado! Mande no grupo para entrar no Pódio das ARMYs!`);
};

document.getElementById('addRivalBtn').onclick = () => {
    const partes = document.getElementById('rivalInput').value.trim().split('-');
    if (partes.length === 3 && partes[0] === 'LIGA') {
        const nomeRival = decodeURIComponent(partes[1]);
        const minRival = parseInt(partes[2]) || 0;
        const ex = ligaStream.find(r => r.nome === nomeRival);
        if (ex) ex.minutos = minRival; else ligaStream.push({ nome: nomeRival, minutos: minRival });
        localStorage.setItem('t_liga', JSON.stringify(ligaStream));
        document.getElementById('rivalInput').value = '';
        atualizarPodio();
        alert(`🏅 ${nomeRival} (${minRival} min) entrou no seu Ranking!`);
        return;
    }
    alert("❌ Código inválido!");
};

function renderAlbum() {
    document.getElementById('pacotesQtd').textContent = pacotes;
    const grid = document.getElementById('albumGrid');
    const select = document.getElementById('selectTroca');
    grid.innerHTML = '';
    if (select) select.innerHTML = '<option value="">Escolha um card seu para enviar...</option>';

    listaCards.filter(c => c.ativo).forEach(c => {
        const q = colecao[c.id] || 0;
        const div = document.createElement('div');
        div.className = `photocard ${c.tipo === 'raro' ? 'raro' : ''} ${c.tipo === 'supremo' ? 'supremo' : ''} ${q === 0 ? 'bloqueado' : ''}`;
        const alt = c.tipo === 'supremo' ? '110px' : '75px';
        const midia = `<img src="${c.img}" style="width:100%;height:${alt};object-fit:cover;border-radius:6px;margin-bottom:4px;" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><span class="emoji" style="display:none">${c.emoji}</span>`;
        div.innerHTML = `${q > 1 ? `<span class="qtd">x${q}</span>` : ''}${midia}<strong>${c.nome}</strong>`;
        grid.appendChild(div);

        if (select && q > 0 && c.tipo !== 'supremo') {
            select.innerHTML += `<option value="${c.id}">${c.emoji} ${c.nome} (Você tem: ${q})</option>`;
        }
    });
    localStorage.setItem('t_pacotes', pacotes);
    localStorage.setItem('t_colecao', JSON.stringify(colecao));
}

document.getElementById('abrirPacoteBtn').onclick = () => {
    if (pacotes <= 0) { alert("💜 Complete o checklist ou 30 min de stream para ganhar pacotes!"); return; }
    const ativos = listaCards.filter(c => c.ativo);
    if (ativos.length === 0) { alert("⏳ Carregando fotos do álbum, tente novamente em 1 segundo!"); return; }
    pacotes--;
    const raros = ativos.filter(c => c.tipo === 'raro');
    const comuns = ativos.filter(c => c.tipo === 'comum');
    const pool = (Math.random() < 0.20 && raros.length > 0) ? raros : (comuns.length > 0 ? comuns : raros);
    const s = pool[Math.floor(Math.random() * pool.length)];
    colecao[s.id] = (colecao[s.id] || 0) + 1;
    document.getElementById('resultadoCard').textContent = `🎉 Tirou: ${s.emoji} ${s.nome}!`;
    renderAlbum();
};

document.getElementById('imprimirBtn').onclick = () => {
    const conq = listaCards.filter(c => c.ativo && (colecao[c.id] || 0) > 0);
    if (conq.length === 0) { alert("Abra seu primeiro pacote antes de imprimir!"); return; }
    const area = document.getElementById('areaImpressao');
    area.innerHTML = `<h2>⚽💜 Photocards Oficiais de ${apelido} - AT Tabitru</h2>`;
    conq.forEach(c => {
        area.innerHTML += `<div class="par-impressao"><div class="face-card face-frente"><img src="${c.img}" onerror="this.outerHTML='<div style=font-size:50px>${c.emoji}<br><small style=font-size:14px>${c.nome}</small></div>'"></div><div class="face-card face-verso"><div style="font-size:28px;">⚽💜</div><strong style="font-size:16px;margin:8px 0;">AT TABITRU</strong><span style="font-size:12px;">${c.nome}</span><small style="font-size:9px;margin-top:15px;opacity:0.85;">Colecionador(a): ${apelido}<br>Stream Oficial Certificado</small></div></div>`;
    });
    window.print();
};

document.getElementById('gerarTrocaBtn').onclick = () => {
    const idEscolhido = document.getElementById('selectTroca').value;
    if (!idEscolhido || (colecao[idEscolhido] || 0) <= 0) {
        alert("💜 Selecione na lista acima qual photocard seu você quer enviar!");
        return;
    }
    const card = listaCards.find(c => c.id === idEscolhido);
    colecao[idEscolhido]--;
    renderAlbum();
    const cod = `TABITRU-${card.id}-${Math.floor(100 + Math.random() * 900)}`;
    navigator.clipboard.writeText(cod);
    alert(`🔄 Código de envio copiado: ${cod}\nCard "${card.nome}" descontado do seu álbum. Mande o código para sua amiga!`);
};

document.getElementById('resgatarBtn').onclick = () => {
    const p = document.getElementById('codigoInput').value.trim().toUpperCase().split('-');
    if (p.length === 3 && p[0] === 'TABITRU') {
        const card = listaCards.find(c => c.id === p[1] && c.tipo !== 'supremo');
        if (card) { colecao[card.id] = (colecao[card.id] || 0) + 1; renderAlbum(); document.getElementById('codigoInput').value = ''; alert(`🎁 Recebeu: ${card.emoji} ${card.nome}!`); return; }
    }
    alert("❌ Código inválido!");
};
document.getElementById('gerarBackupBtn').onclick = () => {
    const dados = btoa(JSON.stringify({ a: apelido, t: tagUnica, m: min, h: totalHistorico, r: recordeSemanal, c: chec, p: pacotes, col: colecao }));
    navigator.clipboard.writeText(dados);
    alert("💾 Passaporte copiado! Salve nas suas notas ou WhatsApp para nunca perder seus cards!");
};

document.getElementById('restaurarBackupBtn').onclick = () => {
    try {
        const d = JSON.parse(atob(document.getElementById('backupInput').value.trim()));
        apelido = d.a; tagUnica = d.t || tagUnica; min = d.m || 0; totalHistorico = d.h || min; recordeSemanal = d.r || min; chec = d.c || 0; pacotes = d.p || 0; colecao = d.col || {};
        localStorage.setItem('t_apelido', apelido); localStorage.setItem('t_tag', tagUnica);
        document.getElementById('apelidoInput').value = apelido.startsWith('ARMY #') ? '' : apelido.split(' #')[0];
        document.getElementById('backupInput').value = '';
        upPlacar();
        alert(`✅ Bem-vindo(a) de volta, ${apelido}! Progresso restaurado!`);
    } catch (e) { alert("❌ Passaporte inválido!"); }
};

function upPlacar() {
    if (min > recordeSemanal) recordeSemanal = min;
    document.getElementById('minPlacar').textContent = min;
    document.getElementById('checPlacar').textContent = chec;
    document.getElementById('streamsValidos').textContent = Math.floor(min / 3);
    document.getElementById('totalHistorico').textContent = totalHistorico;
    document.getElementById('recordeSemanal').textContent = recordeSemanal;

    let xp = min + (chec * 15);
    let pat = xp >= 300 ? "Juiz Oficial do Tabitru ⚽💜" : xp >= 150 ? "Capitão Encara Era 👑" : xp >= 50 ? "Titular do Stream 🔥" : "Trainee de Stream 🌱";
    document.getElementById('patenteTexto').textContent = `${apelido} • ${pat}`;

    const supremosAtivos = listaCards.filter(c => c.ativo && c.tipo === 'supremo');
    const jaTemSupremo = supremosAtivos.some(c => (colecao[c.id] || 0) > 0);
    if (xp >= 300 && !jaTemSupremo && supremosAtivos.length > 0) {
        const s = supremosAtivos[Math.floor(Math.random() * supremosAtivos.length)];
        colecao[s.id] = 1;
        alert(`👑 PARABÉNS! Você chegou ao TOPO e desbloqueou o ${s.nome}!`);
    }
    
    localStorage.setItem('t_min', min); localStorage.setItem('t_chec', chec);
    localStorage.setItem('t_historico', totalHistorico); localStorage.setItem('t_recorde', recordeSemanal);
    renderAlbum();
    atualizarPodio();
}
upPlacar();

document.querySelectorAll('.regra').forEach(b => b.onchange = () => {
    if (Array.from(document.querySelectorAll('.regra')).every(c => c.checked)) { chec++; pacotes++; upPlacar(); alert("💜 Jogo limpo! +1 Pacote de Photocard!"); }
});

document.getElementById('wakeBtn').onclick = async () => {
    try { await navigator.wakeLock.request('screen'); document.getElementById('statusWake').textContent = 'Tela: 🟢 Bloqueada contra suspensão!'; }
    catch (e) { document.getElementById('statusWake').textContent = 'Erro: ' + e.message; }
};

let tInt;
document.getElementById('timerBtn').onclick = () => {
    voz.play().then(() => { voz.pause(); voz.currentTime = 0; }).catch(() => {});
    clearInterval(tInt);
    let seg = 1800;
    tInt = setInterval(() => {
        seg--;
        if (seg % 60 === 0) { min++; totalHistorico++; upPlacar(); }
        document.getElementById('timerDisplay').textContent = `⏳ Próximo alerta em ${Math.floor(seg/60)}:${seg%60<10?'0':''}${seg%60}`;
        if (seg <= 0) { chec++; pacotes++; upPlacar(); tocarSom(); alert('⚽💜 Autoriza o Tabitru!'); seg = 1800; }
    }, 1000);
};

document.getElementById('shareBtn').onclick = () => {
    const txt = `⚽💜 Súmula de ${apelido} no AT Tabitru!\n⏱️ ${min} min ativos (${Math.floor(min/3)} streams válidos)\n🏆 ${document.getElementById('patenteTexto').textContent}\n\nAutoriza o Tabitru!`;
    if (navigator.share) navigator.share({ title: 'AT Tabitru', text: txt, url: window.location.href });
    else { navigator.clipboard.writeText(txt + " " + window.location.href); alert("📋 Súmula copiada!"); }
};

let streamMidia = null;
let audioCtxMonitor = null;
let workerMonitor = null;
let falandoAlerta = false;
let pulsoSegundoPlano = null;
let inicioVigiliaReal = null;
let minutosContadosNaSessao = 0;

// Detecta celular
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
if (isMobile) {
    const btnAba = document.getElementById('vigiarAbaBtn');
    const btnMic = document.getElementById('vigiarMicBtn');
    const statusEl = document.getElementById('monitorStatus');
    if (btnAba) btnAba.style.display = 'none';
    if (btnMic) btnMic.innerHTML = '📱 Iniciar Vigília no Celular (Modo Trabalho)';
    if (statusEl) {
        statusEl.innerHTML = '📱 <strong>Modo Celular:</strong> Clique no botão acima, dê play no seu app de música e pode bloquear a tela.';
    }
}

// Gera um arquivo WAV válido de 1 segundo de silêncio real para travar o player na tela de bloqueio
function criarWavValido() {
    const sampleRate = 8000;
    const numSamples = sampleRate; // 1 segundo
    const buffer = new ArrayBuffer(44 + numSamples);
    const view = new DataView(buffer);

    const writeString = (offset, str) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples, true);

    for (let i = 44; i < 44 + numSamples; i++) view.setUint8(i, 128); // 128 = silêncio em 8-bit PCM

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
}

function iniciarAncoraSegundoPlano() {
    if (!pulsoSegundoPlano) {
        pulsoSegundoPlano = new Audio(criarWavValido());
        pulsoSegundoPlano.loop = true;
        // Se o app de música pausar o áudio silencioso, tenta retomar
        pulsoSegundoPlano.onpause = () => {
            if (workerMonitor) setTimeout(() => pulsoSegundoPlano.play().catch(() => {}), 1000);
        };
    }
    pulsoSegundoPlano.play().catch(() => {});

    if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: '⚽💜 AT Tabitru • Vigília Ativa',
            artist: 'Contando minutos de stream ARMY',
            album: 'AT Tabitru'
        });
        navigator.mediaSession.setActionHandler('stop', encerrarVigilia);
    }
}

function pararAncoraSegundoPlano() {
    if (pulsoSegundoPlano) {
        pulsoSegundoPlano.onpause = null;
        pulsoSegundoPlano.pause();
        pulsoSegundoPlano.currentTime = 0;
    }
}

function encerrarVigilia() {
    if (workerMonitor) { workerMonitor.terminate(); workerMonitor = null; }
    if (streamMidia) { streamMidia.getTracks().forEach(t => t.stop()); streamMidia = null; }
    if (audioCtxMonitor) { audioCtxMonitor.close(); audioCtxMonitor = null; }
    pararAncoraSegundoPlano();
    falandoAlerta = false;
    inicioVigiliaReal = null;
    minutosContadosNaSessao = 0;
    document.getElementById('pararVigiliaBtn').style.display = 'none';
    document.getElementById('monitorStatus').textContent = 'Status: Vigilância encerrada';
}
document.getElementById('pararVigiliaBtn').onclick = encerrarVigilia;

// Sincroniza os minutos pelo relógio real sempre que a tela acender ou voltar pro navegador
function sincronizarTempoReal() {
    if (!inicioVigiliaReal) return;
    const agora = Date.now();
    const minutosTotaisPassados = Math.floor((agora - inicioVigiliaReal) / 60000);
    if (minutosTotaisPassados > minutosContadosNaSessao) {
        const novosMinutos = minutosTotaisPassados - minutosContadosNaSessao;
        min += novosMinutos;
        totalHistorico += novosMinutos;
        minutosContadosNaSessao = minutosTotaisPassados;
        upPlacar();
    }
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && inicioVigiliaReal) {
        sincronizarTempoReal();
        if (pulsoSegundoPlano && pulsoSegundoPlano.paused) {
            pulsoSegundoPlano.play().catch(() => {});
        }
    }
});

// MODO PC: Analisa o som real da aba ou microfone
async function iniciarAnaliseDeSomPC(stream, modoTexto) {
    streamMidia = stream;
    audioCtxMonitor = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtxMonitor.state === 'suspended') await audioCtxMonitor.resume();

    const fonte = audioCtxMonitor.createMediaStreamSource(stream);
    const analisador = audioCtxMonitor.createAnalyser();
    analisador.fftSize = 256;
    analisador.smoothingTimeConstant = 0.2;
    fonte.connect(analisador);
    const dadosSom = new Uint8Array(analisador.frequencyBinCount);

    let inicioSilencio = null;
    let ultimoApito = 0;
    const inicioVigilia = Date.now();
    inicioVigiliaReal = Date.now();
    minutosContadosNaSessao = 0;

    document.getElementById('pararVigiliaBtn').style.display = 'block';

    const blobWorker = new Blob([`setInterval(() => postMessage(1), 250);`], { type: 'application/javascript' });
    workerMonitor = new Worker(URL.createObjectURL(blobWorker));

    workerMonitor.onmessage = () => {
        if (falandoAlerta || !voz.paused) return;
        const agora = Date.now();

        if (agora - inicioVigilia < 3000) {
            document.getElementById('monitorStatus').textContent = `Status: 🎧 Calibrando ${modoTexto}...`;
            return;
        }

        analisador.getByteFrequencyData(dadosSom);
        const volumeMedio = dadosSom.reduce((a, b) => a + b, 0) / dadosSom.length;
        const nivelVisual = Math.round(volumeMedio);

        if (volumeMedio > 1.5) {
            inicioSilencio = null;
            ultimoApito = 0;
            sincronizarTempoReal();
            document.getElementById('monitorStatus').textContent = `Status: 🎵 Som ativo (${modoTexto} | Nível: ${nivelVisual}) • ${minutosContadosNaSessao} min nesta sessão`;
        } else {
            if (!inicioSilencio) inicioSilencio = agora;
            const segSilencio = ((agora - inicioSilencio) / 1000).toFixed(1);
            document.getElementById('monitorStatus').textContent = `Status: ⏸️ Silêncio (${segSilencio}s)...`;

            if (agora - inicioSilencio >= 2000 && agora - ultimoApito >= 12000) {
                ultimoApito = agora;
                falandoAlerta = true;
                tocarSom();
                document.getElementById('monitorStatus').textContent = 'Status: 🚨 PAUSADO! Aperte o play!';
                setTimeout(() => { falandoAlerta = false; }, 3500);
            }
        }
    };

    stream.getTracks()[0].onended = encerrarVigilia;
}

// Botão Vigiar Aba (PC)
document.getElementById('vigiarAbaBtn').onclick = async () => {
    voz.play().then(() => { voz.pause(); voz.currentTime = 0; }).catch(() => {});
    try {
        encerrarVigilia();
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        if (stream.getAudioTracks().length === 0) {
            stream.getTracks().forEach(t => t.stop());
            alert("⚠️ Marque a caixinha 'Compartilhar áudio da guia' para o Tabitru ouvir!");
            return;
        }
        await iniciarAnaliseDeSomPC(stream, 'Aba Navegador');
    } catch (e) {
        alert("💻 Use este botão no computador para vigiar a aba do YouTube Music ou Spotify Web.");
    }
};

// Botão Celular (Modo Trabalho / Segundo Plano Real) ou Microfone no PC
document.getElementById('vigiarMicBtn').onclick = async () => {
    voz.play().then(() => { voz.pause(); voz.currentTime = 0; }).catch(() => {});
    encerrarVigilia();

    if (isMobile) {
        iniciarAncoraSegundoPlano();
        if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {});

        inicioVigiliaReal = Date.now();
        minutosContadosNaSessao = 0;
        let ultimoCheck = Date.now();

        document.getElementById('pararVigiliaBtn').style.display = 'block';
        document.getElementById('monitorStatus').innerHTML = '🟢 <strong>Vigília Ativa no Celular!</strong><br>Pode abrir o YT Music/Spotify e bloquear a tela. Apito de checagem a cada 25 min.';

        const blobWorker = new Blob([`setInterval(() => postMessage(1), 1000);`], { type: 'application/javascript' });
        workerMonitor = new Worker(URL.createObjectURL(blobWorker));

        workerMonitor.onmessage = () => {
            const agora = Date.now();
            sincronizarTempoReal();
            document.getElementById('monitorStatus').innerHTML = `🟢 <strong>Vigília Ativa (${minutosContadosNaSessao} min)</strong><br>Rodando em segundo plano. Próximo apito em ${25 - (minutosContadosNaSessao % 25)} min.`;

            if (agora - ultimoCheck >= 25 * 60000) {
                ultimoCheck = agora;
                tocarSom();
                if (navigator.vibrate) navigator.vibrate([400, 200, 400]);
            }
        };
        return;
    }

    // No PC, se clicar no segundo botão, usa o microfone para caixa de som externa
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
        });
        await iniciarAnaliseDeSomPC(stream, 'Microfone PC');
    } catch (e) {
        alert("⚠️ Permissão do microfone negada no computador.");
    }
};
