import { getPokemonByType } from "@/lib/pokeapi";
import InfinitePokemonGrid from "@/components/InfinitePokemonGrid";
import Link from "next/link";
import { Suspense } from "react";
import { getTypeColor } from "@/lib/colors";

interface TypePageProps {
    params: Promise<{
        name: string;
    }>;
}

function PokemonGridSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(20)].map((_, i) => (
                <div key={i} className="glass rounded-2xl h-64 animate-pulse" />
            ))}
        </div>
    );
}

async function PokemonGrid({ typeName }: { typeName: string }) {
    const pokemonList = await getPokemonByType(typeName);

    return (
        <InfinitePokemonGrid allPokemon={pokemonList} regionName={`type-${typeName}`} />
    );
}

export default async function TypePage({ params }: TypePageProps) {
    const { name: typeName } = await params;

    return (
        <main className="min-h-screen p-8 md:p-24 relative overflow-hidden font-body">
            <div
                className="absolute top-0 left-0 -z-10 w-full h-full opacity-10 blur-[150px] pointer-events-none"
                style={{ background: `radial-gradient(circle at 30% 20%, ${getTypeColor(typeName)}, transparent)` }}
            />

            <div className="max-w-7xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 mb-8 text-slate-400 hover:text-white transition-colors group px-4 py-2 glass rounded-xl border-l-2 border-accent"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span> Volver al inicio
                </Link>

                <header className="mb-12">
                    <span className="block text-sm font-title text-accent uppercase tracking-widest mb-2">Filtrado por tipo</span>
                    <h1 className="text-5xl md:text-7xl font-title mb-6 capitalize tracking-wide text-white">
                        Tipo <span style={{ color: getTypeColor(typeName) }}>{typeName}</span>
                    </h1>
                </header>

                <Suspense fallback={<PokemonGridSkeleton />}>
                    <PokemonGrid typeName={typeName} />
                </Suspense>
            </div>
        </main>
    );
}
