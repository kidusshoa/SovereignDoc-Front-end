'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useWeb5 } from '@/hooks/useWeb5';

function SignInForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultRole = searchParams.get('role') === 'patient' ? 'patient' : 'institution';
  const [role, setRole] = useState<'patient' | 'institution'>(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { did, isLoading: web5Loading } = useWeb5();

  async function handleInstitutionLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signIn('institution-credentials', {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError('Invalid credentials. Please try again.');
    } else {
      router.push('/dashboard/clinic');
    }
  }

  async function handlePatientLogin() {
    if (!did) return;
    setLoading(true);
    const res = await signIn('patient-did', { did, redirect: false });
    setLoading(false);
    if (!res?.error) {
      router.push('/dashboard/patient');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 to-brand-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex justify-center mb-6">
          <ShieldCheck className="w-10 h-10 text-brand-600" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">Welcome to SovereignDoc</h1>
        <p className="text-gray-500 text-sm text-center mb-6">Sign in to access your records</p>

        {/* Role Tabs */}
        <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
          {(['patient', 'institution'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                role === r ? 'bg-white shadow text-brand-700' : 'text-gray-500'
              }`}
            >
              {r === 'patient' ? 'Patient' : 'Clinic / Institution'}
            </button>
          ))}
        </div>

        {role === 'patient' ? (
          <div className="space-y-4">
            <div className="p-4 bg-brand-50 border border-brand-200 rounded-xl text-sm text-brand-800">
              <p className="font-medium mb-1">Your Decentralized Identity</p>
              {web5Loading ? (
                <div className="flex items-center gap-2 text-brand-500">
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating your DID…
                </div>
              ) : (
                <code className="text-xs break-all">{did}</code>
              )}
            </div>
            <button
              onClick={handlePatientLogin}
              disabled={web5Loading || loading}
              className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign in with my DID
            </button>
          </div>
        ) : (
          <form onSubmit={handleInstitutionLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="admin@clinic.org"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-600 text-white py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          New institution?{' '}
          <a href="/institutions/register" className="text-brand-600 hover:underline">
            Register here
          </a>
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
