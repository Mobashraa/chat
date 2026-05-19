'use client';
import { useState, useEffect, useRef } from 'react';
import Chat from '@/components/Chat';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('sources');
  const [botId, setBotId] = useState('default');
  const [botConfig, setBotConfig] = useState({
    name: 'My Custom Bot',
    base_prompt: 'You are a helpful AI assistant.',
    theme: 'light',
    collect_leads: false,
    lead_title: "Let's know each other!",
  });

  const [embedCode, setEmbedCode] = useState({ script: '', iframe: '' });
  const [copiedEmbed, setCopiedEmbed] = useState<'script' | 'iframe' | null>(null);
  
  // Data Source States
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [isDataUploaded, setIsDataUploaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Fetch initial config
    fetch(`http://localhost:8000/api/bot/${botId}`)
      .then(res => res.json())
      .then(data => {
        if(data && !data.detail) {
          setBotConfig(data);
        }
      })
      .catch(console.error);
      
    // Fetch embed codes
    fetch(`http://localhost:8000/api/bot/${botId}/embed`)
      .then(res => res.json())
      .then(data => {
        if(data && !data.detail) {
          setEmbedCode(data);
        }
      })
      .catch(console.error);
  }, [botId]);

  const saveConfig = async () => {
    try {
      await fetch(`http://localhost:8000/api/bot/${botId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(botConfig),
      });
      alert('Settings saved!');
    } catch (e) {
      console.error(e);
      alert('Failed to save settings.');
    }
  };

  const copyEmbedCode = async (kind: 'script' | 'iframe') => {
    await navigator.clipboard.writeText(embedCode[kind]);
    setCopiedEmbed(kind);
    window.setTimeout(() => setCopiedEmbed(null), 1400);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if(!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploadStatus('Uploading and Processing...');
    setIsDataUploaded(false);
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('http://localhost:8000/api/documents/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if(res.ok) {
        setUploadStatus(`Success: ${data.filename} has been trained!`);
        setIsDataUploaded(true);
      } else {
        setUploadStatus(`Error: ${data.detail}`);
      }
    } catch {
      setUploadStatus('Upload failed.');
    }
  };

  const handleUrlCrawl = async () => {
    if(!urlInput.trim()) return;
    setUploadStatus('Crawling and Processing...');
    setIsDataUploaded(false);
    
    try {
      const res = await fetch('http://localhost:8000/api/documents/crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput })
      });
      const data = await res.json();
      if(res.ok) {
        setBotId(data.bot_id || 'default');
        if (data.bot) {
          setBotConfig(data.bot);
        }
        if (data.embed) {
          setEmbedCode(data.embed);
        }
        setUploadStatus(`Success: ${data.url} has been scraped and trained into bot "${data.bot_id}".`);
        setUrlInput('');
        setIsDataUploaded(true);
      } else {
        setUploadStatus(`Error: ${data.detail}`);
      }
    } catch {
      setUploadStatus('Crawling failed.');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r p-6 flex flex-col gap-2 shadow-sm z-10 overflow-y-auto">
        <h1 className="text-2xl font-black text-gray-900 mb-8 tracking-tighter">ChatPlatform</h1>
        <button onClick={() => setActiveTab('sources')} className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'sources' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Data Sources</button>
        <button onClick={() => setActiveTab('customization')} className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'customization' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Customization</button>
        <button onClick={() => setActiveTab('leads')} className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'leads' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Leads</button>
        <button onClick={() => setActiveTab('embed')} className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'embed' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Embed on Website</button>
        <button onClick={() => setActiveTab('integrations')} className={`text-left px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'integrations' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>Integrations</button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {activeTab === 'sources' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative">
              {activeSource && (
                <button onClick={() => {setActiveSource(null); setUploadStatus(''); setIsDataUploaded(false);}} className="absolute top-8 left-8 text-blue-600 hover:underline font-medium text-sm flex items-center gap-1">
                  ← Back to Sources
                </button>
              )}
              
              <h2 className={`text-3xl font-bold mb-6 text-gray-800 tracking-tight ${activeSource ? 'text-center' : ''}`}>
                {activeSource === 'files' ? 'Upload Files' : 
                 activeSource === 'website' ? 'Crawl Website' : 
                 activeSource === 'qa' ? 'Q&A Pairs' :
                 activeSource === 'notion' ? 'Connect Notion' : 'Data Sources'}
              </h2>
              
              {!activeSource ? (
                <div className="grid grid-cols-2 gap-6">
                  <div onClick={() => setActiveSource('files')} className="border border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                    <div className="text-4xl mb-3">📄</div>
                    <h3 className="font-semibold text-gray-800">Files</h3>
                    <p className="text-sm text-gray-500 mt-1">Upload PDF, DOCX, TXT</p>
                  </div>
                  <div onClick={() => setActiveSource('website')} className="border border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                    <div className="text-4xl mb-3">🌐</div>
                    <h3 className="font-semibold text-gray-800">Website</h3>
                    <p className="text-sm text-gray-500 mt-1">Crawl your website URLs</p>
                  </div>
                  <div onClick={() => setActiveSource('qa')} className="border border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                    <div className="text-4xl mb-3">💬</div>
                    <h3 className="font-semibold text-gray-800">Q&A</h3>
                    <p className="text-sm text-gray-500 mt-1">Add explicit questions & answers</p>
                  </div>
                  <div onClick={() => setActiveSource('notion')} className="border border-gray-200 rounded-xl p-6 text-center hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                    <div className="text-4xl mb-3">📝</div>
                    <h3 className="font-semibold text-gray-800">Notion</h3>
                    <p className="text-sm text-gray-500 mt-1">Connect your Notion pages</p>
                  </div>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto mt-8 flex flex-col items-center">
                  {activeSource === 'files' && (
                    <div className="flex flex-col gap-6 w-full">
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-blue-300 rounded-2xl p-12 text-center hover:bg-blue-50 transition-colors cursor-pointer bg-white"
                      >
                        <div className="text-blue-500 text-5xl mb-4">☁️</div>
                        <p className="font-semibold text-gray-800 text-lg">Click to select files</p>
                        <p className="text-gray-500 text-sm mt-2">Supported: .pdf, .docx, .txt</p>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.docx,.txt" onChange={handleFileUpload} />
                      </div>
                      {uploadStatus && <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 w-full text-center font-medium shadow-sm">{uploadStatus}</div>}
                    </div>
                  )}

                  {activeSource === 'website' && (
                    <div className="flex flex-col gap-6 w-full">
                      <div className="flex gap-2 w-full">
                        <input 
                          type="url" 
                          placeholder="https://example.com" 
                          value={urlInput}
                          onChange={e => setUrlInput(e.target.value)}
                          className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 bg-white shadow-sm" 
                        />
                        <button onClick={handleUrlCrawl} className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 font-medium shadow-sm transition-colors">Fetch</button>
                      </div>
                      {uploadStatus && <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 w-full text-center font-medium shadow-sm">{uploadStatus}</div>}
                    </div>
                  )}

                  {activeSource === 'qa' && (
                    <div className="text-center text-gray-500 p-12 border rounded-xl w-full">Q&A pairs interface would go here (requires DB setup)</div>
                  )}

                  {activeSource === 'notion' && (
                    <div className="text-center text-gray-500 p-12 border rounded-xl w-full">Notion OAuth flow would go here</div>
                  )}

                  {/* Dynamic Chat Rendering */}
                  {isDataUploaded && (
                    <div className="w-full mt-10 pt-10 border-t border-gray-200">
                      <h3 className="text-2xl font-bold text-center mb-6 text-gray-800">Test Your Knowledge Base</h3>
                      <Chat config={botConfig} botId={botId} />
                      <div className="mt-8">
                        <h3 className="text-xl font-bold mb-3 text-gray-800">Iframe Embed Code</h3>
                        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto relative">
                          <pre>{embedCode.iframe}</pre>
                          <button className="absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded text-xs transition-colors" onClick={() => navigator.clipboard.writeText(embedCode.iframe)}>Copy</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'customization' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-6 text-gray-800 tracking-tight">Customization</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Chatbot Name</label>
                    <input type="text" value={botConfig.name} onChange={e => setBotConfig({...botConfig, name: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Base Prompt (System Message)</label>
                    <textarea rows={4} value={botConfig.base_prompt} onChange={e => setBotConfig({...botConfig, base_prompt: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"></textarea>
                    <p className="text-xs text-gray-500 mt-2">Give your bot a personality and specific instructions.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Theme</label>
                    <select value={botConfig.theme} onChange={e => setBotConfig({...botConfig, theme: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800">
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                  <button onClick={saveConfig} className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors">Save Changes</button>
                </div>
              </div>
              <div className="w-80 flex flex-col pt-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Live Preview</h3>
                <Chat config={botConfig} botId={botId} />
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-6 text-gray-800 tracking-tight">Lead Collection</h2>
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="collect" checked={botConfig.collect_leads} onChange={e => setBotConfig({...botConfig, collect_leads: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <label htmlFor="collect" className="font-semibold text-gray-800 text-lg">Collect user information</label>
                  </div>
                  {botConfig.collect_leads && (
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Lead Form Title</label>
                      <input type="text" value={botConfig.lead_title} onChange={e => setBotConfig({...botConfig, lead_title: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" />
                    </div>
                  )}
                  <button onClick={saveConfig} className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors">Save Changes</button>
                </div>
              </div>
              <div className="w-80 flex flex-col pt-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Live Preview</h3>
                <Chat config={botConfig} botId={botId} />
              </div>
            </div>
          )}

          {activeTab === 'embed' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-3xl font-bold mb-6 text-gray-800 tracking-tight">Embed on Website</h2>
              
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Add a Chat Bubble</h3>
                <p className="text-gray-600 mb-4">Copy this script and paste it in the <code className="bg-gray-100 px-2 py-1 rounded">&lt;head&gt;</code> of your website.</p>
                <div className="bg-gray-900 text-gray-100 p-4 pt-12 rounded-lg font-mono text-sm overflow-x-auto relative group">
                  <pre>{embedCode.script}</pre>
                  <button className="absolute top-2 right-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-xs font-bold transition-colors" onClick={() => copyEmbedCode('script')}>
                    {copiedEmbed === 'script' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Embed via Iframe</h3>
                <p className="text-gray-600 mb-4">Paste this iframe code anywhere in your website&apos;s HTML.</p>
                <div className="bg-gray-900 text-gray-100 p-4 pt-12 rounded-lg font-mono text-sm overflow-x-auto relative group">
                  <pre>{embedCode.iframe}</pre>
                  <button className="absolute top-2 right-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-xs font-bold transition-colors" onClick={() => copyEmbedCode('iframe')}>
                    {copiedEmbed === 'iframe' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-3xl font-bold mb-6 text-gray-800 tracking-tight">Integrations</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-xl p-6 flex items-center gap-4 hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                  <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">Z</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">Zapier</h3>
                    <p className="text-sm text-gray-500">Connect to 5000+ apps</p>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-xl p-6 flex items-center gap-4 hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl">💬</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">WhatsApp</h3>
                    <p className="text-sm text-gray-500">Deploy as WhatsApp bot</p>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-xl p-6 flex items-center gap-4 hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                  <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">#</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">Slack</h3>
                    <p className="text-sm text-gray-500">Answer in Slack channels</p>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-xl p-6 flex items-center gap-4 hover:border-blue-500 cursor-pointer transition-colors bg-gray-50 hover:bg-blue-50">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-xl">&lt;/&gt;</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">API Access</h3>
                    <p className="text-sm text-gray-500">Build your own UI</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
