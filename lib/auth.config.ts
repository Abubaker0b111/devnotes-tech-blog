import type { NextAuthConfig } from "next-auth";

// Shared Auth.js settings. This file does not import Prisma, so proxy.ts can use it
// to read the session cookie (a signed JWT) without touching the database.
export const authConfig = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [],
  callbacks: {
    // Copy the user's id and role into the token, then into the session.
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      session.user.role = token.role ?? "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;
