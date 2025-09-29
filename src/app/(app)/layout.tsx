// src/app/(app)/layout.tsx
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import AppShell from "@/components/layout/app-shell";

async function getMe() {
    const cookieStore = await cookies();

    // Construir la URL absoluta del propio Next (http://host:puerto)
    const h = await headers();
    const host = h.get("host")!;
    const proto = h.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
    const base = `${proto}://${host}`;

    const r = await fetch(`${base}/api/auth/me`, {
        headers: {
            cookie: cookieStore.toString(),
            accept: "application/json",
        },
        cache: "no-store",
    });

    if (!r.ok) return null;
    return r.json();
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const me = await getMe();
    if (!me) redirect("/login");
    return <AppShell>{children}</AppShell>;
}
