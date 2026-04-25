import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email as string;
        const password = credentials.password as string;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash || !user.isActive) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email ?? email,
          name: user.name,
          role: user.role,
          companyId: user.companyId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        if (user.id) token.id = user.id;
        token.role = user.role as UserRole;
        token.companyId = user.companyId as string | null;
      }

      const uid = ((token.sub as string | undefined) ?? (token.id as string | undefined)) as string | undefined;
      const email = (token.email as string | undefined)?.trim().toLowerCase();

      const needsProfileSync =
        !token.role || (token.role !== "SUPER_ADMIN" && !token.companyId);

      const resolveDbUser = async () => {
        if (uid) {
          return prisma.user.findUnique({
            where: { id: uid },
            select: { id: true, role: true, companyId: true, name: true, email: true },
          });
        }
        if (email) {
          return prisma.user.findFirst({
            where: { email: { equals: email, mode: "insensitive" } },
            select: { id: true, role: true, companyId: true, name: true, email: true },
          });
        }
        return null;
      };

      // Подтянуть профиль из БД, если JWT неполный (старый/мигрированный токен).
      if (needsProfileSync) {
        const dbUser = await resolveDbUser();
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.companyId = dbUser.companyId;
          token.name = dbUser.name;
          token.email = dbUser.email;
        }
      }

      // Тенантные роли без companyId в токене — повторная синхронизация.
      if (!user && !token.companyId && token.role && token.role !== "SUPER_ADMIN") {
        const dbUser = await resolveDbUser();
        if (dbUser) {
          token.role = dbUser.role;
          token.companyId = dbUser.companyId;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.companyId = token.companyId as string | null;
      }
      return session;
    },
  },
});
