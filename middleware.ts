// middleware.ts (en la raíz del repo)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
    const token = req.cookies.get("access_token")?.value;
    const { pathname } = req.nextUrl;

    const isApi = pathname.startsWith("/api");
    const isLogin = pathname.startsWith("/login");
    const isStatic = pathname.startsWith("/_next") || pathname.startsWith("/favicon.ico") || pathname.startsWith("/assets");

    if (isApi || isStatic) return NextResponse.next();

    if (!token && !isLogin) {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }

    if (token && isLogin) {
        const url = req.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next|favicon.ico|assets).*)"],
};
