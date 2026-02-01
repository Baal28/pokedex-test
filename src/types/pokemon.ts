export interface PokemonShort {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonShort[];
}

export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    other: {
      "official-artwork": {
        front_default: string;
      };
    };
  };
  types: {
    slot: number;
    type: {
      name: string;
      url: string;
    };
  }[];
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  abilities: {
    ability: {
      name: string;
    };
  }[];
  species: {
    name: string;
    url: string;
  };
}

export interface PokemonSpecies {
  id: number;
  name: string;
  generation: {
    name: string;
    url: string;
  };
  evolution_chain: {
    url: string;
  };
  pokedex_numbers: {
    entry_number: number;
    pokedex: {
      name: string;
      url: string;
    };
  }[];
  varieties: {
    is_default: boolean;
    pokemon: {
      name: string;
      url: string;
    };
  }[];
}

export interface EvolutionChainResponse {
  chain: EvolutionNode;
}

export interface EvolutionNode {
  is_baby: boolean;
  species: {
    name: string;
    url: string;
  };
  evolution_details: {
    min_level: number | null;
    trigger: {
      name: string;
    };
    item: { name: string } | null;
    held_item: { name: string } | null;
    known_move: { name: string } | null;
    known_move_type: { name: string } | null;
    location: { name: string } | null;
    min_happiness: number | null;
    min_beauty: number | null;
    min_affection: number | null;
    needs_overworld_rain: boolean;
    time_of_day: string;
    relative_physical_stats: number | null;
  }[];
  evolves_to: EvolutionNode[];
}

export interface EvolutionStage {
  name: string;
  species_url?: string;
  min_level: number | null;
  trigger?: string;
  item?: string | null;
  itemImage?: string | null;
  held_item?: string | null;
  heldItemImage?: string | null;
  known_move?: string | null;
  location?: string | null;
  happiness?: number | null;
  time_of_day?: string;
  image?: string;
  evolves_to?: EvolutionStage[];
}

export interface Region {
  id: number;
  name: string;
  main_generation: {
    name: string;
  };
  pokedexes: {
    name: string;
    url: string;
  }[];
}

export interface RegionListResponse {
  results: {
    name: string;
    url: string;
  }[];
}

export interface PokedexResponse {
  pokemon_entries: {
    entry_number: number;
    pokemon_species: {
      name: string;
      url: string;
    };
  }[];
}
