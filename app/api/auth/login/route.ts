import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/api";
import { withDemoFallback } from "@/lib/safe-data";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const demoUsers = [
  { id: "demo-admin", name: "Admin SmartPharma", email: "admin@smartpharma.ai", password: "admin1234", role: "ADMIN" },
  { id: "demo-pharmacist", name: "Pharmacien Démo", email: "pharmacien@smartpharma.ai", password: "demo1234", role: "PHARMACIST" }
];

function findDemoUser(email: string, password: string) {
  const demoUser = demoUsers.find((item) => item.email === email && item.password === password);
  if (!demoUser) return null;
  return {
    id: demoUser.id,
    name: demoUser.name,
    email: demoUser.email,
    role: demoUser.role
  };
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError("Invalid credentials", 422);
  }

  const user = await withDemoFallback<any | null>(
    async () => {
      const dbUser = await prisma.user.findUnique({ where: { email: parsed.data.email } });
      if (dbUser && (await bcrypt.compare(parsed.data.password, dbUser.passwordHash))) {
        return {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role
        };
      }
      return findDemoUser(parsed.data.email, parsed.data.password);
    },
    () => findDemoUser(parsed.data.email, parsed.data.password)
  );

  if (!user) {
    return jsonError("Email ou mot de passe incorrect", 401);
  }

  return Response.json({ user, token: "demo-token" });
}
