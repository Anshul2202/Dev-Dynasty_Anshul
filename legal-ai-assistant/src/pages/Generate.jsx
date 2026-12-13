import { Download, FileText } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, Button, Card, Input, PageHeader, Textarea } from '../components/ui'
import {
  generateDocumentPdfBlob,
  triggerPdfDownload,
} from '../services/pdfService'

const initialForm = {
  partyA: '',
  partyB: '',
  duration: '',
  jurisdiction: '',
  clauses: '',
}

function Generate() {
  const [formData, setFormData] = useState(initialForm)
  const [generatedDocument, setGeneratedDocument] = useState('')
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [pdfError, setPdfError] = useState('')

  const previewDocument = useMemo(() => {
    if (generatedDocument) {
      return generatedDocument
    }

    return `NON-DISCLOSURE AGREEMENT

This Agreement is entered into between ${formData.partyA || '[Party A]'} and ${
      formData.partyB || '[Party B]'
    }.

Term:
This Agreement remains in effect for ${formData.duration || '[Duration]'}.

Jurisdiction:
This Agreement shall be governed by the laws of ${formData.jurisdiction || '[Jurisdiction]'}.

Additional Clauses:
${formData.clauses || 'No additional clauses provided yet.'}

The parties agree to protect confidential information, use it only for authorized purposes, and follow the obligations described in this document.`
  }, [formData, generatedDocument])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const handleGenerate = (event) => {
    event.preventDefault()
    setPdfError('')

    setGeneratedDocument(`NON-DISCLOSURE AGREEMENT

This Agreement is made between ${formData.partyA || 'Party A'} and ${
      formData.partyB || 'Party B'
    } and is intended to protect confidential information shared for business or professional purposes.

1. Parties
Party A: ${formData.partyA || 'Not provided'}
Party B: ${formData.partyB || 'Not provided'}

2. Duration
This Agreement will remain active for ${formData.duration || 'a period to be defined by the parties'}.

3. Jurisdiction
The governing jurisdiction for this Agreement is ${formData.jurisdiction || 'not specified'}.

4. Confidentiality Obligations
Each party agrees not to disclose or misuse confidential information received under this Agreement without proper authorization.

5. Additional Clauses
${formData.clauses || 'No additional clauses were added.'}

6. Closing
Both parties acknowledge that this document is a draft and should be reviewed before formal use.`)
  }

  const handleDownload = async () => {
    setPdfError('')
    setIsDownloadingPdf(true)

    try {
      const blob = await generateDocumentPdfBlob(previewDocument)
      triggerPdfDownload(blob, 'legal-document.pdf')
    } catch (error) {
      console.error('PDF download failed:', error)
      setPdfError('PDF generation failed')
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Create an NDA draft"
        description="Add the agreement details, then review the draft before downloading it."
      />

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card as="section" aria-labelledby="draft-details-heading" className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-brand-50 text-brand-700">
              <FileText aria-hidden="true" size={19} />
            </span>
            <div>
              <h2 id="draft-details-heading" className="text-lg font-semibold tracking-tight text-text-primary">
                Agreement details
              </h2>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                Enter the terms to include in your non-disclosure agreement.
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-text-secondary">Party A</span>
              <Input
                name="partyA"
                value={formData.partyA}
                onChange={handleChange}
                placeholder="Enter first party name"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-text-secondary">Party B</span>
              <Input
                name="partyB"
                value={formData.partyB}
                onChange={handleChange}
                placeholder="Enter second party name"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-text-secondary">Duration</span>
              <Input
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                placeholder="e.g. 12 months"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-text-secondary">Jurisdiction</span>
              <Input
                name="jurisdiction"
                value={formData.jurisdiction}
                onChange={handleChange}
                placeholder="e.g. India"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium text-text-secondary">Additional clauses</span>
              <Textarea
                name="clauses"
                value={formData.clauses}
                onChange={handleChange}
                rows={5}
                placeholder="Add any extra obligations, confidentiality notes, or terms..."
                className="min-h-32"
              />
            </label>

            <div className="sm:col-span-2">
              <Button type="submit">
                <FileText aria-hidden="true" size={16} />
                Generate document
              </Button>
            </div>
          </form>
        </Card>

        <Card as="section" aria-labelledby="draft-preview-heading" className="min-w-0 overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <Badge tone="brand">NDA</Badge>
                <span className="text-xs text-text-muted">Draft preview</span>
              </div>
              <h2 id="draft-preview-heading" className="text-lg font-semibold tracking-tight text-text-primary">
                Generated document
              </h2>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                Review the draft before downloading or sharing it.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={handleDownload}
              disabled={isDownloadingPdf}
              aria-label="Download PDF"
              className="shrink-0 self-start sm:self-auto"
            >
              <Download aria-hidden="true" size={16} />
              {isDownloadingPdf ? 'Preparing PDF' : 'Download PDF'}
            </Button>
          </div>

          <div className="min-w-0 bg-surface-muted p-3 sm:p-5">
            {pdfError ? (
              <div role="alert" className="mb-3 rounded-control border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {pdfError}
              </div>
            ) : null}
            <article
              aria-label="NDA draft preview"
              className="mx-auto min-h-[32rem] w-full max-w-[48rem] rounded-card border border-border bg-surface px-5 py-6 shadow-card sm:px-8 sm:py-9"
            >
              <pre className="m-0 whitespace-pre-wrap break-words font-serif text-sm leading-7 text-text-primary [overflow-wrap:anywhere]">
                {previewDocument}
              </pre>
            </article>
          </div>
        </Card>
      </div>
    </section>
  )
}

export default Generate
