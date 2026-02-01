"use client";

import Link from "next/link";
import { PokemonDetail } from "@/types/pokemon";

interface PokemonCardProps {
    name: string;
    data?: PokemonDetail;
    regionId?: number;
    fromRegion?: string;
}

export default function PokemonCard({ name, data, regionId, fromRegion }: PokemonCardProps) {
    // If no data is provided, we show a basic placeholder or nothing 
    // until the parent provides the fetched data.
    if (!data) return <div className="glass rounded-2xl h-64 animate-pulse" />;

    const pokemon = data;
    const href = fromRegion ? `/pokemon/${name}?from=${fromRegion}` : `/pokemon/${name}`;

    return (
        <Link href={href} className="block">
            <div className="glass glass-hover rounded-2xl p-6 flex flex-col items-center justify-center transition-all duration-300">
                <div className="relative group">
                    <div className="absolute inset-0 bg-accent/20 blur-3xl rounded-full scale-50 group-hover:scale-100 transition-transform duration-500 opacity-0 group-hover:opacity-100" />
                    <img
                        src={pokemon.sprites.other["official-artwork"].front_default}
                        alt={name}
                        className="w-40 h-40 relative z-10 transition-transform duration-500 group-hover:scale-110"
                    />
                </div>

                <h3 className="text-xl font-title capitalize mt-4 text-white tracking-wider">
                    {name}
                </h3>

                <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                    {regionId !== undefined && (
                        <span className="text-slate-500 font-mono font-bold text-xs ring-1 ring-slate-800 px-1.5 py-0.5 rounded">
                            #{String(regionId).padStart(3, '0')}
                        </span>
                    )}
                    {pokemon.types.map((t) => (
                        <span
                            key={t.type.name}
                            className={`px-3 py-1 rounded-full text-xs font-semibold text-white/90 shadow-sm type-${t.type.name}`}
                        >
                            {t.type.name}
                        </span>
                    ))}
                </div>
            </div>
        </Link>
    );
}
