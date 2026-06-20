import Link from 'next/link';
import { ShieldCheck, Lock, FileCheck, Zap } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

const features = [
  {
    icon: Lock,
    title: 'Sovereign Identity',
    description: 'Your DID is generated in-browser. Private keys never leave your device.',
  },
  {
    icon: FileCheck,
    title: 'Verifiable Credentials',
    description: 'Doctors sign health records as cryptographically verifiable credentials.',
  },
  {
    icon: Zap,
    title: 'Instant Access Grants',
    description: 'Share a time-limited decryption key with any clinic — then revoke it.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-brand-900 to-brand-600 text-white py-24 px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <ShieldCheck className="w-16 h-16 text-brand-100" />
            </div>
            <h1 className="text-5xl font-extrabold mb-4">
              Your Health Records.<br />Your Sovereign Control.
            </h1>
            <p className="text-brand-100 text-lg mb-8 max-w-xl mx-auto">
              SovereignDoc uses decentralized identity and Web5 DWNs so your medical data
              lives with you — not in a hackable hospital database.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Link
                href="/auth/signin?role=patient"
                className="bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-brand-50 transition-colors"
              >
                I&apos;m a Patient
              </Link>
              <Link
                href="/auth/signin?role=institution"
                className="border border-white text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-700 transition-colors"
              >
                I&apos;m a Clinic
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
              Built on Web5 — Private by Design
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="p-6 border border-gray-100 rounded-2xl hover:shadow-md transition-shadow">
                  <Icon className="w-8 h-8 text-brand-600 mb-4" />
                  <h3 className="font-semibold text-lg mb-2">{title}</h3>
                  <p className="text-gray-500 text-sm">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-800 text-gray-400 text-center text-sm py-4">
        &copy; 2026 SovereignDoc — Decentralized Health Records
      </footer>
    </div>
  );
}
