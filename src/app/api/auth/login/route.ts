import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const { email, password } = await req.json();
    if (!email || !password) {
        return NextResponse.json({ message: "Faltan credenciales" }, { status: 400 });
    }

    const r = await fetch(`${process.env.BACKEND_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
    });

    const data = await r.json();
    if (!r.ok) return NextResponse.json(data, { status: r.status });

    const token = data.token as string;
    const resp = NextResponse.json({ user: data.user }, { status: 200 });
    resp.cookies.set("access_token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false, // en prod => true con HTTPS
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 días
    });
    return resp;
}
