import { AlertTriangle, Download, FileText, FolderOpen, LoaderCircle, ScanText, Trash2, Upload as UploadIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { extractDocumentSections, chunkDocumentSections } from '../services/documentParser'
import { analyzeDocument } from '../services/groqService'
import { generateDocumentPdfBlob, triggerPdfDownload } from '../services/pdfService'

const supported = new Set(['pdf', 'docx', 'txt'])
const sections = [
  ['executive-summary', 'Executive Summary'], ['important-clauses', 'Important Clauses'], ['risk-analysis', 'Risk Analysis'],
  ['obligations-and-responsibilities', 'Obligations and Responsibilities'], ['important-dates-and-deadlines', 'Dates and Deadlines'],
  ['legal-terminology', 'Legal Terminology'], ['missing-or-unclear-information', 'Missing Information'],
]

function Upload() {
  const inputRef = useRef(null)
  const requestRef = useRef(0)
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState('')
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [exporting, setExporting] = useState(false)

  const removeFile = () => { requestRef.current += 1; setFile(null); setAnalysis(''); setProgress(null); setError('') }
  const selectFile = async (nextFile) => {
    if (!nextFile) return
    const extension = nextFile.name.split('.').pop()?.toLowerCase()
    if (!supported.has(extension)) { setError('Choose a PDF, DOCX, or TXT document.'); return }
    const requestId = ++requestRef.current
    setFile(nextFile); setAnalysis(''); setError(''); setProgress({ current: 0, total: 0 })
    try {
      const extracted = await extractDocumentSections(nextFile)
      const chunks = chunkDocumentSections(extracted)
      if (!chunks.length) throw new Error('No readable text was found. This may be a scanned PDF without selectable text.')
      if (chunks.length > 24) throw new Error(`This file contains ${chunks.length} analysis chunks. The safe limit is 24 (about 204,000 characters); no partial analysis was sent.`)
      setProgress({ current: 0, total: chunks.length })
      const result = await analyzeDocument(chunks, (current, total, finalizing = false) => {
        if (requestId === requestRef.current) setProgress({ current, total, finalizing })
      })
      if (requestId === requestRef.current) setAnalysis(result)
    } catch (cause) {
      if (requestId === requestRef.current) setError(cause.message || 'Document analysis failed. Please try again.')
    } finally {
      if (requestId === requestRef.current) setProgress(null)
    }
  }
  const exportReport = async () => {
    if (!analysis || !file) return
    setExporting(true)
    try {
      const date = new Date().toLocaleDateString()
      const text = `DOCUMENT ANALYSIS REPORT\nDocument: ${file.name}\nAnalysis date: ${date}\n\n${analysis}\n\nDisclaimer: This AI-generated report provides general information, not legal advice. It may omit context or contain errors. Verify findings against the complete original document and consult a qualified lawyer for advice.`
      const blob = await generateDocumentPdfBlob(text, 'Document Analysis Report')
      triggerPdfDownload(blob, `${file.name.replace(/\.[^.]+$/, '')}-analysis-report.pdf`)
    } catch { setError('Could not export the analysis report as a PDF.') } finally { setExporting(false) }
  }

  return <section className="mx-auto max-w-6xl space-y-6">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-brand-700">Document Intelligence</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-text-primary">Understand the details that matter</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">Extracted text is analyzed across the whole document. PDF page labels are carried into findings when available.</p></div>{analysis && <button type="button" onClick={exportReport} disabled={exporting} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-brand-600 px-4 text-sm font-medium text-white disabled:opacity-50"><Download size={16}/>{exporting ? 'Preparing PDF...' : 'Export report'}</button>}</header>
    <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.7fr)]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); void selectFile(e.dataTransfer.files?.[0]) }} className={`rounded-card border border-dashed p-6 text-center ${dragging ? 'border-brand-600 bg-brand-50' : 'border-border bg-surface'}`}>
          <FolderOpen size={25} className="mx-auto text-brand-600"/><h2 className="mt-3 font-semibold text-text-primary">Add a document</h2><p className="mt-1 text-sm text-text-secondary">PDF, DOCX or TXT</p>
          <input ref={inputRef} type="file" accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={(e) => { void selectFile(e.target.files?.[0]); e.target.value = '' }}/>
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-control bg-brand-600 px-4 text-sm font-medium text-white"><UploadIcon size={16}/>Choose file</button>
        </div>
        {file && <div className="rounded-card border border-border bg-surface p-4 shadow-card"><div className="flex items-start gap-3"><FileText size={20} className="mt-0.5 shrink-0 text-brand-600"/><div className="min-w-0 flex-1"><p className="break-all text-sm font-semibold text-text-primary">{file.name}</p><p className="mt-1 text-xs text-text-secondary">{(file.size / 1024).toFixed(1)} KB · {file.name.split('.').pop().toUpperCase()}</p></div><button type="button" onClick={removeFile} aria-label="Remove document" title="Remove document" className="rounded-control p-2 text-text-secondary hover:bg-surface-muted"><Trash2 size={16}/></button></div>
          {progress && <div role="status" className="mt-4 flex items-center gap-2 text-sm text-text-secondary"><LoaderCircle size={16} className="animate-spin"/>{progress.finalizing ? 'Combining findings...' : progress.total ? `Analyzing document chunk ${progress.current} of ${progress.total}...` : 'Extracting document text...'}</div>}
        </div>}
        {analysis && <nav aria-label="Analysis sections" className="rounded-card border border-border bg-surface p-4"><h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">In this report</h2><ul className="space-y-1">{sections.map(([id, label]) => <li key={id}><a href={`#${id}`} className="block rounded px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted hover:text-text-primary">{label}</a></li>)}</ul></nav>}
      </aside>
      <main className="min-w-0 space-y-4">{error && <div role="alert" className="flex gap-3 rounded-card border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><AlertTriangle size={18} className="shrink-0"/>{error}</div>}
        {!analysis && !progress && !error && <div className="flex min-h-72 flex-col items-center justify-center rounded-card border border-border bg-surface p-8 text-center"><ScanText size={32} className="text-brand-600"/><h2 className="mt-4 text-lg font-semibold text-text-primary">Your analysis will appear here</h2><p className="mt-2 max-w-md text-sm leading-6 text-text-secondary">Upload a document to review its purpose, key clauses, risks, responsibilities, deadlines, terms, and missing information.</p></div>}
        {analysis && <article className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-8"><div className="mb-6 border-b border-border pb-5"><p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Analysis report</p><h2 className="mt-1 break-words text-xl font-semibold text-text-primary">{file?.name}</h2><p className="mt-1 text-xs text-text-muted">{new Date().toLocaleDateString()}</p></div><div className="mb-6 rounded-control border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">General information only, not legal advice. AI analysis can miss context; verify against the original document and consult a qualified lawyer.</div><div className="space-y-8 [&_h1]:mb-3 [&_h1]:mt-8 [&_h1]:scroll-mt-24 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:scroll-mt-24 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:font-semibold [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-500 [&_blockquote]:pl-4 [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-surface-muted [&_th]:p-2 [&_td]:border [&_td]:border-border [&_td]:p-2"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h1: ({children, ...props}) => <h2 id={sections.find(([, label]) => label.toLowerCase() === String(children).toLowerCase())?.[0]} {...props}>{children}</h2>, h2: ({children, ...props}) => <h2 id={sections.find(([, label]) => label.toLowerCase() === String(children).toLowerCase())?.[0]} {...props}>{children}</h2> }}>{analysis}</ReactMarkdown></div></article>}
      </main>
    </div>
  </section>
}
export default Upload
