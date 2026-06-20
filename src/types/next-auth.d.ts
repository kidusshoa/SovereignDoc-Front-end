import 'next-auth';

declare module 'next-auth' {
  interface User {
    accessToken?: string;
    did?: string;
    role?: 'patient' | 'institution';
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      accessToken?: string;
      did?: string;
      role?: 'patient' | 'institution';
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string;
    did?: string;
    role?: 'patient' | 'institution';
  }
}
