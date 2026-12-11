import { ArrowUpRight, Bot, FilePlus2, Files, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '../components/ui'

const workflows = [
  {
    title: 'AI Assistant',
    description: 'Ask questions and get clear explanations for legal topics and documents.',
    detail: 'Conversation',
    to: '/chat',
    icon: Bot,
  },
  {
    title: 'Document Intelligence',
    description: 'Extract text from a PDF, DOCX, or TXT file and request an AI summary.',
    detail: 'PDF · DOCX · TXT',
    to: '/upload',
    icon: Files,
  },
  {
    title: 'Drafting Studio',
    description: 'Prepare an NDA draft from guided details and export it as a PDF.',
    detail: 'NDA draft',
    to: '/generate',
    icon: FilePlus2,
  },
]

const actions = [
  { title: 'Ask AI', description: 'Start a legal conversation', to: '/chat', icon: Bot },
  { title: 'Analyze document', description: 'Summarize a file', to: '/upload', icon: Files },
  { title: 'Create document', description: 'Draft an NDA', to: '/generate', icon: FilePlus2 },
]

function Home() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-brand-700">Your legal work, organized</p>
          <h2 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">Welcome to LexNode</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
            Move from a question to a document with focused AI tools for everyday legal work.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary sm:self-auto">
          <ShieldCheck size={15} aria-hidden="true" className="text-brand-600" />
          Private workspace
        </div>
      </div>

      <section>
        <PageHeader title="Get started" description="Choose a workflow to continue." className="mb-3" />
        <div className="grid gap-3 md:grid-cols-3">
          {actions.map(({ title, description, to, icon: Icon }) => (
            <Button
              key={to}
              as={Link}
              to={to}
              variant="secondary"
              className="group h-auto min-h-[86px] justify-start px-4 py-4 text-left"
              aria-labelledby={`action-${to.slice(1)}`}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-brand-50 text-brand-700">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span id={`action-${to.slice(1)}`} className="block text-sm font-semibold">{title}</span>
                <span className="mt-1 block text-xs font-normal text-text-secondary">{description}</span>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Button>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <PageHeader title="Workspace tools" description="A focused set of tools for your legal workflow." className="mb-3" />
        <div className="divide-y divide-border border-y border-border">
          {workflows.map(({ title, description, detail, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex min-w-0 items-center gap-4 py-5 transition-colors hover:bg-surface-muted/60 focus-visible:rounded-control sm:px-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-brand-700">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-text-primary">{title}</span>
                <span className="mt-1 block text-sm leading-5 text-text-secondary">{description}</span>
              </span>
              <span className="hidden shrink-0 text-xs text-text-muted sm:block">{detail}</span>
              <ArrowUpRight size={17} aria-hidden="true" className="shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
