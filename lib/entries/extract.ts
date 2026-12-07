// Proposal text extraction in the browser; the file itself goes to S3

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TEXT_CHARS = 120_000;
export const ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type Extracted = { text: string; pages?: number; truncated: boolean };

export class ExtractError extends Error {}

function tidy(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function cap(text: string): Extracted {
  const clean = tidy(text);
  return {
    text: clean.slice(0, MAX_TEXT_CHARS),
    truncated: clean.length > MAX_TEXT_CHARS,
  };
}

export function kindOf(file: File): "pdf" | "docx" | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (name.endsWith(".docx")) return "docx";
  return null;
}

export async function extractFile(file: File): Promise<Extracted> {
  const kind = kindOf(file);
  if (!kind) throw new ExtractError("Upload a PDF or a Word (.docx) file.");
  if (file.size > MAX_FILE_BYTES)
    throw new ExtractError("That file is over 10 MB. Try a smaller export.");

  const buffer = await file.arrayBuffer();
  let result: Extracted;
  try {
    if (kind === "pdf") {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      const { totalPages, text } = await extractText(pdf, {
        mergePages: false,
      });
      result = { ...cap(text.join("\n\n")), pages: totalPages };
    } else {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ arrayBuffer: buffer });
      result = cap(value);
    }
  } catch {
    throw new ExtractError(
      "We couldn't read that file. Check it opens normally, or write the proposal instead.",
    );
  }

  if (result.text.split(/\s+/).filter(Boolean).length < 30)
    throw new ExtractError(
      kind === "pdf"
        ? "This PDF has almost no selectable text, so it may be scanned images. Write or paste the proposal instead."
        : "This document is nearly empty. Add more detail or write the proposal instead.",
    );
  return result;
}

export const countWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).length;
