import NextAuth, { type DefaultSession } from "next-auth";
import AzureAD from "next-auth/providers/azure-ad";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

type Role = "ADMIN" | "EDITOR" | "VIEWER";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      active: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role?: Role;
    active?: boolean;
  }
}

const devLoginSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().optional()
});

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function allowedDomains() {
  return (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);
}

function isAllowedEmail(email: string) {
  const domains = allowedDomains();
  if (domains.length === 0) return true;
  const domain = email.split("@")[1]?.toLowerCase();
  return Boolean(domain && domains.includes(domain));
}

async function upsertAccount(email: string, name?: string | null, image?: string | null) {
  const normalizedEmail = email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  const role: Role = adminEmails().includes(normalizedEmail) ? "ADMIN" : ((existing?.role as Role | undefined) ?? "VIEWER");

  return prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {
      name: name ?? existing?.name,
      image: image ?? existing?.image,
      role,
      lastLoginAt: new Date()
    },
    create: {
      email: normalizedEmail,
      name: name ?? normalizedEmail.split("@")[0],
      image,
      role,
      active: true,
      lastLoginAt: new Date()
    }
  });
}

const providers = [];

if (
  process.env.MICROSOFT_ENTRA_CLIENT_ID &&
  process.env.MICROSOFT_ENTRA_CLIENT_SECRET &&
  process.env.MICROSOFT_ENTRA_TENANT_ID
) {
  providers.push(
    AzureAD({
      clientId: process.env.MICROSOFT_ENTRA_CLIENT_ID,
      clientSecret: process.env.MICROSOFT_ENTRA_CLIENT_SECRET,
      issuer: `https://login.microsoftonline.com/${process.env.MICROSOFT_ENTRA_TENANT_ID}/v2.0/`
    })
  );
}

if (process.env.ENABLE_DEV_LOGIN === "true") {
  providers.push(
    Credentials({
      name: "Development login",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" }
      },
      async authorize(rawCredentials) {
        const parsed = devLoginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;
        const fallbackEmail = adminEmails()[0] ?? "admin@cchc.local";
        const email = (parsed.data.email ?? fallbackEmail).toLowerCase();
        if (!isAllowedEmail(email) && !email.endsWith("@cchc.local")) return null;
        const user = await upsertAccount(email, parsed.data.name);
        if (!user.active) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role as Role,
          active: user.active
        };
      }
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login"
  },
  providers,
  callbacks: {
    async signIn({ user, profile }) {
      const profileEmail =
        user.email ??
        (typeof profile?.email === "string" ? profile.email : undefined) ??
        (typeof profile?.preferred_username === "string" ? profile.preferred_username : undefined);

      if (!profileEmail) return false;
      const email = profileEmail.toLowerCase();
      if (!isAllowedEmail(email)) return false;

      const dbUser = await upsertAccount(email, user.name, user.image);
      if (!dbUser.active) return false;
      user.id = dbUser.id;
      user.role = dbUser.role as Role;
      user.active = dbUser.active;
      return true;
    },
    async jwt({ token, user }) {
      const email = (user?.email ?? token.email)?.toLowerCase();
      if (email) {
        const dbUser = await prisma.user.findUnique({ where: { email } });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role as Role;
          token.active = dbUser.active;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.role = (typeof token.role === "string" ? token.role : "VIEWER") as Role;
        session.user.active = typeof token.active === "boolean" ? token.active : false;
      }
      return session;
    }
  }
});
