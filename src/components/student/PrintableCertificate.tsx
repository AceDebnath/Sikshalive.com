'use client';

/**
 * @module src/components/student/PrintableCertificate
 * @description High-resolution A4 Landscape printable Certificate of Completion with verification URL.
 */

import Link from 'next/link';
import { Printer, ExternalLink } from 'lucide-react';

interface CertProps {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  batchTag: string;
  scorePct: number;
  issuedAt: string;
  verifyUrl: string;
}

export function PrintableCertificate({ cert }: { cert: CertProps }) {
  return (
    <div>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-indigo-950">Certificate of Completion</h1>
        <div className="flex gap-2">
          <Link
            href={`/verify/${cert.certificateCode}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-4 w-4" /> Public Verification Link
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-900"
          >
            <Printer className="h-4 w-4" /> Download / Print Certificate (A4)
          </button>
        </div>
      </div>

      <div className="certificate-print-canvas mx-auto max-w-4xl rounded-xl border-[10px] border-double border-[#1E1B4B] bg-white p-10 shadow-lg">
        <div className="flex items-start justify-between border-b-2 border-amber-500 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">SikshaLive Academy</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#1E1B4B]">Certificate of Completion</h2>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/certificate-seal.svg" alt="SikshaLive Official Seal" className="h-24 w-24" />
        </div>

        <div className="my-10 text-center">
          <p className="text-sm uppercase tracking-widest text-slate-500">This certifies that</p>
          <p className="mt-3 font-serif text-4xl font-bold text-[#1E1B4B]">{cert.studentName}</p>
          <p className="mt-4 text-sm text-slate-600">has successfully completed the batch curriculum and passed the proctored Final Assessment for</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">{cert.courseTitle}</p>
          <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
            Batch: {cert.batchTag} • Final Score: {cert.scorePct}%
          </p>
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-indigo-950">Issued On</p>
            <p>{new Date(cert.issuedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-indigo-950">Credential ID: <span className="font-mono">{cert.certificateCode}</span></p>
            <p className="text-[11px] text-slate-500">Verify online at: {cert.verifyUrl}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
