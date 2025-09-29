"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false); // estado del dialog
    const [errorMsg, setErrorMsg] = useState("Credenciales inválidas");
    const search = useSearchParams();

    useEffect(() => {
        if (search.get("logout") === "1") toast.success("Sesión cerrada");
    }, [search]);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const form = new FormData(e.currentTarget);
        const email = String(form.get("email") || "");
        const password = String(form.get("password") || "");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                toast.success("Bienvenido 👋");
                window.location.href = "/dashboard";
            } else {
                let msg = "Error de autenticación";
                try {
                    const data = await res.json();
                    if (res.status === 401) msg = data?.message || "Credenciales inválidas";
                    else if (data?.message) msg = data.message;
                } catch { }
                setErrorMsg(msg);
                setOpen(true); // abre el dialog
            }
        } catch {
            setErrorMsg("No se pudo conectar con el servidor");
            setOpen(true);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen grid place-items-center p-6">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            <Card className="w-full max-w-sm p-6 space-y-5 shadow-xl">
                <div className="space-y-1 text-center">
                    <h1 className="text-2xl font-semibold">Ingresar</h1>
                    <p className="text-sm text-muted-foreground">
                        Usa tu correo y contraseña para acceder
                    </p>
                </div>

                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            disabled={loading}
                            placeholder="tu@correo.com"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="password">Contraseña</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            disabled={loading}
                            placeholder="••••••••"
                        />
                    </div>

                    <Button className="w-full" type="submit" disabled={loading}>
                        {loading ? "Ingresando…" : "Ingresar"}
                    </Button>
                </form>

                <p className="text-xs text-center text-muted-foreground">
                    ¿Olvidaste tu contraseña? (pronto)
                </p>
            </Card>

            {/* Dialog de error */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Error</DialogTitle>
                        <DialogDescription>{errorMsg}</DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end">
                        <Button onClick={() => setOpen(false)}>Cerrar</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </main>
    );
}
