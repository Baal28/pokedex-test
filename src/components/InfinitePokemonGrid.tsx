"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { PokemonDetail } from "@/types/pokemon";
import { getPokemonDetailsBatched } from "@/lib/pokeapi";
import PokemonCard from "@/components/PokemonCard";

interface PokemonInfo {
    name: string;
    id: string | number;
    regionId: number;
}

interface InfinitePokemonGridProps {
    allPokemon: PokemonInfo[];
    regionName?: string;
}

export default function InfinitePokemonGrid({ allPokemon, regionName }: InfinitePokemonGridProps) {
    const [loadedPokemon, setLoadedPokemon] = useState<(PokemonDetail & { regionId: number })[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const loadingRef = useRef(false);
    const [hasMore, setHasMore] = useState(true);
    const [restoring, setRestoring] = useState(false);
    const loaderRef = useRef<HTMLDivElement>(null);

    const BATCH_SIZE = 20;

    const loadMore = useCallback(async () => {
        if (loadingRef.current || !hasMore) return;

        loadingRef.current = true;
        try {
            const nextBatch = allPokemon.slice(currentIndex, currentIndex + BATCH_SIZE);

            if (nextBatch.length === 0) {
                setHasMore(false);
                return;
            }

            const ids = nextBatch.map(p => p.id);
            const details = await getPokemonDetailsBatched(ids, 10);

            // Merge details with regional IDs
            const enrichedDetails = details.map(detail => {
                const info = nextBatch.find(p => String(p.id) === String(detail.id));
                return {
                    ...detail,
                    regionId: info?.regionId || detail.id
                };
            });

            setLoadedPokemon(prev => {
                const existingIds = new Set(prev.map(p => p.id));
                const uniqueNew = enrichedDetails.filter(p => !existingIds.has(p.id));
                return [...prev, ...uniqueNew];
            });

            setCurrentIndex(prev => prev + BATCH_SIZE);

            if (currentIndex + BATCH_SIZE >= allPokemon.length) {
                setHasMore(false);
            }
        } catch (error) {
            console.error("Error loading more pokemon:", error);
        } finally {
            loadingRef.current = false;
        }
    }, [currentIndex, hasMore, allPokemon]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !loadingRef.current && hasMore) {
                    loadMore();
                }
            },
            { threshold: 0.1, rootMargin: "200px" }
        );

        if (loaderRef.current) {
            observer.observe(loaderRef.current);
        }

        return () => observer.disconnect();
    }, [loadMore, hasMore, restoring]); // Added restoring to dependencies

    const isRestoringRef = useRef(false);

    // Initial load or restoration
    useEffect(() => {
        const restoreState = async () => {
            if (!regionName) {
                loadMore();
                return;
            }

            const savedState = sessionStorage.getItem(`pokedex_state_${regionName}`);
            if (savedState) {
                try {
                    const { index, hasMore, scrollPos } = JSON.parse(savedState);

                    if (index > 0) {
                        isRestoringRef.current = true;
                        setRestoring(true);

                        // Re-fetch previous batch
                        const restoreBatch = allPokemon.slice(0, index);
                        const ids = restoreBatch.map(p => p.id);
                        const details = await getPokemonDetailsBatched(ids, 20);

                        const enrichedDetails = details.map(detail => {
                            const info = restoreBatch.find(p => String(p.id) === String(detail.id));
                            return {
                                ...detail,
                                regionId: info?.regionId || detail.id
                            };
                        });

                        setLoadedPokemon(enrichedDetails);
                        setCurrentIndex(index);
                        setHasMore(hasMore);

                        // Multiple attempts to scroll as content renders
                        let attempts = 0;
                        const scrollInterval = setInterval(() => {
                            window.scrollTo(0, scrollPos);
                            attempts++;
                            if (attempts > 5 || window.scrollY >= scrollPos - 10) {
                                clearInterval(scrollInterval);
                                setTimeout(() => {
                                    isRestoringRef.current = false;
                                    setRestoring(false);
                                }, 100);
                            }
                        }, 100);
                    } else {
                        loadMore();
                    }
                } catch (e) {
                    console.error("Error restoring state:", e);
                    loadMore();
                }
            } else {
                loadMore();
            }
        };

        restoreState();

        // Cleanup on unmount
        return () => {
            isRestoringRef.current = false;
        };
    }, [regionName, allPokemon]);

    // Save state to sessionStorage
    useEffect(() => {
        if (!regionName || currentIndex === 0) return;

        let timeoutId: NodeJS.Timeout;
        const handleSaveState = () => {
            if (isRestoringRef.current) return;

            // Avoid overwriting a good position with 0 during transitions
            // unless we are actually at the very top and NOT moving
            const currentPos = window.scrollY;
            if (currentPos === 0 && currentIndex > BATCH_SIZE) return;

            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const state = {
                    index: currentIndex,
                    hasMore: hasMore,
                    scrollPos: currentPos
                };
                sessionStorage.setItem(`pokedex_state_${regionName}`, JSON.stringify(state));
            }, 150); // Debounce
        };

        window.addEventListener("scroll", handleSaveState);
        return () => {
            window.removeEventListener("scroll", handleSaveState);
            clearTimeout(timeoutId);
        };
    }, [currentIndex, hasMore, regionName]);

    return (
        <div className="space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {loadedPokemon.map((pokemon) => (
                    <PokemonCard
                        key={pokemon.name}
                        name={pokemon.name}
                        data={pokemon}
                        regionId={pokemon.regionId}
                        fromRegion={regionName}
                    />
                ))}
            </div>

            {hasMore && (
                <div
                    ref={loaderRef}
                    className="flex justify-center p-12"
                >
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                        <p className="text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">
                            Cargando más Pokémon...
                        </p>
                    </div>
                </div>
            )}

            {!hasMore && loadedPokemon.length > 0 && (
                <div className="text-center py-12 text-slate-500 font-medium">
                    <p>¡Has llegado al final de la región!</p>
                </div>
            )}
        </div>
    );
}
