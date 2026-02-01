import Link from 'next/link';
import { getTypes } from '@/lib/pokeapi';
import { getTypeColor } from '@/lib/colors';

export default async function TypeSelector() {
    const types = await getTypes();

    return (
        <section className="mb-16">
            <h2 className="text-3xl font-title mb-8 tracking-wide text-white">Explorar por <span className="text-accent">Tipos</span></h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {types.map((type: { name: string; url: string }) => (
                    <Link
                        key={type.name}
                        href={`/type/${type.name}`}
                        className="glass relative group overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:scale-105 border border-white/5"
                    >
                        <div
                            className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity"
                            style={{ backgroundColor: getTypeColor(type.name) }}
                        />
                        <div className="relative flex flex-col items-center gap-2 text-center">
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                                style={{ backgroundColor: getTypeColor(type.name) }}
                            >
                                <div className="w-3 h-3 bg-white/40 rounded-full animate-pulse" />
                            </div>
                            <span className="text-sm font-bold capitalize text-white tracking-wide">
                                {type.name}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
