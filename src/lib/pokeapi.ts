import { PokemonDetail, PokemonListResponse, RegionListResponse, PokedexResponse, PokemonSpecies, EvolutionChainResponse, EvolutionNode } from "@/types/pokemon";

const BASE_URL = "https://pokeapi.co/api/v2";

export async function getRegions() {
    const res = await fetch(`${BASE_URL}/region`);
    if (!res.ok) throw new Error("Failed to fetch regions");
    const data: RegionListResponse = await res.json();
    return data.results;
}

export async function getPokemonByRegion(regionName: string) {
    const regionRes = await fetch(`${BASE_URL}/region/${regionName}`);
    if (!regionRes.ok) throw new Error(`Failed to fetch region ${regionName}`);
    const regionData = await regionRes.json();

    const pokedexUrl = regionData.pokedexes[0].url;
    const pokedexRes = await fetch(pokedexUrl);
    const pokedexData: PokedexResponse = await pokedexRes.json();

    // Sort entries: treat 0 as a special case that goes after 1 (e.g., Unova Victini)
    // Most regions start at 1, but Unova starts at 0 with Victini.
    const sortedEntries = [...pokedexData.pokemon_entries].sort((a, b) => {
        const aNum = a.entry_number === 0 ? 999 : a.entry_number;
        const bNum = b.entry_number === 0 ? 999 : b.entry_number;
        return aNum - bNum;
    });

    return sortedEntries.map(entry => {
        // Extract ID from URL: https://pokeapi.co/api/v2/pokemon-species/555/
        const id = entry.pokemon_species.url.split('/').filter(Boolean).pop();
        return {
            name: entry.pokemon_species.name,
            id: id || entry.pokemon_species.name,
            regionId: entry.entry_number,
            url: `https://pokeapi.co/api/v2/pokemon/${id || entry.pokemon_species.name}`
        };
    });
}

export async function getPokemonDetail(nameOrId: string | number): Promise<PokemonDetail> {
    try {
        const res = await fetch(`${BASE_URL}/pokemon/${nameOrId}`);
        if (res.ok) return res.json();

        // If not found, it might be a species name that doesn't match default form
        if (res.status === 404) {
            const speciesRes = await fetch(`${BASE_URL}/pokemon-species/${nameOrId}`);
            if (speciesRes.ok) {
                const speciesData = await speciesRes.json();
                const defaultVariety = speciesData.varieties.find((v: any) => v.is_default);
                if (defaultVariety) {
                    const detailRes = await fetch(defaultVariety.pokemon.url);
                    if (detailRes.ok) return detailRes.json();
                }
            }
        }

        throw new Error(`Failed to fetch details for ${nameOrId}`);
    } catch (error) {
        throw error;
    }
}

export async function getPokemonDetailsBatched(identifiers: (string | number)[], batchSize = 20) {
    const results: PokemonDetail[] = [];
    for (let i = 0; i < identifiers.length; i += batchSize) {
        const batch = identifiers.slice(i, i + batchSize);
        const details = await Promise.all(
            batch.map(id => getPokemonDetail(id).catch(() => null))
        );
        results.push(...details.filter((d): d is PokemonDetail => d !== null));
    }
    return results;
}

export async function getPokemonSpecies(url: string): Promise<PokemonSpecies> {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch species");
    return res.json();
}

export async function getItemSprite(name: string): Promise<string | null> {
    try {
        const res = await fetch(`${BASE_URL}/item/${name}`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.sprites.default;
    } catch {
        return null;
    }
}

export async function getEvolutionChain(url: string) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch evolution chain");
    const data: EvolutionChainResponse = await res.json();

    const parseNode = async (node: EvolutionNode): Promise<any> => {
        const details = node.evolution_details[0];

        let itemImage = null;
        if (details?.item?.name) {
            itemImage = await getItemSprite(details.item.name);
        }

        let heldItemImage = null;
        if (details?.held_item?.name) {
            heldItemImage = await getItemSprite(details.held_item.name);
        }

        return {
            name: node.species.name,
            species_url: node.species.url,
            min_level: details?.min_level || null,
            trigger: details?.trigger?.name,
            item: details?.item?.name,
            itemImage,
            held_item: details?.held_item?.name,
            heldItemImage,
            known_move: details?.known_move?.name,
            location: details?.location?.name,
            happiness: details?.min_happiness,
            time_of_day: details?.time_of_day,
            evolves_to: await Promise.all(node.evolves_to.map(parseNode))
        };
    };

    return [await parseNode(data.chain)];
}

export async function getTypes() {
    const res = await fetch(`${BASE_URL}/type`);
    if (!res.ok) throw new Error("Failed to fetch types");
    const data = await res.json();
    // Filter out special internal types
    return data.results.filter((type: any) => type.name !== "unknown" && type.name !== "shadow");
}

export async function getPokemonByType(typeName: string) {
    const res = await fetch(`${BASE_URL}/type/${typeName}`);
    if (!res.ok) throw new Error(`Failed to fetch type ${typeName}`);
    const data = await res.json();

    return data.pokemon.map((p: any) => {
        const id = p.pokemon.url.split('/').filter(Boolean).pop();
        return {
            name: p.pokemon.name,
            id: id || p.pokemon.name,
            url: p.pokemon.url
        };
    });
}
