import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { clearLoginFailures, recordLoginFailure } from "@/lib/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  // Session 30 jours, portée par un cookie HttpOnly / SameSite=Lax.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/connexion" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email.trim().toLowerCase() : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;

        const user = await db.user.findUnique({
          where: { email },
          select: { id: true, email: true, name: true, passwordHash: true },
        });

        // Même traitement pour un email inconnu et un mauvais mot de passe.
        const passwordMatches = user ? await verifyPassword(user.passwordHash, password) : false;

        if (!user || !passwordMatches) {
          await recordLoginFailure(email);
          return null;
        }

        await clearLoginFailures(email);

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        const account = await db.user.findUnique({
          where: { id: user.id },
          select: { sessionVersion: true },
        });

        token.uid = user.id;
        token.sv = account?.sessionVersion ?? -1;
      }

      return token;
    },
    session({ session, token }) {
      if (typeof token.uid === "string" && typeof token.sv === "number") {
        session.user.id = token.uid;
        session.user.sessionVersion = token.sv;
      }

      return session;
    },
  },
});
