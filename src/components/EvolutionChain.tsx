import { getPokemonDetail } from "@/lib/pokeapi";
import Link from "next/link";
import { EvolutionStage } from "@/types/pokemon";

async function fetchStageImages(stage: EvolutionStage): Promise<EvolutionStage> {
    const detail = await getPokemonDetail(stage.name).catch(() => null);
    const image = detail?.sprites.other["official-artwork"].front_default;

    // Standard evolutions
    const evolvedToWithImages = await Promise.all(
        (stage.evolves_to || []).map(fetchStageImages)
    );

    // Check for Mega/Gmax varieties
    let extraVarieties: EvolutionStage[] = [];
    if (stage.species_url) {
        try {
            const resp = await fetch(stage.species_url);
            const speciesData = await resp.json();
            const megas = (speciesData.varieties || []).filter((v: any) =>
                !v.is_default && (v.pokemon.name.includes("-mega") || v.pokemon.name.includes("-gmax"))
            );

            extraVarieties = await Promise.all(megas.map(async (v: any) => {
                const vDetail = await getPokemonDetail(v.pokemon.name).catch(() => null);

                // Try to fetch Mega Stone image
                let itemImage = null;
                if (v.pokemon.name.includes("-mega")) {
                    const speciesName = stage.name;
                    const suffix = v.pokemon.name.split("-mega-")[1]; // x or y
                    const stoneName = `${speciesName}ite${suffix ? `-${suffix}` : ""}`;
                    const { getItemSprite } = await import("@/lib/pokeapi");
                    itemImage = await getItemSprite(stoneName);
                }

                return {
                    name: v.pokemon.name,
                    image: vDetail?.sprites.other["official-artwork"].front_default,
                    min_level: null,
                    itemImage: itemImage,
                    trigger: "mega-evolution",
                    evolves_to: []
                };
            }));
        } catch (e) {
            console.error("Error fetching varieties:", e);
        }
    }

    return {
        ...stage,
        image,
        evolves_to: [...evolvedToWithImages, ...extraVarieties]
    };
}

function EvolutionArrow({ stage, isVertical = false }: { stage: EvolutionStage; isVertical?: boolean }) {
    let condition = "Evolución especial";
    const itemSprite = stage.itemImage || stage.heldItemImage;

    const format = (str: string) => str.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    if (stage.trigger === "level-up") {
        if (stage.min_level) condition = `Nivel ${stage.min_level}`;
        else if (stage.happiness) condition = `Felicidad (${stage.happiness})`;
        else if (stage.held_item) condition = `Con ${format(stage.held_item)}`;
        else if (stage.location) condition = `En ${format(stage.location)}`;
        else if (stage.time_of_day) condition = `De ${stage.time_of_day === 'day' ? 'Día' : 'Noche'}`;
        else if (stage.known_move) condition = `Con ${format(stage.known_move)}`;
        else condition = "Subir Nivel";
    } else if (stage.trigger === "use-item") {
        condition = stage.item ? format(stage.item) : "Usar Objeto";
    } else if (stage.trigger === "trade") {
        condition = stage.held_item ? `Trade + ${format(stage.held_item)}` : "Intercambio";
    } else if (stage.trigger === "mega-evolution") {
        condition = stage.name.includes("-gmax") ? "Gigantamax" : "Mega Evolución";
    }

    return (
        <div className="flex flex-col items-center justify-center p-3 md:p-4 glass bg-white/5 rounded-2xl min-w-[120px] border border-white/5 shadow-xl group/arrow relative overflow-hidden">
            <div className={`text-accent text-2xl font-black mb-1 transition-transform duration-300 ${isVertical ? 'rotate-90 group-hover/arrow:translate-y-1' : 'group-hover/arrow:translate-x-1'}`}>
                →
            </div>

            {itemSprite && (
                <div className="mb-2 relative">
                    <div className="absolute inset-0 bg-white/10 blur-md rounded-full scale-50" />
                    <img
                        src={itemSprite}
                        alt={condition}
                        className="w-10 h-10 object-contain relative z-10 drop-shadow-lg group-hover/arrow:scale-110 transition-transform duration-300"
                    />
                </div>
            )}

            <span className="text-[10px] font-bold text-slate-400 uppercase text-center leading-tight tracking-wider">
                {condition}
            </span>
        </div>
    );
}

function RenderNode({ node, level = 0 }: { node: EvolutionStage; level?: number }) {
    return (
        <div className="flex flex-col items-center gap-8 lg:w-auto w-full">
            <div className="flex flex-col lg:flex-row items-center lg:items-center lg:justify-start gap-6 lg:gap-12 lg:w-auto w-full justify-center">
                <Link
                    href={`/pokemon/${node.name}`}
                    className="group flex flex-col items-center gap-4 transition-all duration-300 hover:scale-105 shrink-0"
                >
                    <div className="relative w-20 h-20 md:w-28 md:h-28">
                        <div className="absolute inset-0 bg-accent/10 blur-2xl rounded-full scale-75 group-hover:scale-100 transition-transform" />
                        <img
                            src={node.image || "/placeholder.png"}
                            alt={node.name}
                            className="w-full h-full relative z-10 drop-shadow-2xl object-contain aspect-square"
                        />
                    </div>
                    <div className="text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                            {node.trigger === "mega-evolution"
                                ? (node.name.includes("-gmax") ? "Limitada" : "Especial")
                                : `Etapa ${level + 1}`}
                        </span>
                        <span className="text-lg font-extrabold capitalize text-white group-hover:text-accent transition-colors">
                            {node.name.replace(/-/g, ' ')}
                        </span>
                    </div>
                </Link>

                {node.evolves_to && node.evolves_to.length > 0 && (
                    <div className="flex flex-col gap-10 py-4 lg:w-auto w-full">
                        {node.evolves_to.map((evolution) => (
                            <div key={evolution.name} className="flex flex-col lg:flex-row items-center gap-6 lg:gap-12 lg:w-auto w-full">
                                <div className="lg:hidden w-full flex justify-center">
                                    <EvolutionArrow stage={evolution} isVertical={true} />
                                </div>
                                <div className="hidden lg:block lg:w-auto">
                                    <EvolutionArrow stage={evolution} isVertical={false} />
                                </div>
                                <RenderNode node={evolution} level={level + 1} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default async function EvolutionChain({ stages }: { stages: EvolutionStage[] }) {
    if (!stages || stages.length === 0) return null;

    // stages[0] is the root node
    const rootWithImages = await fetchStageImages(stages[0]);

    return (
        <div className="mt-16 glass rounded-3xl p-8 md:p-12 border border-white/10 shadow-2xl">
            <h3 className="text-2xl font-black mb-12 text-center md:text-left tracking-tight">
                Línea <span className="text-gradient">Evolutiva</span>
            </h3>

            <div className="w-full flex justify-center">
                <RenderNode node={rootWithImages} />
            </div>
        </div>
    );
}
