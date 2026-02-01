"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBar() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/pokemon/${query.toLowerCase().trim()}`);
        }
    };

    return (
        <form onSubmit={handleSearch} className="relative w-full max-w-2xl mx-auto group">
            <div className="absolute inset-0 bg-accent/20 blur-2xl rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />

            <div className="relative glass rounded-2xl p-2 flex items-center gap-2 border-2 border-white/10 focus-within:border-accent transition-all duration-300">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 ml-4 text-white/40 group-focus-within:text-accent transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>

                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Busca un Pokémon por nombre o ID..."
                    className="w-full bg-transparent border-none focus:ring-0 text-white placeholder:text-white/30 text-lg py-3 px-2 font-body font-medium"
                />

                <button
                    type="submit"
                    className="bg-accent hover:brightness-110 text-white font-title px-8 py-3 rounded-xl transition-all duration-300 active:scale-95 tracking-wide shadow-[0_0_20px_rgba(238,21,21,0.3)]"
                >
                    Buscar
                </button>
            </div>

            <div className="mt-3 flex gap-4 text-xs font-title text-slate-500 uppercase tracking-widest justify-center">
                <span className="text-accent">Prueba:</span>
                <button
                    type="button"
                    onClick={() => router.push('/pokemon/pikachu')}
                    className="hover:text-white transition-colors"
                >
                    Pikachu
                </button>
                <button
                    type="button"
                    onClick={() => router.push('/pokemon/charizard')}
                    className="hover:text-accent transition-colors"
                >
                    Charizard
                </button>
                <button
                    type="button"
                    onClick={() => router.push('/pokemon/150')}
                    className="hover:text-accent transition-colors"
                >
                    Mewtwo
                </button>
            </div>
        </form>
    );
}
