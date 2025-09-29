// src/app/(app)/dashboard/page.tsx
import { cookies, headers } from "next/headers";

async function getMe() {
    const cookieStore = await cookies();

    // construimos la URL absoluta del propio Next (http://host:puerto)
    const h = await headers();
    const host = h.get("host")!;
    const proto =
        h.get("x-forwarded-proto") ??
        (process.env.NODE_ENV === "production" ? "https" : "http");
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

export default async function DashboardPage() {
    const me = await getMe();
    const token = (await cookies()).get("access_token")?.value ?? null;

    return (
        <main className="p-6 space-y-4">
            <h1 className="text-2xl font-semibold">
                Hola, {me?.name ?? "usuario"}
            </h1>

            <section className="space-y-2">
                <h2 className="text-lg font-medium">Token (DEBUG)</h2>
                <code className="block rounded bg-muted p-3 text-sm break-all">
                    {token ?? "— sin token —"}
                </code>
            </section>

            <section className="space-y-2">
                <h2 className="text-lg font-medium">Datos de usuario</h2>
                <pre className="rounded bg-muted p-4 text-sm overflow-auto">
                    {JSON.stringify(me, null, 2)}
                </pre>
            </section>

            <p>Tu panel va aquí…</p>
        </main>
    );
}
