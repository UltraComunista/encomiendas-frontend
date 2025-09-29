import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
    const cookieStore = await cookies();                   // 👈 ahora sí
    const token = cookieStore.get("access_token")?.value;

    // 1) Borrar cookie en Next
    const resp = NextResponse.json({ ok: true });
    resp.cookies.set("access_token", "", {
        httpOnly: true,
        sameSite: "lax",
        secure: false, // en prod => true con HTTPS
        path: "/",
        maxAge: 0,
    });

    // 2) Revocar en Laravel (si había token)
    if (token) {
        try {
            await fetch(`${process.env.BACKEND_URL}/auth/logout`, {
                method: "POST",
                headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
                cache: "no-store",
            });
        } catch {
            // silencioso: si falla, igual la cookie ya murió en el frontend
        }
    }

    // 3) No redirigimos aquí; deja que el botón cliente te lleve a /login
    return resp;
}
