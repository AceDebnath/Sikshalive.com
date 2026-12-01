/**
 * @module src/app/verify/[certId]/page
 * @description Route 10 (/verify/[certId]) — Public employer/university certificate verification page.
 * @security Never exposes student email or password hashes.
 */

import Link from 'next/link';
import { ShieldCheck, ShieldAlert, Calendar, Award } from 'lucide-react';
import { verifyPublicCertificate } from '@/services/certificate.service';
import { getSessionUser } from '@/lib/auth';
import { Navbar } from '@/components/shared/Navbar';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';

export default async function VerifyCertificatePage({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const [session, cert] = await Promise.all([
    getSessionUser(),
    verifyPublicCertificate(certId)
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={session} />
      <main className="mx-auto max-w-2xl px-4 py-16">
        {cert ? (
          <div className="rounded-2xl border border-green-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-green-700 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                  Verified Credential
                </span>
                <h1 className="mt-1 text-2xl font-bold text-indigo-950">Authentic SikshaLive Certificate</h1>
              </div>
            </div>

            <dl className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">Recipient Name</dt>
                <dd className="mt-1 text-lg font-bold text-indigo-950">{cert.studentName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">Certificate ID</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-indigo-700">{cert.certificateCode}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase text-slate-500">Course / Batch Completed</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2 text-base font-semibold text-slate-900">
                  <span>{cert.courseTitle}</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                    {cert.batchTag}
                  </span>
                  <DeliveryModeBadge mode={cert.deliveryMode} />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">Final Assessment Score</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-base font-bold text-green-700">
                  <Award className="h-4 w-4" />
                  {cert.scorePct}%
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">Issue Date</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {new Date(cert.issuedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <ShieldAlert className="mx-auto h-12 w-12 text-red-600" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Certificate Not Found</h1>
            <p className="mt-2 text-sm text-slate-600">
              No verified SikshaLive credential matches ID <span className="font-mono font-semibold">{certId}</span>.
              It may have been mistyped or revoked.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-[#1E1B4B] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Return Home
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
