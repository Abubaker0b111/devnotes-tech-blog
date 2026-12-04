import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { authConfig } from "./auth.config";
import { loginSchema } from "./validation";

// GitHub login (bonus) is only switched on when its keys are in .env.
const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, name: true, email: true, image: true, role: true, passwordHash: true },
        });
        // OAuth-only accounts have no password hash.
        if (!user || !user.passwordHash) return null;

        const passwordOk = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!passwordOk) return null;

        // Never return the hash – only safe fields go into the token.
        return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
      },
    }),
    ...(githubEnabled ? [GitHub] : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, account }) {
      if (user && account?.provider === "github") {
        // First GitHub login creates a normal USER account; later logins reuse it.
        const email = user.email?.toLowerCase();
        if (!email) throw new Error("GitHub account has no public email.");
        const dbUser = await prisma.user.upsert({
          where: { email },
          update: {},
          create: { email, name: user.name ?? email.split("@")[0], image: user.image ?? null, role: "USER" },
          select: { id: true, role: true },
        });
        token.id = dbUser.id;
        token.role = dbUser.role;
        return token;
      }
      return authConfig.callbacks.jwt({ token, user });
    },
  },
});

export const isGithubEnabled = githubEnabled;
