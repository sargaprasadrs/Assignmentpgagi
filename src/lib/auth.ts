import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { logger } from "@/lib/logger";

interface StoredUser {
  id: string;
  email: string;
  name: string;
  password: string;
  createdAt: string;
}

const users: StoredUser[] = [];

export async function registerUser(
  email: string,
  password: string,
  name?: string
): Promise<{ id: string; email: string; name: string } | null> {
  const existing = users.find((u) => u.email === email);
  if (existing) return null;

  const hashed = await bcrypt.hash(password, 10);
  const user: StoredUser = {
    id: `user-${users.length + 1}`,
    email,
    name: name || email.split("@")[0],
    password: hashed,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  logger.info("User registered", { id: user.id, email: user.email });
  return { id: user.id, email: user.email, name: user.name };
}

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: {},
        password: {},
        mode: {},
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email as string;
        const password = credentials.password as string;
        const mode = (credentials.mode as string) || "signin";

        if (mode === "signup") {
          const user = await registerUser(email, password);
          return user;
        }

        const user = users.find((u) => u.email === email);
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [
          GitHub({
            clientId: process.env.AUTH_GITHUB_ID,
            clientSecret: process.env.AUTH_GITHUB_SECRET,
          }),
        ]
      : []),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
});
