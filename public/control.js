(() => {
  const socket = io();

  const usernameInput = document.getElementById('usernameInput');
  const eulerKeyInput = document.getElementById('eulerKeyInput');
  const btnConnect = document.getElementById('btnConnect');
  const btnDisconnect = document.getElementById('btnDisconnect');
  const statusBadge = document.getElementById('statusBadge');
  const statusMsg = document.getElementById('statusMsg');
  const viewerInfo = document.getElementById('viewerInfo');
  const overlayUrlEl = document.getElementById('overlayUrl');
  const btnCopyUrl = document.getElementById('btnCopyUrl');

  const simNameInput = document.getElementById('simNameInput');
  const btnSimCast = document.getElementById('btnSimCast');
  const btnSimFollow = document.getElementById('btnSimFollow');
  const btnSimLike25 = document.getElementById('btnSimLike25');
  const btnSimLike100 = document.getElementById('btnSimLike100');
  const btnAutoDemo = document.getElementById('btnAutoDemo');
  const btnResetLb = document.getElementById('btnResetLb');
  const ctrlRoundInfo = document.getElementById('ctrlRoundInfo');
  const roundDurationSelect = document.getElementById('roundDurationSelect');
  const btnFinishRound = document.getElementById('btnFinishRound');
  const btnToggleTts = document.getElementById('btnToggleTts');
  const ttsVoiceSelect = document.getElementById('ttsVoiceSelect');
  const btnTestTts = document.getElementById('btnTestTts');
  const lanQrImg = document.getElementById('lanQrImg');
  const lanUrlSelect = document.getElementById('lanUrlSelect');
  const logList = document.getElementById('logList');
  const lbBody = document.getElementById('lbBody');

  const overlayUrl = `${window.location.origin}/`;
  overlayUrlEl.textContent = overlayUrl;

  const savedUsername = localStorage.getItem('tiktok_last_username');
  if (savedUsername) usernameInput.value = savedUsername;
  const savedEulerKey = localStorage.getItem('tiktok_euler_key');
  if (savedEulerKey) eulerKeyInput.value = savedEulerKey;

  async function loadLanQr(selectedUrl = '') {
    try {
      const qs = selectedUrl ? `?url=${encodeURIComponent(selectedUrl)}` : '';
      const res = await fetch(`/api/lan-qr${qs}`);
      const data = await res.json();
      if (data.qrDataUrl) lanQrImg.src = data.qrDataUrl;
      if (Array.isArray(data.candidates) && data.candidates.length > 0) {
        if (lanUrlSelect.options.length === 0) {
          lanUrlSelect.innerHTML = data.candidates.map((c) => {
            const tag = c.isVirtual ? ' (Ảo/VPN)' : '';
            return `<option value="${escapeHtml(c.url)}">${escapeHtml(c.url)} — ${escapeHtml(c.iface)}${tag}</option>`;
          }).join('');
        }
        lanUrlSelect.value = data.primaryUrl;
      } else {
        lanUrlSelect.innerHTML = `<option value="${escapeHtml(data.primaryUrl)}">${escapeHtml(data.primaryUrl)}</option>`;
      }
    } catch {
      // Ignore QR load error
    }
  }
  lanUrlSelect.addEventListener('change', () => loadLanQr(lanUrlSelect.value));
  loadLanQr();

  let autoTimer = null;

  function addLog(type, text) {
    const item = document.createElement('div');
    item.className = `log-item ${type || ''}`;
    const time = new Date().toLocaleTimeString('vi-VN');
    item.textContent = `[${time}] ${text}`;
    logList.prepend(item);
    while (logList.children.length > 80) {
      logList.removeChild(logList.lastChild);
    }
  }

  function renderStatus(conn) {
    if (!conn) return;
    statusBadge.className = `badge ${conn.status || ''}`;
    statusBadge.textContent = String(conn.status || 'idle').toUpperCase();
    statusMsg.textContent = conn.message || '';
    if (conn.status === 'connected') {
      viewerInfo.textContent = `Đang xem: ${conn.viewerCount || 0} • Room ID: ${conn.roomId || '-'}`;
    } else {
      viewerInfo.textContent = '';
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderLeaderboard(list) {
    if (!Array.isArray(list) || list.length === 0) {
      lbBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748b;">Chưa có dữ liệu</td></tr>';
      return;
    }
    lbBody.innerHTML = list.map((item, idx) => `
      <tr>
        <td><b>#${idx + 1}</b></td>
        <td>${escapeHtml(item.nickname)}</td>
        <td>${item.fishCount || 0}</td>
        <td>${escapeHtml(item.bestFish || '-')} (${item.bestWeight || 0}kg)</td>
        <td><b style="color:#38bdf8">${Number(item.score || 0).toLocaleString('vi-VN')}</b></td>
      </tr>
    `).join('');
  }

  function emitSim(kind) {
    socket.emit('sim:event', {
      kind,
      username: simNameInput.value.trim()
    });
  }

  btnConnect.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    const apiKey = eulerKeyInput.value.trim();
    if (!username) {
      alert('Hãy nhập @username kênh TikTok!');
      return;
    }
    localStorage.setItem('tiktok_last_username', username);
    localStorage.setItem('tiktok_euler_key', apiKey);
    socket.emit('tiktok:connect', { username, apiKey });
  });

  usernameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') btnConnect.click();
  });

  btnDisconnect.addEventListener('click', () => {
    socket.emit('tiktok:disconnect');
  });

  btnCopyUrl.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(overlayUrl);
      btnCopyUrl.textContent = 'Đã Copy!';
      setTimeout(() => { btnCopyUrl.textContent = 'Copy'; }, 1500);
    } catch {
      alert(`Copy đường dẫn này: ${overlayUrl}`);
    }
  });

  btnSimCast.addEventListener('click', () => emitSim('cast'));
  btnSimFollow.addEventListener('click', () => emitSim('follow'));
  btnSimLike25.addEventListener('click', () => emitSim('like25'));
  btnSimLike100.addEventListener('click', () => emitSim('like100'));

  document.querySelectorAll('[data-sim]').forEach((btn) => {
    btn.addEventListener('click', () => emitSim(btn.getAttribute('data-sim')));
  });

  let simAutoEnabled = false;

  function renderSimAuto(enabled) {
    simAutoEnabled = Boolean(enabled);
    btnAutoDemo.textContent = simAutoEnabled ? '🤖 Auto Giả Lập: ĐANG BẬT' : '🤖 Auto Giả Lập: TẮT';
    btnAutoDemo.className = simAutoEnabled ? 'btn-green' : 'btn-slate';
  }

  btnAutoDemo.addEventListener('click', () => {
    socket.emit('sim:auto', { enabled: !simAutoEnabled });
  });

  btnResetLb.addEventListener('click', () => {
    if (confirm('Xóa toàn bộ điểm trên bảng xếp hạng?')) {
      socket.emit('leaderboard:reset');
    }
  });

  let ttsState = { enabled: true, voice: 'vi-VN-HoaiMyNeural' };
  let roundState = { roundNumber: 1, durationSec: 300, endsAt: Date.now() + 300000 };

  function updateCtrlRoundText() {
    const secLeft = Math.max(0, Math.ceil((roundState.endsAt - Date.now()) / 1000));
    const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
    const ss = String(secLeft % 60).padStart(2, '0');
    ctrlRoundInfo.textContent = `Ván #${roundState.roundNumber} • ${mm}:${ss}`;
  }
  setInterval(updateCtrlRoundText, 1000);

  function renderRound(round) {
    if (!round) return;
    roundState = round;
    if (round.durationSec) roundDurationSelect.value = String(round.durationSec);
    updateCtrlRoundText();
  }

  roundDurationSelect.addEventListener('change', () => {
    socket.emit('round:config', { durationSec: Number(roundDurationSelect.value) });
  });

  btnFinishRound.addEventListener('click', () => {
    socket.emit('round:finishNow');
  });

  function renderTts(cfg) {
    if (!cfg) return;
    ttsState = { ...ttsState, ...cfg };
    btnToggleTts.textContent = ttsState.enabled ? '🗣️ Giọng Đọc AI: BẬT' : '🔇 Giọng Đọc AI: TẮT';
    btnToggleTts.className = ttsState.enabled ? 'btn-green' : 'btn-slate';
    if (ttsState.voice) ttsVoiceSelect.value = ttsState.voice;
  }

  btnToggleTts.addEventListener('click', () => {
    socket.emit('tts:config', { enabled: !ttsState.enabled });
  });

  ttsVoiceSelect.addEventListener('change', () => {
    socket.emit('tts:config', { voice: ttsVoiceSelect.value });
  });

  btnTestTts.addEventListener('click', () => {
    const sample = 'Chúc mừng Minh Anh vừa câu được Cá Voi Thần và vươn lên top một!';
    const audio = new Audio(`/api/tts?text=${encodeURIComponent(sample)}&voice=${encodeURIComponent(ttsVoiceSelect.value)}`);
    audio.play().catch(() => alert('Trình duyệt chặn autoplay, hãy bấm lại nút nghe thử!'));
  });

  socket.on('connect', () => addLog('system', 'Đã kết nối tới server cục bộ.'));
  socket.on('state:sync', (data) => {
    renderStatus(data.connection);
    renderLeaderboard(data.leaderboard);
    if (data.tts) renderTts(data.tts);
    if (data.round) renderRound(data.round);
    if (typeof data.simAuto === 'boolean') renderSimAuto(data.simAuto);
  });
  socket.on('sim:autoSync', (cfg) => renderSimAuto(cfg?.enabled));
  socket.on('round:sync', renderRound);
  socket.on('tts:config', renderTts);
  socket.on('tiktok:status', renderStatus);
  socket.on('leaderboard:update', renderLeaderboard);
  socket.on('log:event', (ev) => addLog(ev.type, ev.text));
})();
