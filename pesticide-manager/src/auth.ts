import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  classifyIdentifier,
  hashToken,
  normalizePhone,
  phoneLookupVariants,
  safeCompareHex,
} from "@/lib/auth-helpers";

const providers = [
  Credentials({
    id: "credentials",
    name: "Email or Phone",
    credentials: {
      identifier: { label: "Email or phone", type: "text" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const identifier =
        typeof credentials?.identifier === "string"
          ? credentials.identifier.trim()
          : "";
      const password =
        typeof credentials?.password === "string" ? credentials.password : "";

      if (!identifier || !password) {
        return null;
      }

      const classified = classifyIdentifier(identifier);
      if (classified.type === "invalid") {
        return null;
      }

      const user =
        classified.type === "email"
          ? await prisma.user.findFirst({
              where: {
                email: {
                  equals: classified.normalized,
                  mode: "insensitive",
                },
              },
            })
          : await prisma.user.findFirst({
              where: {
                phone: {
                  in: phoneLookupVariants(identifier),
                },
              },
            });

      if (!user || !user.passwordHash) {
        return null;
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      };
    },
  }),
  Credentials({
    id: "phone-otp",
    name: "Phone OTP",
    credentials: {
      phone: { label: "Phone", type: "text" },
      code: { label: "OTP Code", type: "text" },
    },
    async authorize(credentials) {
      const rawPhone =
        typeof credentials?.phone === "string" ? credentials.phone.trim() : "";
      const code =
        typeof credentials?.code === "string" ? credentials.code.trim() : "";

      if (!rawPhone || !/^\d{6}$/.test(code)) {
        return null;
      }

      const normalizedPhone = normalizePhone(rawPhone);
      if (!normalizedPhone) {
        return null;
      }

      const tokenIdentifier = `otp:${normalizedPhone}`;
      const record = await prisma.verificationToken.findFirst({
        where: { identifier: tokenIdentifier },
      });

      if (!record || record.expires < new Date()) {
        if (record) {
          await prisma.verificationToken.deleteMany({
            where: { identifier: tokenIdentifier },
          });
        }
        return null;
      }

      const expectedHash = hashToken(`${normalizedPhone}:${code}`);
      if (!safeCompareHex(record.token, expectedHash)) {
        return null;
      }

      await prisma.verificationToken.deleteMany({
        where: { identifier: tokenIdentifier },
      });

      const user = await prisma.user.findFirst({
        where: {
          phone: {
            in: phoneLookupVariants(rawPhone),
          },
        },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      };
    },
  }),
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    newUser: "/register",
    error: "/login",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "FARMER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? "");
        (session.user as { role?: string }).role = String(
          token.role ?? "FARMER"
        );
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        return url === "/" || url === "/login"
          ? `${baseUrl}/dashboard`
          : `${baseUrl}${url}`;
      }
      try {
        const parsed = new URL(url);
        if (parsed.origin === baseUrl) {
          return parsed.pathname === "/" || parsed.pathname === "/login"
            ? `${baseUrl}/dashboard`
            : url;
        }
      } catch {
        // Fallback to /dashboard below
      }
      return `${baseUrl}/dashboard`;
    },
  },
});
