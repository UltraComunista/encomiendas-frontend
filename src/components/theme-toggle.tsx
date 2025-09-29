"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
    const [mounted, setMounted] = useState(false);
    const isDark = () =>
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");

    useEffect(() => setMounted(true), []);

    const toggle = () => {
        const el = document.documentElement;
        el.classList.toggle("dark");
        // guarda preferencia
        const val = el.classList.contains("dark") ? "dark" : "light";
        try { localStorage.setItem("theme", val); } catch { }
    };

    // aplica preferencia al cargar
    useEffect(() => {
        try {
            const saved = localStorage.getItem("theme");
            if (saved === "dark") document.documentElement.classList.add("dark");
            if (saved === "light") document.documentElement.classList.remove("dark");
        } catch { }
    }, []);

    if (!mounted) return null;

    return (
        <button
            onClick={toggle}
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm
                 hover:bg-accent hover:text-accent-foreground transition"
            title="Cambiar tema"
            aria-label="Cambiar tema"
        >
            {isDark() ? "☀️ Claro" : "🌙 Oscuro"}
        </button>
    );
}
