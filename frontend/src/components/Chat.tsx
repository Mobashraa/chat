'use client';
import { useState } from 'react';

type Message = { role: string; content: string };

type BotConfig = {
  name?: string;
  theme?: string;
  collect_leads?: boolean;
  lead_title?: string;
};

export default function Chat({ config, botId = 'default' }: { config?: BotConfig; botId?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [leadCollected, setLeadCollected] = useState(false);
  const [leadInfo, setLeadInfo] = useState({ name: '', email: '' });

  const isDark = config?.theme === 'dark';
  const bgColor = isDark ? 'bg-gray-900' : 'bg-white';
  const textColor = isDark ? 'text-gray-100' : 'text-gray-800';
  const headerBg = isDark ? 'bg-gray-800 text-white border-b border-gray-700' : 'bg-blue-600 text-white';
  const chatBg = isDark ? 'bg-gray-800' : 'bg-gray-50';
  const userMsgBg = isDark ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white';
  const botMsgBg = isDark ? 'bg-gray-700 text-gray-100' : 'bg-gray-200 text-gray-800';
  const inputBg = isDark ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-800 border-gray-300';

  const submitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if(leadInfo.name && leadInfo.email) {
      setLeadCollected(true);
      // Logic to save lead
    }
  };

  const sendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isLoading || (config?.collect_leads && !leadCollected)) return;
    
    const newMessages = [...messages, { role: 'user', content: trimmedInput }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, bot_id: botId }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');
      
      const data = await response.json();
      setMessages([...newMessages, { role: 'assistant', content: data.content }]);
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'assistant', content: 'Error: Could not connect to the bot.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-[500px] w-full max-w-md mx-auto border ${isDark ? 'border-gray-700' : 'border-gray-200'} rounded-2xl shadow-2xl overflow-hidden ${bgColor}`}>
      <div className={`p-4 font-semibold shadow-sm flex items-center justify-between ${headerBg}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">🤖</div>
          <span>{config?.name || 'AI Assistant'}</span>
        </div>
      </div>
      
      <div className={`flex-1 p-4 overflow-y-auto flex flex-col gap-3 ${chatBg}`}>
        {messages.length === 0 && (!config?.collect_leads || leadCollected) && (
          <div className="text-gray-400 text-center mt-10">Start a conversation!</div>
        )}

        {config?.collect_leads && !leadCollected && (
          <form onSubmit={submitLead} className={`p-5 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-white'} border shadow-sm`}>
            <h4 className={`font-semibold mb-3 ${textColor}`}>{config?.lead_title || "Let's know each other!"}</h4>
            <input required type="text" placeholder="Name" value={leadInfo.name} onChange={e=>setLeadInfo({...leadInfo, name: e.target.value})} className={`w-full mb-3 p-2 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`} />
            <input required type="email" placeholder="Email" value={leadInfo.email} onChange={e=>setLeadInfo({...leadInfo, email: e.target.value})} className={`w-full mb-4 p-2 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`} />
            <button type="submit" className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors">Submit</button>
          </form>
        )}

        {(leadCollected || !config?.collect_leads) && messages.map((msg, idx) => (
          <div key={idx} className={`max-w-[85%] p-3 rounded-2xl ${msg.role === 'user' ? `${userMsgBg} self-end rounded-br-none` : `${botMsgBg} self-start rounded-bl-none`}`}>
            {msg.content}
          </div>
        ))}

        {isLoading && (
          <div className={`${botMsgBg} self-start rounded-2xl rounded-bl-none p-4 flex gap-1.5`}>
            <div className="w-2 h-2 bg-current opacity-60 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-current opacity-60 rounded-full animate-bounce delay-75"></div>
            <div className="w-2 h-2 bg-current opacity-60 rounded-full animate-bounce delay-150"></div>
          </div>
        )}
      </div>
      
      <div className={`p-3 border-t flex gap-2 ${isDark ? 'border-gray-700 bg-gray-900' : 'bg-white border-gray-200'}`}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.repeat) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask me anything..." 
          disabled={isLoading || (config?.collect_leads && !leadCollected)}
          className={`flex-1 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${inputBg} ${config?.collect_leads && !leadCollected ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
        <button 
          onClick={sendMessage}
          disabled={isLoading || !input.trim() || (config?.collect_leads && !leadCollected)}
          className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all font-semibold shadow-sm"
        >
          Send
        </button>
      </div>
      <div className={`text-center py-1.5 text-[10px] ${isDark ? 'text-gray-500 bg-gray-900' : 'text-gray-400 bg-gray-50'}`}>
        Powered by ChatPlatform
      </div>
    </div>
  );
}
