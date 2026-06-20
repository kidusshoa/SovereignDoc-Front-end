'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { createAuthenticatedClient } from '@/lib/axios';
import { BadgeCheck, FilePlus, Loader2, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import type { IssuedCredential } from '@/types';

export default function ClinicDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [credentials, setCredentials] = useState<IssuedCredential[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'issue' | 'history' | 'verify'>('issue');

  const [issueForm, setIssueForm] = useState({
    patientDid: '',
    diagnosis: '',
    medication: '',
    credentialType: 'DiagnosticReport',
  });
  const [issuing, setIssuing] = useState(false);
  const [issueResult, setIssueResult] = useState<{ jwt: string } | null>(null);

  const [verifyJwt, setVerifyJwt] = useState('');
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/signin?role=institution');
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') loadCredentials();
  }, [status]);

  function client() {
    return createAuthenticatedClient((session?.user as any)?.accessToken ?? '');
  }

  async function loadCredentials() {
    setLoading(true);
    try {
      const res = await client().get('/credentials');
      setCredentials(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setIssuing(true);
    setIssueResult(null);
    try {
      const res = await client().post('/credentials/issue', issueForm);
      setIssueResult({ jwt: res.data.serializedJwt });
      await loadCredentials();
      setIssueForm({ patientDid: '', diagnosis: '', medication: '', credentialType: 'DiagnosticReport' });
    } catch (err: any) {
      alert('Failed to issue credential: ' + (err.response?.data?.message ?? err.message));
    } finally {
      setIssuing(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await client().post('/credentials/verify', { vcJwt: verifyJwt });
      setVerifyResult(res.data.valid);
    } catch {
      setVerifyResult(false);
    } finally {
      setVerifying(false);
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Clinic Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">{session?.user?.name}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['issue', 'history', 'verify'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                activeTab === tab
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300'
              }`}
            >
              {tab === 'issue' ? 'Issue Credential' : tab === 'history' ? 'Issued History' : 'Verify VC'}
            </button>
          ))}
        </div>

        {activeTab === 'issue' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-brand-600" /> Issue a Verifiable Credential
            </h2>
            <form onSubmit={handleIssue} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient DID</label>
                <input
                  value={issueForm.patientDid}
                  onChange={(e) => setIssueForm((f) => ({ ...f, patientDid: e.target.value }))}
                  required
                  placeholder="did:dht:..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                  <input
                    value={issueForm.diagnosis}
                    onChange={(e) => setIssueForm((f) => ({ ...f, diagnosis: e.target.value }))}
                    required
                    placeholder="e.g. Hypertension"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Medication</label>
                  <input
                    value={issueForm.medication}
                    onChange={(e) => setIssueForm((f) => ({ ...f, medication: e.target.value }))}
                    required
                    placeholder="e.g. Lisinopril 10mg"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Credential Type</label>
                <select
                  value={issueForm.credentialType}
                  onChange={(e) => setIssueForm((f) => ({ ...f, credentialType: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>DiagnosticReport</option>
                  <option>VaccinationRecord</option>
                  <option>HealthClearance</option>
                  <option>PrescriptionRecord</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={issuing}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
              >
                {issuing ? <Loader2 className="w-4 h-4 animate-spin" /> : <BadgeCheck className="w-4 h-4" />}
                Sign & Issue Credential
              </button>
            </form>
            {issueResult && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 font-medium text-sm mb-1 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Credential issued successfully
                </p>
                <code className="text-xs text-green-700 break-all">{issueResult.jwt}</code>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-4">Issued Credentials</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
              </div>
            ) : credentials.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                <BadgeCheck className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No credentials issued yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {credentials.map((c) => (
                  <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                          {c.credentialType}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">
                          Patient: <code className="text-xs">{c.patientDid}</code>
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-400">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                        {c.revokedAt && (
                          <p className="text-xs text-red-500 mt-0.5">Revoked</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'verify' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-brand-600" /> Verify a Credential JWT
            </h2>
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">VC JWT</label>
                <textarea
                  value={verifyJwt}
                  onChange={(e) => setVerifyJwt(e.target.value)}
                  required
                  rows={4}
                  placeholder="eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <button
                type="submit"
                disabled={verifying}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
              >
                {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
                Verify Credential
              </button>
            </form>
            {verifyResult !== null && (
              <div className={`mt-4 p-4 rounded-xl border ${verifyResult ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <p className={`font-medium text-sm flex items-center gap-2 ${verifyResult ? 'text-green-800' : 'text-red-700'}`}>
                  {verifyResult ? (
                    <><CheckCircle2 className="w-4 h-4" /> Valid credential — signature verified</>
                  ) : (
                    <><XCircle className="w-4 h-4" /> Invalid credential — signature check failed</>
                  )}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
