"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

type User = {
    id: number;
    name: string;
    email: string;
    role: "admin" | "operador" | "visor";
    active: boolean;
};

const SEED: User[] = [
    { id: 1, name: "Admin", email: "admin@example.com", role: "admin", active: true },
    { id: 2, name: "Rider 1", email: "rider1@example.com", role: "operador", active: true },
    { id: 3, name: "Visor", email: "visor@example.com", role: "visor", active: false },
];

export default function UsuariosPage() {
    // carga/persistencia simple en localStorage (mock)
    const [rows, setRows] = useState<User[]>([]);
    useEffect(() => {
        const raw = typeof window !== "undefined" ? localStorage.getItem("mock_users") : null;
        setRows(raw ? JSON.parse(raw) : SEED);
    }, []);
    useEffect(() => {
        if (typeof window !== "undefined") localStorage.setItem("mock_users", JSON.stringify(rows));
    }, [rows]);

    // estado UI
    const [q, setQ] = useState("");
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<User | null>(null);

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return rows;
        return rows.filter(u =>
            u.name.toLowerCase().includes(term) ||
            u.email.toLowerCase().includes(term) ||
            u.role.toLowerCase().includes(term)
        );
    }, [q, rows]);

    function startCreate() {
        setEditing({ id: 0, name: "", email: "", role: "visor", active: true });
        setOpen(true);
    }
    function startEdit(u: User) {
        setEditing({ ...u });
        setOpen(true);
    }
    function save() {
        if (!editing) return;
        if (!editing.name || !editing.email) return;

        if (editing.id === 0) {
            const nextId = rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
            setRows([{ ...editing, id: nextId }, ...rows]);
        } else {
            setRows(rows.map(r => (r.id === editing.id ? editing : r)));
        }
        setOpen(false);
    }
    function remove(id: number) {
        if (!confirm("¿Eliminar usuario?")) return;
        setRows(rows.filter(r => r.id !== id));
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-semibold">Usuarios</h1>
                <div className="flex items-center gap-2">
                    <Input
                        placeholder="Buscar por nombre, email, rol…"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        className="w-64"
                    />
                    <Button onClick={startCreate}>Nuevo</Button>
                </div>
            </div>

            <div className="rounded-xl border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">ID</TableHead>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Rol</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="w-52 text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map((u) => (
                            <TableRow key={u.id}>
                                <TableCell>{u.id}</TableCell>
                                <TableCell className="font-medium">{u.name}</TableCell>
                                <TableCell>{u.email}</TableCell>
                                <TableCell>
                                    <Badge variant="secondary">{u.role}</Badge>
                                </TableCell>
                                <TableCell>
                                    {u.active ? <Badge>Activo</Badge> : <Badge variant="outline">Inactivo</Badge>}
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => startEdit(u)}>
                                        Editar
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => remove(u.id)}>
                                        Eliminar
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">
                                    Sin resultados.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Modal crear/editar */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing?.id ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
                        <DialogDescription>Formulario ficticio (solo frontend).</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-3">
                        <div className="grid gap-1">
                            <Label>Nombre</Label>
                            <Input
                                value={editing?.name ?? ""}
                                onChange={(e) => setEditing((p) => (p ? { ...p, name: e.target.value } : p))}
                            />
                        </div>
                        <div className="grid gap-1">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={editing?.email ?? ""}
                                onChange={(e) => setEditing((p) => (p ? { ...p, email: e.target.value } : p))}
                            />
                        </div>
                        <div className="grid gap-1">
                            <Label>Rol</Label>
                            <Select
                                value={editing?.role ?? "visor"}
                                onValueChange={(val: "admin" | "operador" | "visor") =>
                                    setEditing((p) => (p ? { ...p, role: val } : p))
                                }
                            >
                                <SelectTrigger><SelectValue placeholder="Selecciona rol" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="operador">Operador</SelectItem>
                                    <SelectItem value="visor">Visor</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center justify-between">
                            <Label className="text-sm">Estado</Label>
                            <Button
                                variant={editing?.active ? "default" : "outline"}
                                onClick={() => setEditing((p) => (p ? { ...p, active: !p.active } : p))}
                                type="button"
                            >
                                {editing?.active ? "Activo" : "Inactivo"}
                            </Button>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                        <Button onClick={save}>Guardar</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
