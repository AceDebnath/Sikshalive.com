/**
 * @module src/app/(student)/certificates/[certId]/page
 * @description Route 09 (/certificates/[certId]) — Printable A4 Landscape Certificate Viewer.
 */

import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getCertificateForViewer } from '@/services/certificate.service';
import { PrintableCertificate } from '@/components/student/PrintableCertificate';

export default async function CertificateViewerPage({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const session = await getSessionUser();
  if (!session) redirect('/login');

  let cert;
  try {
    cert = await getCertificateForViewer(certId, session);
  } catch {
    notFound();
  }

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <PrintableCertificate
        cert={{
          ...cert,
          verifyUrl: `${baseUrl}/verify/${cert.certificateCode}`
        }}
      />
    </main>
  );
}
