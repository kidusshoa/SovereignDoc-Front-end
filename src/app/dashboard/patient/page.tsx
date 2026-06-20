'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useWeb5 } from '@/hooks/useWeb5';
import { Navbar } from '@/components/Navbar';
import { FileText, Key, Plus, Loader2, ShieldCheck, Copy } from 'lucide-react';
import type { HealthRecord, AccessGrant, Institution } from '@/types';
import { api } from '@/lib/axios';

export default function PatientDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { did, isLoading: web5Loading, readHealthRecords, grantAccess } = useWeb5();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [grantingAccess, setGrantingAccess] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState('');
  const [activeTab, setActiveTab] = useState<'records' | 'grants'>('records');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/signin?role=patient');
  }, [status, router]);

  useEffect(() => {
    if (!web5Loading) loadRecords();
    loadInstitutions();
  }, [web5Loading]);

  async function loadRecords() {
    setLoadingRecords(true);
    try {
      const data = await readHealthRecords();
      setRecords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRecords(false);
    }
  }

  async function loadInstitutions() {
    try {
      const res = await api.get('/institutions/search?query=');
      setInstitutions(res.data.results || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleGrantAccess() {
    if (!selectedClinic || !did) return;
    setGrantingAccess(true);
    try {
      const grant: Omit<AccessGrant, 'grantId'> = {
        patientDid: did,
        targetRecordId: records[0]?.recordId ?? '*',
        ephemeralDecryptionKey: `k_${crypto.randomUUID().replace(/-/g, '')}`,
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        clinicDid: selectedClinic,
      };
      await grantAccess(grant);
      alert('Access granted successfully!');
    } catch (e: any) {
      alert('Failed to grant access: ' + e.message);
    } finally {
      setGrantingAccess(false);
    }
  }

  function copyDid() {
    if (!did) return;
    navigator.clipboard.writeText(did);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (status === 'loading' || web5Loading) {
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
          <h1 className="text-2xl font-bold text-gray-800">Patient Dashboard</h1>
          <div className="flex items-center gap-2 mt-2 p-3 bg-white border border-gray-200 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
            <code className="text-xs text-gray-600 truncate flex-1">{did}</code>
            <button onClick={copyDid} className="text-gray-400 hover:text-brand-600">
              <Copy className="w-4 h-4" />
            </button>
            {copied && <span className="text-green-600 text-xs">Copied!</span>}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['records', 'grants'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300'
              }`}
            >
              {tab === 'records' ? 'Health Records' : 'Access Grants'}
            </button>
          ))}
        </div>

        {activeTab === 'records' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-700">Your Health Records</h2>
              <button
                onClick={loadRecords}
                className="flex items-center gap-1 text-sm text-brand-600 hover:underline"
              >
                <Plus className="w-4 h-4" /> Refresh
              </button>
            </div>
            {loadingRecords ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No health records yet.</p>
                <p className="text-gray-400 text-sm mt-1">
                  Ask your doctor to issue a verifiable credential.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((r) => (
                  <div key={r.recordId} className="bg-white rounded-xl border border-gray-100 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                          {r.metadata.type}
                        </span>
                        <p className="text-sm text-gray-700 mt-2">
                          Issued by: <code className="text-xs">{r.metadata.issuedByDid}</code>
                        </p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(r.metadata.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'grants' && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-4">Grant Temporary Access</h2>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <p className="text-sm text-gray-500">
                Select a verified clinic to send a time-limited decryption key (valid 2 hours).
              </p>
              <select
                value={selectedClinic}
                onChange={(e) => setSelectedClinic(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Select a clinic --</option>
                {institutions.map((inst) => (
                  <option key={inst.id} value={inst.did}>
                    {inst.name} {inst.isVerified ? '✓' : ''}
                  </option>
                ))}
              </select>
              <button
                onClick={handleGrantAccess}
                disabled={!selectedClinic || grantingAccess}
                className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
              >
                {grantingAccess ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
                Issue Access Grant
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
