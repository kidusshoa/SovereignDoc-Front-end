import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { api } from '@/lib/axios';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    CredentialsProvider({
      id: 'institution-credentials',
      name: 'Institution Login',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const res = await api.post('/auth/login', {
            email: credentials.email,
            password: credentials.password,
          });
          const { accessToken, institution } = res.data;
          return {
            id: institution.id,
            email: institution.adminEmail,
            name: institution.name,
            accessToken,
            did: institution.did,
            role: 'institution' as const,
          };
        } catch {
          return null;
        }
      },
    }),
    CredentialsProvider({
      id: 'patient-did',
      name: 'Patient DID Login',
      credentials: {
        did: { label: 'DID', type: 'text' },
        signature: { label: 'Signature', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.did) return null;
        return {
          id: credentials.did as string,
          name: 'Patient',
          email: '',
          did: credentials.did as string,
          role: 'patient' as const,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.did = (user as any).did;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        accessToken: token.accessToken as string,
        did: token.did as string,
        role: token.role as 'patient' | 'institution',
      };
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  session: { strategy: 'jwt' },
});
