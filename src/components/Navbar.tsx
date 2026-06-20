'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { ShieldCheck, LogOut, User } from 'lucide-react';

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 font-bold text-brand-700 text-lg">
        <ShieldCheck className="w-6 h-6" />
        SovereignDoc
      </Link>
      <div className="flex items-center gap-4">
        {session ? (
          <>
            <span className="text-sm text-gray-600 flex items-center gap-1">
              <User className="w-4 h-4" />
              {session.user?.name}
            </span>
            <Link
              href={session.user?.role === 'patient' ? '/dashboard/patient' : '/dashboard/clinic'}
              className="text-sm text-brand-600 hover:underline"
            >
              Dashboard
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </>
        ) : (
          <Link
            href="/auth/signin"
            className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-brand-700 transition-colors"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
