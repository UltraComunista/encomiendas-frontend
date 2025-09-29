"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Me = {
    id: number;
    name: string;
    email: string;
    created_at?: string;
    updated_at?: string;
};

export default function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [user, setUser] = useState<Me | null>(null);
    const [open, setOpen] = useState(false); // modal info usuario

    // Carga del user desde el BFF (usa cookie HttpOnly)
    useEffect(() => {
        let mounted = true;
        fetch("/api/auth/me", { cache: "no-store", headers: { Accept: "application/json" } })
            .then(async (r) => (r.ok ? r.json() : null))
            .then((u) => { if (mounted) setUser(u); })
            .catch(() => { });
        return () => { mounted = false; };
    }, []);

    const initials = useMemo(() => {
        if (!user?.name) return "U";
        return user.name.split(" ").slice(0, 2).map(s => s[0]?.toUpperCase()).join("");
    }, [user]);

    const navItems = [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/usuarios", label: "Usuarios" },
        { href: "/encomiendas", label: "Encomiendas" },
        { href: "/reportes", label: "Reportes" },
    ];

    const isActive = (href: string) =>
        pathname === href || pathname.startsWith(href + "/");

    const logout = async () => {
        // opcion client: mensaje y redirección
        try { await fetch("/api/auth/logout", { method: "POST" }); } catch { }
        window.location.href = "/login?logout=1";
    };

    return (
        <div className="min-h-screen grid grid-cols-[240px_1fr] grid-rows-[56px_1fr] dark:bg-background">
            {/* Sidebar */}
            <aside className="row-span-2 col-start-1 bg-muted/40 border-r">
                <div className="h-14 flex items-center px-4 border-b">
                    <span className="font-semibold">Encomiendas</span>
                </div>
                <nav className="p-2 space-y-1">
                    {navItems.map((it) => (
                        <Link
                            key={it.href}
                            href={it.href}
                            className={`block px-3 py-2 rounded-lg text-sm transition
                ${isActive(it.href)
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-accent hover:text-accent-foreground"
                                }`}
                        >
                            {it.label}
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* Navbar */}
            <header className="col-start-2 h-14 border-b flex items-center justify-between px-4 gap-2 bg-background/80 backdrop-blur">
                <div className="text-sm text-muted-foreground">
                    {navItems.find(n => isActive(n.href))?.label ?? "Panel"}
                </div>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <DropdownMenu>
                        <DropdownMenuTrigger className="outline-none">
                            <Avatar className="h-8 w-8">
                                <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel className="text-xs">
                                {user?.name || "Usuario"}<br />
                                <span className="text-muted-foreground">{user?.email}</span>
                            </DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => setOpen(true)}>
                                Información del usuario
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={logout}>
                                Salir
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            {/* Content */}
            <main className="col-start-2 p-6">
                {children}
            </main>

            {/* Modal de información del usuario */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Usuario autenticado</DialogTitle>
                        <DialogDescription>
                            Detalles básicos de tu sesión actual.
                        </DialogDescription>
                    </DialogHeader>
                    {user ? (
                        <div className="space-y-2 text-sm">
                            <div><span className="font-medium">ID:</span> {user.id}</div>
                            <div><span className="font-medium">Nombre:</span> {user.name}</div>
                            <div><span className="font-medium">Email:</span> {user.email}</div>
                            {user.created_at && (
                                <div><span className="font-medium">Creado:</span> {new Date(user.created_at).toLocaleString()}</div>
                            )}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Cargando…</p>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
