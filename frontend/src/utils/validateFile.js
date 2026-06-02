/**
 * Quick client-side check so we do not upload HTML/empty files renamed as PDF.
 */
export async function validateAgendaDocument(file) {
  if (!file) return 'Please attach an agenda document.';

  const name = file.name.toLowerCase();
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());

  if (name.endsWith('.pdf')) {
    const sig = String.fromCharCode(...header.slice(0, 5));
    if (!sig.startsWith('%PDF')) {
      return 'This is not a valid PDF. Do not save a web page as PDF — use Export/Save as PDF from Word or a PDF app.';
    }
    return null;
  }

  if (name.endsWith('.docx')) {
    if (header[0] !== 0x50 || header[1] !== 0x4b) {
      return 'This is not a valid DOCX file.';
    }
    return null;
  }

  if (name.endsWith('.doc')) {
    if (header[0] !== 0xd0 || header[1] !== 0xcf) {
      return 'This is not a valid DOC file.';
    }
    return null;
  }

  return 'Only PDF, DOC, and DOCX files are allowed.';
}
