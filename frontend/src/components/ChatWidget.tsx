'use client';

import { useState } from 'react';
import Chat from '@/components/Chat';

type BotConfig = {
  name?: string;
  theme?: string;
  collect_leads?: boolean;
  lead_title?: string;
};

export default function ChatWidget({ config, botId }: { config?: BotConfig; botId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const isDark = config?.theme === 'dark';

  return (
    <div className="fixed inset-0 pointer-events-none bg-transparent">
      <div className="absolute bottom-5 right-5 flex flex-col items-end gap-4 pointer-events-auto">
        {isOpen && (
          <div className="w-[380px] max-w-[calc(100vw-40px)] h-[560px] max-h-[calc(100vh-110px)]">
            <Chat config={config} botId={botId} />
          </div>
        )}

        <button
          type="button"
          aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
          onClick={() => setIsOpen((open) => !open)}
          className={`w-16 h-16 rounded-full text-white shadow-2xl transition-all grid place-items-center ${
            isDark ? 'bg-gray-900 hover:bg-gray-800' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isOpen ? (
            <span className="text-3xl leading-none">&times;</span>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-7 w-7 fill-none stroke-current stroke-2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="8" width="14" height="10" rx="3" />
              <path d="M12 8V4" />
              <path d="M8.5 13h.01" />
              <path d="M15.5 13h.01" />
              <path d="M9 18v2" />
              <path d="M15 18v2" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
