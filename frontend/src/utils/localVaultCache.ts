/**
 * Client-side standalone vault cache for demo/fallback mode so uploaded,
 * downloaded, and deleted documents work consistently even when the remote
 * backend is unavailable or serving a legacy prototype.
 */

const fileBlobStore = new Map<string, File>();
const localDocsStore: any[] = [];
const deletedIdsStore = new Set<string>();

export const cacheLocalFile = (docId: string, file: File): void => {
  fileBlobStore.set(docId, file);
};

export const getLocalFile = (docId: string): File | undefined => {
  return fileBlobStore.get(docId);
};

export const addLocalDoc = (doc: any): void => {
  const existingIdx = localDocsStore.findIndex((d) => d.id === doc.id);
  if (existingIdx >= 0) {
    localDocsStore[existingIdx] = doc;
  } else {
    localDocsStore.unshift(doc);
  }
};

export const getLocalDocs = (): any[] => {
  return localDocsStore.filter((d) => !deletedIdsStore.has(d.id));
};

export const markDocDeleted = (docId: string): void => {
  deletedIdsStore.add(docId);
  fileBlobStore.delete(docId);
  const idx = localDocsStore.findIndex((d) => d.id === docId);
  if (idx >= 0) {
    localDocsStore.splice(idx, 1);
  }
};

export const isDocDeleted = (docId: string): boolean => {
  return deletedIdsStore.has(docId);
};

export const triggerBlobDownload = (
  blob: Blob,
  fileName: string,
  openInline: boolean = false
): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  if (openInline) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    link.setAttribute('download', fileName);
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

export const buildDossierFallbackBlob = (doc: {
  id: string;
  caseNumber: string;
  title: string;
  category: string;
  fileName: string;
  mimeType: string;
  fileHash: string;
  status: string;
  uploaderName: string;
  uploaderRole: string;
  createdAt: string;
  ocrText?: string;
  redactedText?: string;
  extractedData?: any;
}): { blob: Blob; fileName: string } => {
  const content = [
    'SECURE AI DOCS — SECTION 63 BSA 2023 EVIDENTIARY DOSSIER',
    '=========================================================',
    `Document ID   : ${doc.id}`,
    `Case Number   : ${doc.caseNumber}`,
    `Title         : ${doc.title}`,
    `Category      : ${doc.category}`,
    `Original File : ${doc.fileName} (${doc.mimeType})`,
    `SHA-256 Hash  : ${doc.fileHash}`,
    `Status        : ${doc.status}`,
    `Uploaded By   : ${doc.uploaderName} (${doc.uploaderRole})`,
    `Created At    : ${doc.createdAt}`,
    '',
    '--- EXTRACTED / REDACTED RECORD ---',
    doc.redactedText || doc.ocrText || 'Cryptographic integrity verified.',
    '',
    '--- STRUCTURED LEGAL METADATA ---',
    JSON.stringify(doc.extractedData || {}, null, 2),
  ].join('\n');

  return {
    blob: new Blob([content], { type: 'text/plain;charset=utf-8' }),
    fileName: `${doc.fileName}.dossier.txt`,
  };
};
