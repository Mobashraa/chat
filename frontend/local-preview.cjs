/* eslint-disable @typescript-eslint/no-require-imports */
const http = require('http');

const html = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ChatPlatform</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #f9fafb; color: #1f2937; }
    .app { display: flex; min-height: 100vh; }
    aside { width: 256px; background: white; border-right: 1px solid #e5e7eb; padding: 24px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
    h1 { margin: 0 0 32px; font-size: 24px; letter-spacing: -0.03em; color: #111827; }
    .nav { display: grid; gap: 8px; }
    .nav button { border: 0; background: transparent; color: #4b5563; text-align: left; padding: 12px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .nav button.active { background: #eff6ff; color: #1d4ed8; }
    main { flex: 1; padding: 40px; overflow: auto; }
    .panel { max-width: 900px; margin: 0 auto; background: white; border: 1px solid #f3f4f6; border-radius: 16px; padding: 32px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
    h2 { margin: 0 0 24px; font-size: 30px; letter-spacing: -0.03em; color: #1f2937; }
    h3 { margin: 0 0 10px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
    .source, .integration { border: 1px solid #e5e7eb; background: #f9fafb; border-radius: 12px; padding: 24px; cursor: pointer; transition: .15s; }
    .source { text-align: center; }
    .source:hover, .integration:hover { border-color: #3b82f6; background: #eff6ff; }
    .icon { width: 54px; height: 54px; margin: 0 auto 14px; border-radius: 14px; background: #dbeafe; color: #1d4ed8; display: grid; place-items: center; }
    .icon svg { width: 28px; height: 28px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .integration { display: flex; align-items: center; gap: 16px; }
    .integration-icon { width: 48px; height: 48px; border-radius: 10px; color: white; display: grid; place-items: center; font-weight: 800; flex: 0 0 auto; }
    .muted { color: #6b7280; font-size: 14px; }
    .form { display: grid; gap: 18px; }
    label { display: grid; gap: 8px; font-weight: 700; color: #374151; font-size: 14px; }
    input, textarea, select { width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; color: #1f2937; background: white; font: inherit; }
    textarea { min-height: 110px; resize: vertical; }
    .button { border: 0; background: #111827; color: white; border-radius: 8px; padding: 12px 18px; font-weight: 700; cursor: pointer; }
    .button.blue { background: #2563eb; }
    .row { display: flex; gap: 24px; align-items: flex-start; }
    .grow { flex: 1; }
    .chat { width: 100%; max-width: 384px; height: 500px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 20px 25px rgba(0,0,0,.12); background: white; }
    .chat.dark { background: #111827; border-color: #374151; color: #f9fafb; }
    .chat-header { background: #2563eb; color: white; padding: 16px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .bot-mark { width: 30px; height: 30px; border-radius: 999px; background: rgba(255,255,255,.2); display: grid; place-items: center; flex: 0 0 auto; }
    .bot-mark svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .chat.dark .chat-header { background: #1f2937; border-bottom: 1px solid #374151; }
    .messages { flex: 1; background: #f9fafb; padding: 16px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
    .chat.dark .messages { background: #1f2937; }
    .bubble { max-width: 85%; padding: 12px; border-radius: 16px; white-space: pre-wrap; }
    .user { align-self: flex-end; background: #3b82f6; color: white; border-bottom-right-radius: 2px; }
    .bot { align-self: flex-start; background: #e5e7eb; color: #1f2937; border-bottom-left-radius: 2px; }
    .chat.dark .bot { background: #374151; color: #f9fafb; }
    .composer { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #e5e7eb; background: white; }
    .chat.dark .composer { background: #111827; border-color: #374151; }
    .composer input { flex: 1; }
    pre { margin: 0; background: #111827; color: #f3f4f6; border-radius: 8px; padding: 48px 16px 16px; overflow: auto; }
    .embed-code { position: relative; margin: 0 0 20px; }
    .copy-code { position: absolute; top: 10px; right: 10px; border: 0; background: #2563eb; color: #fff; border-radius: 6px; padding: 8px 12px; font-size: 12px; font-weight: 800; cursor: pointer; }
    .copy-code:hover { background: #1d4ed8; }
    .back { border: 0; background: transparent; color: #2563eb; font-weight: 700; cursor: pointer; margin-bottom: 20px; padding: 0; }
    .status { margin-top: 16px; padding: 14px; border: 1px solid #bfdbfe; background: #eff6ff; color: #1e40af; border-radius: 8px; font-weight: 700; }
    .drop { border: 2px dashed #93c5fd; border-radius: 16px; padding: 40px; text-align: center; cursor: pointer; background: white; }
    .drop:hover { background: #eff6ff; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="app">
    <aside>
      <h1>ChatPlatform</h1>
      <div class="nav">
        <button class="active" data-tab="sources">Data Sources</button>
        <button data-tab="customization">Customization</button>
        <button data-tab="leads">Leads</button>
        <button data-tab="embed">Embed on Website</button>
        <button data-tab="integrations">Integrations</button>
      </div>
    </aside>
    <main>
      <section id="sources" class="panel">
        <div id="sourceGrid">
          <h2>Data Sources</h2>
          <div class="grid">
            <button class="source" data-source="files"><div class="icon"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/></svg></div><h3>Files</h3><p class="muted">Upload PDF, DOCX, TXT</p></button>
            <button class="source" data-source="website"><div class="icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 0 20"/><path d="M12 2a15.3 15.3 0 0 0 0 20"/></svg></div><h3>Website</h3><p class="muted">Crawl your website URLs</p></button>
            <button class="source" data-source="qa"><div class="icon"><svg viewBox="0 0 24 24"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M9 9h6"/><path d="M9 13h4"/></svg></div><h3>Q&A</h3><p class="muted">Add explicit questions & answers</p></button>
            <button class="source" data-source="notion"><div class="icon"><svg viewBox="0 0 24 24"><path d="M4 3h12l4 4v14H4z"/><path d="M16 3v5h5"/><path d="M8 12h8"/><path d="M8 16h8"/></svg></div><h3>Notion</h3><p class="muted">Connect your Notion pages</p></button>
          </div>
        </div>
        <div id="sourceForm" class="hidden">
          <button class="back" id="backSources">Back to Sources</button>
          <h2 id="sourceTitle">Data Source</h2>

          <div id="filesForm" class="source-mode hidden">
            <div class="drop" id="fileDrop">
              <div class="icon"><svg viewBox="0 0 24 24"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M20 16v4H4v-4"/></svg></div>
              <h3>Click to select a file</h3>
              <p class="muted">Supported by this preview: TXT-like readable files. PDF/DOCX upload is accepted but not parsed yet.</p>
              <input id="fileInput" type="file" accept=".pdf,.docx,.txt" class="hidden">
            </div>
          </div>

          <div id="websiteForm" class="source-mode hidden form">
            <label>Website URL <input id="websiteUrl" type="url" placeholder="https://example.com"></label>
            <button class="button" id="crawlWebsite">Fetch</button>
          </div>

          <div id="qaForm" class="source-mode hidden form">
            <label>Question <input id="qaQuestion" placeholder="What is your refund policy?"></label>
            <label>Answer <textarea id="qaAnswer" placeholder="Write the answer your bot should use."></textarea></label>
            <button class="button" id="saveQa">Save Q&A</button>
          </div>

          <div id="notionForm" class="source-mode hidden form">
            <label>Notion Page URL <input id="notionUrl" type="url" placeholder="https://www.notion.so/..."></label>
            <button class="button" id="saveNotion">Connect Page</button>
          </div>

          <div id="sourceStatus" class="status hidden"></div>
          <div id="sourceChat" class="hidden" style="margin-top:32px;">
            <h3 style="text-align:center;margin-bottom:20px;">Test Your Knowledge Base</h3>
            <div class="chat-wrap"></div>
          </div>
        </div>
      </section>
      <section id="customization" class="panel hidden">
        <div class="row">
          <div class="grow">
            <h2>Customization</h2>
            <div class="form">
              <label>Chatbot Name <input id="botName" value="My Custom Bot"></label>
              <label>Base Prompt <textarea id="basePrompt">You are a helpful AI assistant.</textarea></label>
              <label>Theme <select id="theme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
              <button class="button" id="saveConfig">Save Changes</button>
            </div>
          </div>
          <div class="chat-wrap"></div>
        </div>
      </section>
      <section id="leads" class="panel hidden">
        <div class="row">
          <div class="grow">
            <h2>Lead Collection</h2>
            <label><span><input type="checkbox" id="collectLeads"> Collect user information</span></label>
            <label>Lead Form Title <input id="leadTitle" value="Let's know each other!"></label>
          </div>
          <div class="chat-wrap"></div>
        </div>
      </section>
      <section id="embed" class="panel hidden">
        <h2>Embed on Website</h2>
        <h3>Add a Chat Bubble</h3>
        <div class="embed-code">
          <button class="copy-code" data-copy-target="scriptCode">Copy</button>
          <pre id="scriptCode">&lt;script src="http://localhost:3000/embed.js" data-bot-id="default"&gt;&lt;/script&gt;</pre>
        </div>
        <h3>Embed via Iframe</h3>
        <div class="embed-code">
          <button class="copy-code" data-copy-target="iframeCode">Copy</button>
          <pre id="iframeCode">&lt;iframe src="http://localhost:3000/chat/default" style="position:fixed;right:0;bottom:0;width:440px;height:680px;max-width:100vw;max-height:100vh;border:0;background:transparent;z-index:999999;" frameborder="0" allowtransparency="true"&gt;&lt;/iframe&gt;</pre>
        </div>
      </section>
      <section id="integrations" class="panel hidden">
        <h2>Integrations</h2>
        <div class="grid">
          <div class="integration"><div class="integration-icon" style="background:#f97316;">Z</div><div><h3>Zapier</h3><p class="muted">Connect to 5000+ apps</p></div></div>
          <div class="integration"><div class="integration-icon" style="background:#22c55e;">W</div><div><h3>WhatsApp</h3><p class="muted">Deploy as WhatsApp bot</p></div></div>
          <div class="integration"><div class="integration-icon" style="background:#7c3aed;">#</div><div><h3>Slack</h3><p class="muted">Answer in Slack channels</p></div></div>
          <div class="integration"><div class="integration-icon" style="background:#3b82f6;">&lt;/&gt;</div><div><h3>API Access</h3><p class="muted">Build your own UI</p></div></div>
        </div>
      </section>
    </main>
  </div>
  <template id="chatTemplate">
    <div class="chat">
      <div class="chat-header"><div class="bot-mark"><svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4"/><path d="M8.5 13h.01"/><path d="M15.5 13h.01"/><path d="M9 18v2"/><path d="M15 18v2"/></svg></div><span class="chat-title">My Custom Bot</span></div>
      <div class="messages"><p class="muted" style="text-align:center;margin-top:40px;">Start a conversation!</p></div>
      <div class="composer"><input placeholder="Ask me anything..."><button class="button blue">Send</button></div>
    </div>
  </template>
  <script>
    const state = {
      botId: 'default',
      name: 'My Custom Bot',
      theme: 'light',
      collect_leads: false,
      lead_title: "Let's know each other!",
      embed: {
        script: '<scr' + 'ipt src="http://localhost:3000/embed.js" data-bot-id="default"></scr' + 'ipt>',
        iframe: '<iframe src="http://localhost:3000/chat/default" style="position:fixed;right:0;bottom:0;width:440px;height:680px;max-width:100vw;max-height:100vh;border:0;background:transparent;z-index:999999;" frameborder="0" allowtransparency="true"></iframe>'
      }
    };
    const sections = [...document.querySelectorAll('main section')];
    const nav = [...document.querySelectorAll('.nav button')];
    const sourceNames = { files: 'Upload Files', website: 'Crawl Website', qa: 'Q&A Pairs', notion: 'Connect Notion' };
    const sourceGrid = document.querySelector('#sourceGrid');
    const sourceForm = document.querySelector('#sourceForm');
    const sourceStatus = document.querySelector('#sourceStatus');
    const sourceChat = document.querySelector('#sourceChat');
    const updateEmbedCodes = () => {
      document.querySelector('#scriptCode').textContent = state.embed.script;
      document.querySelector('#iframeCode').textContent = state.embed.iframe;
    };
    document.querySelectorAll('[data-copy-target]').forEach((button) => {
      button.addEventListener('click', async () => {
        const target = document.querySelector('#' + button.dataset.copyTarget);
        const text = target ? target.textContent : '';
        try {
          await navigator.clipboard.writeText(text);
          button.textContent = 'Copied';
          setTimeout(() => { button.textContent = 'Copy'; }, 1400);
        } catch {
          button.textContent = 'Select code';
          setTimeout(() => { button.textContent = 'Copy'; }, 1400);
        }
      });
    });
    const syncBot = (data) => {
      if (data.bot_id) state.botId = data.bot_id;
      if (data.bot && data.bot.name) state.name = data.bot.name;
      if (data.embed) state.embed = data.embed;
      document.querySelector('#botName').value = state.name;
      updateEmbedCodes();
      renderChats();
    };
    const setStatus = (message, isError = false) => {
      sourceStatus.textContent = message;
      sourceStatus.classList.remove('hidden');
      sourceStatus.style.borderColor = isError ? '#fecaca' : '#bfdbfe';
      sourceStatus.style.background = isError ? '#fef2f2' : '#eff6ff';
      sourceStatus.style.color = isError ? '#991b1b' : '#1e40af';
      sourceChat.classList.toggle('hidden', isError);
      renderChats();
    };
    const renderChats = () => {
      document.querySelectorAll('.chat-wrap').forEach((wrap) => {
        wrap.innerHTML = document.querySelector('#chatTemplate').innerHTML;
        const chat = wrap.querySelector('.chat');
        chat.classList.toggle('dark', state.theme === 'dark');
        wrap.querySelector('.chat-title').textContent = state.name || 'AI Assistant';
        const input = wrap.querySelector('.composer input');
        const button = wrap.querySelector('.composer button');
        const messages = wrap.querySelector('.messages');
        const send = async () => {
          const content = input.value.trim();
          if (!content) return;
          messages.innerHTML = '';
          messages.insertAdjacentHTML('beforeend', '<div class="bubble user"></div>');
          messages.lastElementChild.textContent = content;
          input.value = '';
          button.disabled = true;
          try {
            const res = await fetch('http://localhost:8000/api/chat/', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ bot_id: state.botId, messages: [{ role: 'user', content }] })
            });
            const data = await res.json();
            messages.insertAdjacentHTML('beforeend', '<div class="bubble bot"></div>');
            messages.lastElementChild.textContent = data.content || data.detail || 'No response';
          } catch {
            messages.insertAdjacentHTML('beforeend', '<div class="bubble bot">Error: Could not connect to the bot.</div>');
          } finally {
            button.disabled = false;
          }
        };
        button.addEventListener('click', send);
        input.addEventListener('keydown', (event) => { if (event.key === 'Enter') send(); });
      });
    };
    nav.forEach((button) => button.addEventListener('click', () => {
      nav.forEach((item) => item.classList.toggle('active', item === button));
      sections.forEach((section) => section.classList.toggle('hidden', section.id !== button.dataset.tab));
      renderChats();
    }));
    document.querySelectorAll('[data-source]').forEach((card) => {
      card.addEventListener('click', () => {
        const source = card.dataset.source;
        sourceGrid.classList.add('hidden');
        sourceForm.classList.remove('hidden');
        sourceStatus.classList.add('hidden');
        sourceChat.classList.add('hidden');
        document.querySelector('#sourceTitle').textContent = sourceNames[source];
        document.querySelectorAll('.source-mode').forEach((mode) => mode.classList.add('hidden'));
        document.querySelector('#' + source + 'Form').classList.remove('hidden');
      });
    });
    document.querySelector('#backSources').addEventListener('click', () => {
      sourceForm.classList.add('hidden');
      sourceGrid.classList.remove('hidden');
    });
    document.querySelector('#fileDrop').addEventListener('click', () => document.querySelector('#fileInput').click());
    document.querySelector('#fileInput').addEventListener('change', async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      setStatus('Uploading and processing...');
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('http://localhost:8000/api/documents/upload', { method: 'POST', body: formData });
        const data = await res.json();
        setStatus(res.ok ? 'Success: ' + data.filename + ' has been trained.' : 'Error: ' + data.detail, !res.ok);
      } catch {
        setStatus('Upload failed. Check that the backend is running on localhost:8000.', true);
      }
    });
    document.querySelector('#crawlWebsite').addEventListener('click', async () => {
      const url = document.querySelector('#websiteUrl').value.trim();
      if (!url) return setStatus('Please enter a website URL.', true);
      setStatus('Crawling and processing...');
      try {
        const res = await fetch('http://localhost:8000/api/documents/crawl', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (res.ok) {
          syncBot(data);
          setStatus('Success: ' + data.url + ' has been scraped, trained, and synced to the chatbot preview.');
        } else {
          setStatus('Error: ' + data.detail, true);
        }
      } catch {
        setStatus('Crawling failed. Check that the backend is running on localhost:8000.', true);
      }
    });
    document.querySelector('#saveQa').addEventListener('click', async () => {
      const question = document.querySelector('#qaQuestion').value.trim();
      const answer = document.querySelector('#qaAnswer').value.trim();
      if (!question || !answer) return setStatus('Please enter both a question and answer.', true);
      setStatus('Saving Q&A...');
      try {
        const res = await fetch('http://localhost:8000/api/documents/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: question, content: answer })
        });
        const data = await res.json();
        setStatus(res.ok ? 'Success: ' + data.title + ' has been embedded.' : 'Error: ' + data.detail, !res.ok);
      } catch {
        setStatus('Q&A save failed. Check that the backend is running on localhost:8000.', true);
      }
    });
    document.querySelector('#saveNotion').addEventListener('click', async () => {
      const url = document.querySelector('#notionUrl').value.trim();
      if (!url) return setStatus('Please enter a Notion page URL.', true);
      setStatus('Connecting page...');
      try {
        const res = await fetch('http://localhost:8000/api/documents/crawl', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (res.ok) {
          syncBot(data);
          setStatus('Success: ' + data.url + ' has been connected and synced to the chatbot preview.');
        } else {
          setStatus('Error: ' + data.detail, true);
        }
      } catch {
        setStatus('Notion connection failed. Check that the backend is running on localhost:8000.', true);
      }
    });
    document.querySelector('#botName').addEventListener('input', (event) => { state.name = event.target.value; renderChats(); });
    document.querySelector('#theme').addEventListener('change', (event) => { state.theme = event.target.value; renderChats(); });
    document.querySelector('#collectLeads').addEventListener('change', (event) => { state.collect_leads = event.target.checked; });
    document.querySelector('#leadTitle').addEventListener('input', (event) => { state.lead_title = event.target.value; });
    document.querySelector('#saveConfig').addEventListener('click', async () => {
      await fetch('http://localhost:8000/api/bot/' + encodeURIComponent(state.botId), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) });
      alert('Settings saved!');
    });
    updateEmbedCodes();
    renderChats();
  </script>
</body>
</html>`;

const chatOnlyHtml = (botId) => String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Chatbot</title>
  <style>
    * { box-sizing: border-box; }
    html, body { width: 100%; height: 100%; margin: 0; background: transparent; font-family: Arial, Helvetica, sans-serif; }
    body { overflow: hidden; }
    .widget { position: fixed; inset: 0; pointer-events: none; background: transparent; }
    .dock { position: absolute; right: 20px; bottom: 20px; display: flex; flex-direction: column; align-items: flex-end; gap: 16px; pointer-events: auto; }
    .chat { width: 380px; max-width: calc(100vw - 40px); height: 560px; max-height: calc(100vh - 110px); border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; display: none; flex-direction: column; background: #ffffff; color: #1f2937; box-shadow: 0 20px 35px rgba(0,0,0,.18); }
    .chat.open { display: flex; }
    .chat-header { background: #2563eb; color: #ffffff; padding: 16px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .avatar { width: 32px; height: 32px; border-radius: 999px; background: rgba(255,255,255,.2); display: grid; place-items: center; }
    .messages { flex: 1; background: #f9fafb; padding: 16px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
    .empty { color: #9ca3af; text-align: center; margin: auto; }
    .bubble { max-width: 85%; padding: 12px; border-radius: 16px; line-height: 1.4; white-space: pre-wrap; word-break: break-word; }
    .user { align-self: flex-end; background: #3b82f6; color: white; border-bottom-right-radius: 3px; }
    .bot { align-self: flex-start; background: #e5e7eb; color: #1f2937; border-bottom-left-radius: 3px; }
    .composer { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #e5e7eb; background: #ffffff; }
    input { flex: 1; min-width: 0; border: 1px solid #d1d5db; border-radius: 12px; padding: 12px; color: #1f2937; font: inherit; outline: none; }
    input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .15); }
    .send { border: 0; border-radius: 12px; padding: 0 18px; background: #2563eb; color: white; font-weight: 700; cursor: pointer; }
    .send:disabled { opacity: .55; cursor: not-allowed; }
    .powered { background: #f9fafb; color: #9ca3af; text-align: center; font-size: 10px; padding: 6px; }
    .launcher { width: 64px; height: 64px; border: 0; border-radius: 999px; background: #2563eb; color: #ffffff; box-shadow: 0 18px 30px rgba(37,99,235,.32); cursor: pointer; display: grid; place-items: center; font-weight: 800; }
    .launcher svg { width: 28px; height: 28px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .launcher:hover { background: #1d4ed8; }
    .launcher .close { display: none; font-size: 34px; line-height: 1; }
    .launcher.open .label { display: none; }
    .launcher.open .close { display: block; }
    .launcher.dark { background: #111827; box-shadow: 0 18px 30px rgba(17,24,39,.35); }
    .launcher.dark:hover { background: #1f2937; }
    .chat.dark { background: #111827; border-color: #374151; color: #f9fafb; }
    .chat.dark .chat-header { background: #1f2937; border-bottom: 1px solid #374151; }
    .chat.dark .messages { background: #1f2937; }
    .chat.dark .bot { background: #374151; color: #f9fafb; }
    .chat.dark .composer { background: #111827; border-color: #374151; }
    .chat.dark .powered { background: #111827; color: #6b7280; }
    .chat.dark input { background: #1f2937; border-color: #374151; color: #f9fafb; }
    .chat.dark input::placeholder { color: #9ca3af; }
    .lead-form { margin: auto 0; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; background: #fff; display: grid; gap: 10px; }
    .lead-form h4 { margin: 0; }
    .lead-form button { border: 0; border-radius: 10px; background: #2563eb; color: #fff; padding: 10px; font-weight: 700; cursor: pointer; }
    .chat.dark .lead-form { background: #374151; border-color: #4b5563; }
  </style>
</head>
<body>
  <div class="widget">
    <div class="dock">
      <div class="chat" id="chat">
        <div class="chat-header"><div class="avatar">AI</div><span id="botName">AI Assistant</span></div>
        <div id="messages" class="messages"><div class="empty">Start a conversation</div></div>
        <div class="composer">
          <input id="input" placeholder="Ask me anything..." autocomplete="off" />
          <button class="send" id="send">Send</button>
        </div>
        <div class="powered">Powered by ChatPlatform</div>
      </div>
      <button class="launcher" id="launcher" aria-label="Open chatbot">
        <span class="label"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4"/><path d="M8.5 13h.01"/><path d="M15.5 13h.01"/><path d="M9 18v2"/><path d="M15 18v2"/></svg></span>
        <span class="close">&times;</span>
      </button>
    </div>
  </div>
  <script>
    const botId = ${JSON.stringify(botId)};
    const chat = document.querySelector('#chat');
    const launcher = document.querySelector('#launcher');
    const messagesEl = document.querySelector('#messages');
    const input = document.querySelector('#input');
    const sendButton = document.querySelector('#send');
    const history = [];
    const config = { name: 'AI Assistant', theme: 'light', collect_leads: false, lead_title: "Let's know each other!" };
    let leadCollected = false;

    const applyConfig = () => {
      document.querySelector('#botName').textContent = config.name || 'AI Assistant';
      chat.classList.toggle('dark', config.theme === 'dark');
      launcher.classList.toggle('dark', config.theme === 'dark');
      renderEmptyState();
    };

    const renderEmptyState = () => {
      if (messagesEl.children.length && !messagesEl.querySelector('.empty') && !messagesEl.querySelector('.lead-form')) return;
      messagesEl.innerHTML = '';
      input.disabled = Boolean(config.collect_leads && !leadCollected);
      sendButton.disabled = Boolean(config.collect_leads && !leadCollected);
      if (config.collect_leads && !leadCollected) {
        const form = document.createElement('form');
        form.className = 'lead-form';
        form.innerHTML = '<h4></h4><input name="name" placeholder="Name" required><input name="email" type="email" placeholder="Email" required><button type="submit">Submit</button>';
        form.querySelector('h4').textContent = config.lead_title || "Let's know each other!";
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          leadCollected = true;
          input.disabled = false;
          sendButton.disabled = false;
          messagesEl.innerHTML = '<div class="empty">Start a conversation</div>';
          input.focus();
        });
        messagesEl.appendChild(form);
      } else {
        messagesEl.innerHTML = '<div class="empty">Start a conversation</div>';
      }
    };

    fetch('http://localhost:8000/api/bot/' + encodeURIComponent(botId))
      .then((res) => res.ok ? res.json() : null)
      .then((bot) => {
        if (bot) {
          Object.assign(config, bot);
          applyConfig();
        }
      })
      .catch(() => {});

    const addMessage = (role, content) => {
      const empty = messagesEl.querySelector('.empty');
      if (empty) empty.remove();
      const bubble = document.createElement('div');
      bubble.className = 'bubble ' + (role === 'user' ? 'user' : 'bot');
      bubble.textContent = content;
      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    const send = async () => {
      const content = input.value.trim();
      if (!content || sendButton.disabled || (config.collect_leads && !leadCollected)) return;
      input.value = '';
      sendButton.disabled = true;
      history.push({ role: 'user', content });
      addMessage('user', content);

      try {
        const res = await fetch('http://localhost:8000/api/chat/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bot_id: botId, messages: history })
        });
        const data = await res.json();
        const answer = data.content || data.detail || 'No response';
        history.push({ role: 'assistant', content: answer });
        addMessage('assistant', answer);
      } catch {
        addMessage('assistant', 'Error: Could not connect to the bot.');
      } finally {
        sendButton.disabled = false;
        input.focus();
      }
    };

    sendButton.addEventListener('click', send);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.repeat) send();
    });
    launcher.addEventListener('click', () => {
      const isOpen = chat.classList.toggle('open');
      launcher.classList.toggle('open', isOpen);
      launcher.setAttribute('aria-label', isOpen ? 'Close chatbot' : 'Open chatbot');
      if (isOpen) input.focus();
    });
    applyConfig();
  </script>
</body>
</html>`;

http.createServer((req, res) => {
  if (req.url.startsWith('/chat/')) {
    const botId = decodeURIComponent(req.url.split('/chat/')[1].split('?')[0]) || 'default';
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(chatOnlyHtml(botId));
    return;
  }

  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(3000, '127.0.0.1', () => {
  console.log('Frontend preview running at http://localhost:3000');
});
