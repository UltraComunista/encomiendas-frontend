import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const cookieStore = await cookies();                   // 👈 ahora sí
    const token = cookieStore.get("access_token")?.value;
    if (!token) return NextResponse.json({ message: "No autenticado" }, { status: 401 });

    const r = await fetch(`${process.env.BACKEND_URL}/auth/me`, {
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        cache: "no-store",
    });

    const data = await r.json();
    return NextResponse.json(data, { status: r.status });
}
