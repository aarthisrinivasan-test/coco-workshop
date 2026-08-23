import { Sidebar } from '@/components/Sidebar'
import { ChatInterface } from '@/components/nova/ChatInterface'

export default function HomePage() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-3 bg-white">
          <h1 className="font-semibold text-slate-900">Nova Chat</h1>
          <p className="text-xs text-slate-500">Ask anything — Nova routes to the right specialist agent</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <ChatInterface />
        </div>
      </main>
    </div>
  )
}
