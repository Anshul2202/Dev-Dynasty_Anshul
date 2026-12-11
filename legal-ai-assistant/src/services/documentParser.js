import mammoth from 'mammoth'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

export async function extractTextFromPDF(file) {
  return (await extractDocumentSections(file)).map(({ text }) => text).join('\n')
}

export async function extractDocumentSections(file) {
  const arrayBuffer = await file.arrayBuffer()
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension === 'pdf' || file.type === 'application/pdf') {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    const sections = []
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      sections.push({ reference: `PDF page ${pageNumber}`, text: content.items.map((item) => item.str).join(' ').trim() })
    }
    return sections
  }
  let text
  if (extension === 'docx' || file.type.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ arrayBuffer })
    text = result.value
  } else if (extension === 'txt' || file.type === 'text/plain') {
    text = await file.text()
  } else throw new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT file.')
  return [{ reference: 'Document text (page references unavailable)', text: text.trim() }]
}

export function chunkDocumentSections(sections, maxCharacters = 8500) {
  const chunks = []
  for (const section of sections) {
    const paragraphs = section.text.split(/\n+/).map((part) => part.trim()).filter(Boolean)
    let current = ''
    for (const paragraph of paragraphs) {
      let remainder = paragraph
      while (remainder.length > maxCharacters) {
        const cut = remainder.lastIndexOf(' ', maxCharacters)
        const boundary = cut > maxCharacters * 0.6 ? cut : maxCharacters
        const piece = remainder.slice(0, boundary).trim()
        if (piece) chunks.push({ reference: section.reference, text: piece })
        remainder = remainder.slice(boundary).trim()
      }
      if (current && current.length + remainder.length + 2 > maxCharacters) {
        chunks.push({ reference: section.reference, text: current })
        current = ''
      }
      current = current ? `${current}\n${remainder}` : remainder
    }
    if (current) chunks.push({ reference: section.reference, text: current })
  }
  return chunks
}

export async function extractTextFromDOCX(file) {
  const arrayBuffer = await file.arrayBuffer()

  const result = await mammoth.extractRawText({
    arrayBuffer,
  })

  return result.value
}

export async function extractTextFromTXT(file) {
  return file.text()
}

export async function extractTextFromFile(file) {
  const type = file.type

  if (type === 'application/pdf') {
    return extractTextFromPDF(file)
  }

  if (
    type ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return extractTextFromDOCX(file)
  }

  if (type === 'text/plain') {
    return extractTextFromTXT(file)
  }

  throw new Error('Unsupported file type')
}
