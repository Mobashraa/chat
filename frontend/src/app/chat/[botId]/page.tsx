import ChatWidget from '@/components/ChatWidget';

export const dynamic = 'force-dynamic';

async function getBotConfig(botId: string) {
  try {
    const res = await fetch(`http://localhost:8000/api/bot/${botId}`, { cache: 'no-store' });
    if (!res.ok) return undefined;
    return res.json();
  } catch {
    return undefined;
  }
}

export default async function ChatPage({ params }: { params: Promise<{ botId: string }> }) {
  const { botId } = await params;
  const config = await getBotConfig(botId);

  return (
    <div className="w-full h-screen bg-transparent m-0 p-0 overflow-hidden">
      <ChatWidget config={config} botId={botId} />
    </div>
  );
}
