import { Send, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { EmptyState } from '../components/ui'
import { sendMessageToGroq } from '../services/groqService'

function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  const handleSend = async () => {
    const trimmedInput = input.trim()

    if (!trimmedInput || loading) {
      return
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: Date.now(),
        role: 'user',
        content: trimmedInput,
      },
    ])
    setInput('')
    setLoading(true)

    try {
      const response = await sendMessageToGroq(trimmedInput)

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content:
            response === 'AI service temporarily unavailable. Please try again.'
              ? 'Failed to connect to AI service.'
              : response,
        },
      ])
    } catch {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Failed to connect to AI service.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setMessages([])
    setLoading(false)
    setInput('')
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Ask LexNode AI</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
            Get quick legal explanations and drafting guidance in a clean, modern chat experience.
          </p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-[0_16px_32px_-24px_rgba(15,23,42,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700"
        >
          <Trash2 size={16} />
          Clear Chat
        </button>
      </div>

      <div className="rounded-card border border-border bg-surface-muted p-3 sm:p-4">
        <div className="h-[28rem] overflow-y-auto rounded-card border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            {messages.length === 0 ? (
              <EmptyState
                title="Start a conversation"
                description="Ask a legal question or request a plain language explanation. Your conversation will appear here."
                className="min-h-[24rem]"
              />
            ) : null}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow ${
                    message.role === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'border border-border bg-surface-muted text-text-primary'
                  }`}
                >
                  <div
                    className={`prose prose-sm max-w-none text-sm leading-6 ${
                      message.role === 'user'
                        ? 'prose-invert text-white'
                        : 'text-slate-800'
                    }`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ ...props }) => <p className="my-0 leading-6" {...props} />,
                        ul: ({ ...props }) => (
                          <ul className="my-2 list-disc space-y-1 pl-5" {...props} />
                        ),
                        ol: ({ ...props }) => (
                          <ol className="my-2 list-decimal space-y-1 pl-5" {...props} />
                        ),
                        li: ({ ...props }) => <li className="pl-1" {...props} />,
                        strong: ({ ...props }) => <strong className="font-semibold" {...props} />,
                        em: ({ ...props }) => <em className="italic" {...props} />,
                        code({ inline, className, children, ...props }) {
                          if (inline) {
                            return (
                              <code
                                className="rounded bg-black/10 px-1.5 py-0.5 text-[0.9em]"
                                {...props}
                              >
                                {children}
                              </code>
                            )
                          }

                          return (
                            <code
                              className={`block overflow-x-auto rounded-lg bg-gray-900 p-3 text-white ${className || ''}`}
                              {...props}
                            >
                              {children}
                            </code>
                          )
                        },
                        pre: ({ ...props }) => <pre className="my-3" {...props} />,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700 shadow-sm">
                  AI is typing...
                </div>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="mt-3 rounded-card border border-border bg-surface p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Ask about agreements, clauses, compliance, or legal documents..."
              rows={3}
              className="min-h-[88px] flex-1 resize-none rounded-control border border-border px-4 py-3 text-sm text-text-primary outline-none transition duration-200 placeholder:text-text-muted focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-brand-600 px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send size={16} />
              Send
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Chat
