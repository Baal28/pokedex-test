import { getPokemonDetail, getPokemonSpecies, getEvolutionChain } from "@/lib/pokeapi";
import Link from "next/link";
import EvolutionChain from "@/components/EvolutionChain";
import { getTypeColor } from "@/lib/colors";

interface PokemonPageProps {
    params: Promise<{
        name: string;
    }>;
    searchParams: Promise<{
        from?: string;
    }>;
}

const genToRegion: { [key: string]: string } = {
    "generation-i": "kanto",
    "generation-ii": "johto",
    "generation-iii": "hoenn",
    "generation-iv": "sinnoh",
    "generation-v": "unova",
    "generation-vi": "kalos",
    "generation-vii": "alola",
    "generation-viii": "galar",
};

export default async function PokemonPage({ params, searchParams }: PokemonPageProps) {
    const { name } = await params;
    const { from } = await searchParams;
    const pokemon = await getPokemonDetail(name);
    const species = await getPokemonSpecies(pokemon.species.url);
    const nativeRegion = genToRegion[species.generation.name] || "kanto";
    const regionName = from || nativeRegion;

    // Navigation and Pokedex ID logic
    const isType = !!from?.startsWith("type-");
    const displayFrom = (isType && from) ? from.replace("type-", "") : regionName;
    const contextLabel = isType ? "Tipo" : "Región";
    const backUrl = isType ? `/type/${displayFrom}` : `/region/${displayFrom}`;
    const pokedexRegion = isType ? nativeRegion : regionName;
    const contextName = displayFrom;

    const evolutionStages = await getEvolutionChain(species.evolution_chain.url);

    const statsMap: { [key: string]: string } = {
        hp: "HP",
        attack: "ATK",
        defense: "DEF",
        "special-attack": "S-ATK",
        "special-defense": "S-DEF",
        speed: "SPD",
    };

    return (
        <main className="min-h-screen p-8 md:p-24 relative overflow-hidden font-body">
            <div className="absolute top-0 right-0 -z-10 w-full h-full opacity-10 blur-[150px] mix-blend-screen pointer-events-none"
                style={{ background: `radial-gradient(circle at 70% 30%, ${getTypeColor(pokemon.types[0].type.name)}, transparent)` }} />

            <div className="max-w-4xl mx-auto">
                <div className="flex flex-wrap gap-4 mb-12">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors group px-4 py-2 glass rounded-xl"
                    >
                        <span className="group-hover:-translate-x-1 transition-transform">←</span> Inicio
                    </Link>
                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors group px-4 py-2 glass rounded-xl border-l-2 border-accent"
                    >
                        <span className="group-hover:-translate-x-1 transition-transform">←</span> <span className="capitalize">{contextLabel} {contextName}</span>
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full scale-110" />
                        <img
                            src={pokemon.sprites.other["official-artwork"].front_default}
                            alt={pokemon.name}
                            className="w-full relative z-10 drop-shadow-[0_0_50px_rgba(255,255,255,0.2)]"
                        />
                    </div>

                    <div className="glass rounded-3xl p-6 md:p-10">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
                            <div>
                                <span className="text-slate-500 font-mono text-xl">#{String(pokemon.id).padStart(3, '0')}</span>
                                <h1 className="text-4xl md:text-6xl font-title text-white capitalize tracking-wide mt-2 drop-shadow-lg">{pokemon.name}</h1>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                {(() => {
                                    const regionPokedexMap: { [key: string]: string } = {
                                        kanto: "kanto",
                                        johto: "original-johto",
                                        hoenn: "hoenn",
                                        sinnoh: "extended-sinnoh",
                                        unova: "original-unova",
                                        kalos: "kalos-central",
                                        alola: "original-alola",
                                        galar: "galar"
                                    };
                                    const targetPokedex = regionPokedexMap[pokedexRegion] || pokedexRegion;
                                    const regionalEntry = species.pokedex_numbers.find(n => n.pokedex.name.includes(targetPokedex));
                                    if (regionalEntry) {
                                        return (
                                            <span className="text-slate-400 font-mono font-bold text-sm bg-white/5 px-2 py-1 rounded-lg border border-white/10">
                                                #{String(regionalEntry.entry_number).padStart(3, '0')}
                                            </span>
                                        );
                                    }
                                    return null;
                                })()}
                                <div className="flex flex-wrap gap-2">
                                    {pokemon.types.map((t) => (
                                        <span
                                            key={t.type.name}
                                            className="px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-lg"
                                            style={{ backgroundColor: getTypeColor(t.type.name) }}
                                        >
                                            {t.type.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-title text-white uppercase tracking-wider mb-6 pb-2 border-b-2 border-accent inline-block">Estadísticas Base</h3>
                                <div className="space-y-4">
                                    {pokemon.stats.map((s) => (
                                        <div key={s.stat.name} className="space-y-1.5">
                                            <div className="flex justify-between text-sm font-medium">
                                                <span className="text-slate-300">{statsMap[s.stat.name] || s.stat.name}</span>
                                                <span>{s.base_stat}</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-accent transition-all duration-1000"
                                                    style={{ width: `${(s.base_stat / 255) * 100}%`, backgroundColor: getTypeColor(pokemon.types[0].type.name) }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6 pt-4">
                                <div className="glass bg-white/5 p-4 rounded-2xl border-b-4 border-accent">
                                    <span className="block text-xs font-title text-accent uppercase mb-1">Altura</span>
                                    <span className="text-2xl font-black text-white">{pokemon.height / 10} m</span>
                                </div>
                                <div className="glass bg-white/5 p-4 rounded-2xl border-b-4 border-accent">
                                    <span className="block text-xs font-title text-accent uppercase mb-1">Peso</span>
                                    <span className="text-2xl font-black text-white">{pokemon.weight / 10} kg</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto mt-16 px-4">
                <EvolutionChain stages={evolutionStages} />
            </div>
        </main>
    );
}
