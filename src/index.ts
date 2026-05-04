import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { html } from 'hono/html'
import { newsApp } from './routes/news'
import { gameApp } from './routes/game'
import { gachaApp } from './routes/gacha'
import { aiApp } from './routes/ai'

const app = new Hono()

// ★超重要：すべてのアクセス元からの通信を許可する
app.use('/*', cors())

// GUIダッシュボード
app.get('/', (c) => {
  return c.html(html`
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Waza-Lab ガチャ＆資産庫ダッシュボード</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      background-color: #0f172a;
      color: #e2e8f0;
      font-family: 'Inter', sans-serif;
    }
    .cyber-panel {
      background: rgba(30, 41, 59, 0.7);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(56, 189, 248, 0.3);
      box-shadow: 0 0 20px rgba(56, 189, 248, 0.1);
    }
    .glow-ur {
      color: #fb7185;
      text-shadow: 0 0 15px rgba(251, 113, 133, 0.8), 0 0 30px rgba(251, 113, 133, 0.5);
      animation: pulse 2s infinite;
    }
    .glow-ssr {
      color: #facc15;
      text-shadow: 0 0 15px rgba(250, 204, 21, 0.8);
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }
    /* Table styles */
    th {
      background: rgba(15, 23, 42, 0.8);
      color: #38bdf8;
      text-transform: uppercase;
      font-size: 0.85rem;
      letter-spacing: 0.05em;
    }
    tr {
      border-bottom: 1px solid rgba(56, 189, 248, 0.2);
    }
    tr:last-child {
      border-bottom: none;
    }
    td {
      padding: 12px 16px;
    }
    /* Scrollbar */
    ::-webkit-scrollbar { width: 8px; }
    ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
    ::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.5); border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(56, 189, 248, 0.8); }
  </style>
</head>
<body class="min-h-screen p-8 flex flex-col items-center">
  <h1 class="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-center">Waza-Lab ガチャ＆資産庫ダッシュボード</h1>
  <p class="text-slate-400 mb-8 text-center text-sm tracking-widest">ASSET MANAGEMENT SYSTEM v2.0</p>

  <div class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
    
    <!-- Left: Gacha Panel -->
    <div class="cyber-panel rounded-xl p-6 flex flex-col items-center justify-center lg:col-span-1 border-t-4 border-t-cyan-400 h-full">
      <h2 class="text-xl font-semibold mb-6 flex items-center text-cyan-300">
        <span class="mr-2">🎲</span> 備品支給システム
      </h2>
      
      <button id="gachaBtn" class="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 px-6 rounded-lg shadow-lg transform transition active:scale-95 mb-8 border border-cyan-400">
        和座製作所 備品ガチャを引く
      </button>

      <div class="w-full bg-slate-900 rounded-lg p-6 flex flex-col items-center min-h-[160px] justify-center border border-slate-700 relative overflow-hidden">
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 to-transparent opacity-50"></div>
        <p class="text-slate-500 text-sm mb-2 z-10" id="resultLabel">RESULT</p>
        <div id="gachaResult" class="text-xl font-bold z-10 text-center">待機中...</div>
      </div>
    </div>

    <!-- Right: History Panel -->
    <div class="cyber-panel rounded-xl p-6 lg:col-span-2 border-t-4 border-t-blue-500 h-full">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-semibold text-blue-300 flex items-center">
          <span class="mr-2">📊</span> 最近の排出履歴 (SQLite Data)
        </h2>
        <button onclick="loadHistory()" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded border border-slate-600 transition">
          🔄 更新
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr>
              <th class="py-3 px-4 font-semibold text-sm">ID</th>
              <th class="py-3 px-4 font-semibold text-sm">アイテム名</th>
              <th class="py-3 px-4 font-semibold text-sm text-center">レアリティ</th>
              <th class="py-3 px-4 font-semibold text-sm text-right">排出日時</th>
            </tr>
          </thead>
          <tbody id="historyTableBody" class="text-sm">
            <tr><td colspan="4" class="text-center py-8 text-slate-500">読み込み中...</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- AI Chat Panel -->
  <div class="cyber-panel rounded-xl p-6 w-full max-w-6xl border-t-4 border-t-purple-500 mt-8">
    <h2 class="text-xl font-semibold mb-4 flex items-center justify-between text-purple-300">
      <div class="flex items-center"><span class="mr-2">🧠</span> 専属AIアシスタント (Ollama)</div>
      <button id="clearChatBtn" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded border border-slate-600 transition">🗑️ 履歴クリア</button>
    </h2>
    
    <div id="chatHistory" class="bg-slate-900/80 border border-slate-700 rounded-lg p-4 h-80 overflow-y-auto mb-4 flex flex-col gap-4 shadow-inner">
      <div class="flex justify-start">
        <div class="bg-slate-800 text-slate-200 p-3 rounded-lg rounded-tl-none max-w-[80%] border border-slate-700">
          こんにちは！Waza-Labの専属AIアシスタントです。ローカル環境（Ollama）で動いているので完全プライベートです。何かお手伝いできることはありますか？
        </div>
      </div>
    </div>
    
    <form id="chatForm" class="flex gap-3 relative">
      <input type="text" id="chatInput" placeholder="メッセージを入力してください..." required autocomplete="off"
             class="flex-1 bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition shadow-inner">
      <button type="submit" id="chatSubmit" class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform transition active:scale-95 border border-purple-400 disabled:opacity-50 flex items-center justify-center min-w-[120px]">
        送信
      </button>
    </form>
  </div>

  <script>
    // --- Gacha Logic ---
    const gachaBtn = document.getElementById('gachaBtn');
    const gachaResult = document.getElementById('gachaResult');
    const historyTableBody = document.getElementById('historyTableBody');

    function getRarityClass(rarity) {
      switch(rarity) {
        case 'UR': return 'glow-ur font-black text-3xl';
        case 'SSR': return 'glow-ssr font-bold text-2xl';
        case 'SR': return 'text-purple-400 font-bold';
        case 'R': return 'text-blue-400 font-semibold';
        default: return 'text-slate-300';
      }
    }

    gachaBtn.addEventListener('click', async () => {
      gachaBtn.disabled = true;
      gachaResult.innerHTML = '<span class="text-slate-400 animate-pulse">通信中...</span>';
      gachaResult.className = 'text-xl font-bold z-10 text-center';

      try {
        const res = await fetch('http://localhost:8787/gacha/pull');
        const data = await res.json();
        
        if (data.success) {
          const r = data.pulled.rarity;
          const n = data.pulled.name;
          gachaResult.innerHTML = \`[\${r}] \${n}\`;
          gachaResult.className = \`z-10 text-center transition-all duration-300 \${getRarityClass(r)}\`;
          await loadHistory();
        }
      } catch (err) {
        gachaResult.innerHTML = '<span class="text-red-500">エラーが発生しました</span>';
      } finally {
        gachaBtn.disabled = false;
      }
    });

    async function loadHistory() {
      try {
        const res = await fetch('http://localhost:8787/gacha/history');
        const data = await res.json();
        
        historyTableBody.innerHTML = '';
        if (data.history.length === 0) {
          historyTableBody.innerHTML = '<tr><td colspan="4" class="text-center py-8 text-slate-500">履歴がありません</td></tr>';
          return;
        }

        data.history.forEach(row => {
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-slate-800/50 transition-colors';
          const dateStr = row.created_at ? row.created_at.replace('T', ' ').substring(0, 19) : '-';
          
          tr.innerHTML = \`
            <td class="text-slate-500">#\${row.id}</td>
            <td class="font-medium text-slate-200">\${row.item}</td>
            <td class="text-center">
              <span class="px-2 py-1 rounded text-xs font-bold bg-slate-800 border border-slate-700 \${getRarityClass(row.rarity).split(' ')[0]}">\${row.rarity}</span>
            </td>
            <td class="text-right text-slate-400 text-xs tracking-wider">\${dateStr}</td>
          \`;
          historyTableBody.appendChild(tr);
        });
      } catch (err) {
        historyTableBody.innerHTML = '<tr><td colspan="4" class="text-center py-8 text-red-500">履歴の取得に失敗しました</td></tr>';
      }
    }
    loadHistory();

    // --- AI Chat Logic ---
    let chatMessages = [];
    
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatHistory = document.getElementById('chatHistory');
    const chatSubmit = document.getElementById('chatSubmit');
    const clearChatBtn = document.getElementById('clearChatBtn');

    // 初期メッセージ
    const initialMessage = "こんにちは！Waza-Labの専属AIアシスタントです。ローカル環境（Ollama）で動いているので完全プライベートです。何かお手伝いできることはありますか？";

    clearChatBtn.addEventListener('click', () => {
      chatMessages = [];
      chatHistory.innerHTML = '';
      appendMessage(initialMessage, 'ai');
    });

    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      // ユーザーのメッセージを配列とUIに追加
      chatMessages.push({ role: "user", content: text });
      appendMessage(text, 'user');
      chatInput.value = '';
      
      // ローディング表示
      const loadingId = appendLoading();
      chatSubmit.disabled = true;

      try {
        const res = await fetch('http://localhost:8787/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: chatMessages })
        });
        
        // サーバーが500等のエラーを返した場合でもJSONとしてパースを試みる
        const data = await res.json();
        
        document.getElementById(loadingId)?.remove();
        
        if (!res.ok) {
          appendMessage(data.reply || 'エラーが発生しました', 'error');
        } else {
          // AIの返答を配列とUIに追加
          chatMessages.push({ role: "assistant", content: data.reply });
          appendMessage(data.reply, 'ai');
        }
      } catch (err) {
        document.getElementById(loadingId)?.remove();
        appendMessage('通信エラー: サーバーに接続できません。HonoかOllamaが動いているか確認してください。', 'error');
      } finally {
        chatSubmit.disabled = false;
        chatInput.focus();
      }
    });

    function appendMessage(text, sender) {
      const wrapper = document.createElement('div');
      wrapper.className = \`flex \${sender === 'user' ? 'justify-end' : 'justify-start'}\`;
      
      const bubble = document.createElement('div');
      
      if (sender === 'user') {
        bubble.className = 'bg-cyan-700 text-white p-3 rounded-lg rounded-tr-none max-w-[80%] whitespace-pre-wrap shadow-md';
      } else if (sender === 'error') {
        bubble.className = 'bg-red-900/40 text-red-200 border border-red-700 p-3 rounded-lg rounded-tl-none max-w-[80%] whitespace-pre-wrap';
      } else {
        bubble.className = 'bg-slate-800 text-slate-200 p-3 rounded-lg rounded-tl-none max-w-[80%] border border-slate-700 whitespace-pre-wrap shadow-md';
      }
      
      bubble.textContent = text;
      wrapper.appendChild(bubble);
      chatHistory.appendChild(wrapper);
      
      chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function appendLoading() {
      const id = 'loading-' + Date.now();
      const wrapper = document.createElement('div');
      wrapper.id = id;
      wrapper.className = 'flex justify-start';
      
      wrapper.innerHTML = \`
        <div class="bg-slate-800/80 text-slate-400 p-3 rounded-lg rounded-tl-none border border-slate-700 flex items-center gap-3 shadow-md">
          <svg class="animate-spin h-5 w-5 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="animate-pulse font-medium">AIが思考中...</span>
        </div>
      \`;
      
      chatHistory.appendChild(wrapper);
      chatHistory.scrollTop = chatHistory.scrollHeight;
      return id;
    }
  </script>
</body>
</html>
  `)
})

// ルーター連結
app.route('/news', newsApp)
app.route('/game', gameApp)
app.route('/gacha', gachaApp)
app.route('/ai', aiApp) // ★AIアプリ連結

// システム情報API
app.get('/sys/info', (c) => {
  return c.json({
    project: "Waza-Lab API",
    runtime: "Bun",
    version: Bun.version,
    uptime_seconds: process.uptime(),
    status: "Active",
    time: new Date().toISOString()
  })
})

export default {
  port: 8787,
  fetch: app.fetch,
}