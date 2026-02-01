import { getPokemonByRegion } from "@/lib/pokeapi";
import InfinitePokemonGrid from "@/components/InfinitePokemonGrid";
import RegionSelector from "@/components/RegionSelector";
import Link from "next/link";
import { Suspense } from "react";

interface RegionPageProps {
    params: Promise<{
        name: string;
    }>;
}

// Loading component for Suspense
function PokemonGridSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(20)].map((_, i) => (
                <div key={i} className="glass rounded-2xl h-64 animate-pulse" />
            ))}
        </div>
    );
}

async function PokemonGrid({ regionName }: { regionName: string }) {
    const pokemonList = await getPokemonByRegion(regionName);

    return (
        <InfinitePokemonGrid allPokemon={pokemonList} regionName={regionName} />
    );
}

export default async function RegionPage({ params }: RegionPageProps) {
    const { name: regionName } = await params;

    return (
        <main className="min-h-screen p-8 md:p-24 relative overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 mb-8 text-slate-400 hover:text-white transition-colors group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span> Volver al inicio
                </Link>

                <header className="mb-12">
                    <h1 className="text-5xl md:text-7xl font-black mb-6 capitalize">
                        Región <span className="text-gradient">{regionName}</span>
                    </h1>
                    <RegionSelector activeRegion={regionName} />
                </header>

                <Suspense fallback={<PokemonGridSkeleton />}>
                    <PokemonGrid regionName={regionName} />
                </Suspense>
            </div>
        </main>
    );
}
