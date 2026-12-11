import { Bot, Check, Copy, LoaderCircle, MessageSquarePlus, Pencil, RefreshCw, Send, Sparkles, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { IconButton, EmptyState } from '../components/ui'
import { sendMessageToGroq } from '../services/groqService'

const STORAGE_KEY = 'lexnode.ai.conversations.v1'
const suggestions = ['Explain the essential clauses of an NDA.', 'What should I check before signing a rental agreement?', 'Explain the difference between a contract and an agreement.', 'What happens if one party breaches a contract?', 'Explain indemnity in simple terms.']
const newConversation = () => ({ id: crypto.randomUUID(), title: 'New conversation', messages: [], updatedAt: Date.now() })
function restoreConversations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!Array.isArray(saved)) return [newConversation()]
    const valid = saved.filter((c) => c && typeof c.id === 'string' && typeof c.title === 'string' && Array.isArray(c.messages))
    return valid.length ? valid : [newConversation()]
  } catch { return [newConversation()] }
}

function Chat() {
  const [conversations, setConversations] = useState(restoreConversations)
  const [activeId, setActiveId] = useState(null)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [storageWarning, setStorageWarning] = useState(false)
  const endRef = useRef(null)
  const requestRef = useRef(0)
  const active = conversations.find((c) => c.id === activeId) || conversations[0]
  const messages = active?.messages || []

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations)); setStorageWarning(false) } catch { setStorageWarning(true) } }, [conversations])
  useEffect(() => { if (!conversations.some((c) => c.id === activeId)) setActiveId(conversations[0]?.id || null) }, [conversations, activeId])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, busy])

  const updateMessages = (id, updater) => setConversations((all) => all.map((c) => c.id === id ? { ...c, messages: updater(c.messages), updatedAt: Date.now() } : c))
  const createConversation = () => { const c = newConversation(); setConversations((all) => [c, ...all]); setActiveId(c.id); setInput('') }

  const runRequest = async ({ id = activeId, history, userMessage, replaceFrom }) => {
    if (busy || !id) return
    const token = ++requestRef.current
    setBusy(true); setBusyId(id)
    const base = replaceFrom == null ? history : history.slice(0, replaceFrom)
    const pending = userMessage ? [...base, userMessage] : base
    updateMessages(id, () => pending)
    try {
      const content = await sendMessageToGroq(pending.map(({ role, content }) => ({ role, content })))
      if (token !== requestRef.current) return
      updateMessages(id, () => [...pending, { id: crypto.randomUUID(), role: 'assistant', content }])
    } catch (error) {
      if (token !== requestRef.current) return
      updateMessages(id, () => [...pending, { id: crypto.randomUUID(), role: 'assistant', content: error.message || 'The request failed. Please retry.', failed: true, retryMessages: pending }])
    } finally { if (token === requestRef.current) { setBusy(false); setBusyId(null) } }
  }
  const send = (text = input) => {
    const content = text.trim()
    if (!content || busy || !active) return
    const userMessage = { id: crypto.randomUUID(), role: 'user', content }
    const history = messages
    setInput('')
    setConversations((all) => all.map((c) => c.id === active.id ? { ...c, title: c.messages.length ? c.title : content.slice(0, 48), messages: [...c.messages, userMessage], updatedAt: Date.now() } : c))
    runRequest({ id: active.id, history: [...history, userMessage] })
  }
  const clearChat = () => { requestRef.current++; setBusy(false); setBusyId(null); updateMessages(active.id, () => []); setInput('') }
  const deleteConversation = (c) => { if (!window.confirm(`Delete “${c.title}” and its messages?`)) return; requestRef.current++; const rest = conversations.filter((item) => item.id !== c.id); const next = rest.length ? rest : [newConversation()]; setConversations(next); if (activeId === c.id) setActiveId(next[0].id); setBusy(false); setBusyId(null) }
  const renameConversation = (c) => { const title = window.prompt('Rename conversation', c.title)?.trim(); if (title) setConversations((all) => all.map((item) => item.id === c.id ? { ...item, title: title.slice(0, 80) } : item)) }
  const copyMessage = async (message) => { try { await navigator.clipboard.writeText(message.content); setCopiedId(message.id); setTimeout(() => setCopiedId(null), 1600) } catch { setCopiedId(null) } }
  const regenerate = (index) => { const userIndex = index - 1; if (userIndex < 0 || messages[userIndex]?.role !== 'user') return; runRequest({ history: messages.slice(0, userIndex), userMessage: messages[userIndex], replaceFrom: userIndex }) }

  return <section className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight text-text-primary">Ask LexNode AI</h1><p className="mt-2 text-sm text-text-secondary">Plain language legal information, with the limits made clear.</p></div><button type="button" onClick={clearChat} disabled={!messages.length || busy} className="inline-flex min-h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary disabled:opacity-50"><Trash2 size={16}/>Clear Chat</button></header>
    {storageWarning && <p role="status" className="text-sm text-amber-800">Conversation storage is unavailable; this session may not be saved.</p>}
    <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="rounded-card border border-border bg-surface p-3" aria-label="Conversation history"><button onClick={createConversation} type="button" className="mb-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-control bg-brand-600 px-3 text-sm font-medium text-white"><MessageSquarePlus size={16}/>New conversation</button><ul className="max-h-44 space-y-1 overflow-y-auto lg:max-h-[30rem]">{conversations.map((c) => <li key={c.id} className={`group flex items-center gap-1 rounded-control ${c.id === activeId ? 'bg-brand-50' : 'hover:bg-surface-muted'}`}><button onClick={() => { requestRef.current++; setBusy(false); setBusyId(null); setActiveId(c.id); setInput('') }} type="button" title={c.title} className="min-w-0 flex-1 truncate px-2 py-2 text-left text-xs text-text-primary">{c.title}</button><IconButton label={`Rename ${c.title}`} onClick={() => renameConversation(c)} className="size-8"><Pencil size={14}/></IconButton><IconButton label={`Delete ${c.title}`} onClick={() => deleteConversation(c)} className="size-8"><X size={14}/></IconButton></li>)}</ul></aside>
      <div className="min-w-0 rounded-card border border-border bg-surface-muted p-3 sm:p-4"><div aria-label="Conversation" aria-live="polite" className="h-[min(62vh,38rem)] min-h-[22rem] overflow-y-auto rounded-card border border-border bg-surface p-4 sm:p-6"><div className="flex flex-col gap-4">{!messages.length && <><EmptyState title="Start a conversation" description="Choose a prompt or type a legal question." className="min-h-32"/><div className="mx-auto grid w-full max-w-2xl gap-2 sm:grid-cols-2">{suggestions.map((q) => <button key={q} disabled={busy} onClick={() => send(q)} type="button" className="rounded-control border border-border bg-surface px-3 py-3 text-left text-sm text-text-secondary hover:border-brand-500 hover:bg-brand-50"><Sparkles size={15} className="mb-2 text-brand-600"/>{q}</button>)}</div></>}
      {messages.map((m, i) => <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[94%] rounded-panel px-4 py-3 sm:max-w-[85%] ${m.role === 'user' ? 'bg-brand-600 text-white' : 'border border-border bg-surface-muted text-text-primary'}`}><div className="break-words text-sm leading-6 [&_h1]:mt-3 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-500 [&_blockquote]:pl-3 [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:px-2 [&_td]:border [&_td]:border-border [&_td]:px-2"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: ({...p}) => <div className="overflow-x-auto"><table {...p}/></div>, pre: ({...p}) => <pre className="overflow-x-auto rounded bg-slate-900 p-3 text-white" {...p}/> }}>{m.content}</ReactMarkdown></div>{m.role === 'assistant' && <div className="mt-2 flex gap-1">{m.failed ? <button type="button" disabled={busy} onClick={() => runRequest({ history: m.retryMessages, replaceFrom: m.retryMessages.length })} className="inline-flex items-center gap-1 text-xs text-brand-700"><RefreshCw size={13}/>Retry</button> : <><IconButton label={copiedId === m.id ? 'Copied response' : 'Copy response'} onClick={() => copyMessage(m)} className="size-8">{copiedId === m.id ? <Check size={15}/> : <Copy size={15}/>}</IconButton><IconButton label="Regenerate response" disabled={busy} onClick={() => regenerate(i)} className="size-8"><RefreshCw size={15}/></IconButton></>}</div>}</div></div>)}
      {busy && busyId === activeId && <div role="status" className="flex items-center gap-2 text-sm text-text-secondary"><Bot size={16}/><LoaderCircle size={15} className="animate-spin"/>LexNode is thinking...</div>}<div ref={endRef}/></div>
      <div className="mt-3 flex flex-col gap-3 rounded-card border border-border bg-surface p-3 sm:flex-row sm:items-end"><textarea aria-label="Your legal question" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} placeholder="Ask a legal question..." rows={3} className="min-h-[88px] min-w-0 flex-1 resize-y rounded-control border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-100"/><button type="button" disabled={busy || !input.trim()} onClick={() => send()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-brand-600 px-5 text-sm font-medium text-white disabled:opacity-50"><Send size={16}/>Send</button></div></div></div>
    </div>
  </section>
}
export default Chat
