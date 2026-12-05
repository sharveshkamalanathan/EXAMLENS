export interface TranscriptVerifyPayload {
  auditId: string;
  studentName: string;
  rollNumber: string;
  institution: string;
  examTitle: string;
  subject: string;
  score: string;
  maxMarks: string;
  percentage: string;
  status: string;
  timestamp: string;
  signature: string;
  isValid: boolean;
}

/**
 * Deterministic 32-bit FNV-1a hash converted to uppercase base-36 for audit IDs & integrity checks.
 */
function fnv1aHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(7, '0');
}

export function computeAuditId(examId: string, rollNumber: string, score: number): string {
  const digest = fnv1aHash(`${examId}|${rollNumber}|${score}|EXAMLENS_AUDIT_2026`);
  const prefix = examId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'EXAM';
  return `EXL-${prefix}-${digest.slice(0, 6)}`;
}

export function computeIntegritySignature(params: {
  auditId: string;
  studentName: string;
  rollNumber: string;
  examTitle: string;
  score: string;
  maxMarks: string;
  timestamp: string;
}): string {
  const raw = [
    params.auditId,
    params.studentName,
    params.rollNumber,
    params.examTitle,
    params.score,
    params.maxMarks,
    params.timestamp,
    'EXAMLENS_SEAL_V1'
  ].join('::');
  const h1 = fnv1aHash(raw);
  const h2 = fnv1aHash(raw.split('').reverse().join(''));
  return `${h1.slice(0, 5)}${h2.slice(0, 5)}`;
}

export function buildTranscriptVerifyUrl(data: Omit<TranscriptVerifyPayload, 'signature' | 'isValid'>): string {
  const sig = computeIntegritySignature(data);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://examlenses-ai.netlify.app';
  const qs = new URLSearchParams({
    verify: data.auditId,
    st: data.studentName,
    rn: data.rollNumber,
    in: data.institution,
    ex: data.examTitle,
    sub: data.subject,
    sc: data.score,
    mx: data.maxMarks,
    pct: data.percentage,
    st2: data.status,
    ts: data.timestamp,
    sig
  });
  return `${origin}/?${qs.toString()}`;
}

export function parseTranscriptVerifyUrl(search: string): TranscriptVerifyPayload | null {
  const qs = new URLSearchParams(search);
  const auditId = qs.get('verify');
  if (!auditId) return null;

  const studentName = qs.get('st') || 'Candidate';
  const rollNumber = qs.get('rn') || 'N/A';
  const institution = qs.get('in') || 'ExamLens Verified Institution';
  const examTitle = qs.get('ex') || 'Examination Assessment';
  const subject = qs.get('sub') || 'General';
  const score = qs.get('sc') || '0';
  const maxMarks = qs.get('mx') || '0';
  const percentage = qs.get('pct') || '0';
  const status = qs.get('st2') || 'PASSED';
  const timestamp = qs.get('ts') || new Date().toISOString();
  const sig = qs.get('sig') || '';

  const expectedSig = computeIntegritySignature({
    auditId,
    studentName,
    rollNumber,
    examTitle,
    score,
    maxMarks,
    timestamp
  });

  return {
    auditId,
    studentName,
    rollNumber,
    institution,
    examTitle,
    subject,
    score,
    maxMarks,
    percentage,
    status,
    timestamp,
    signature: sig,
    isValid: Boolean(sig) && sig === expectedSig
  };
}
