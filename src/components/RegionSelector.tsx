import Link from "next/link";

const regions = [
    { name: "kanto", label: "Kanto", color: "from-red-500 to-orange-500" },
    { name: "johto", label: "Johto", color: "from-yellow-400 to-orange-400" },
    { name: "hoenn", label: "Hoenn", color: "from-green-500 to-emerald-600" },
    { name: "sinnoh", label: "Sinnoh", color: "from-blue-500 to-indigo-600" },
    { name: "unova", label: "Unova", color: "from-gray-400 to-slate-500" },
    { name: "kalos", label: "Kalos", color: "from-pink-500 to-rose-600" },
    { name: "alola", label: "Alola", color: "from-orange-400 to-yellow-500" },
    { name: "galar", label: "Galar", color: "from-cyan-500 to-blue-600" },
];

export default function RegionSelector({ activeRegion }: { activeRegion?: string }) {
    return (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide py-2 px-1">
            {regions.map((region) => (
                <Link
                    key={region.name}
                    href={`/region/${region.name}`}
                    className={`flex-shrink-0 px-6 py-2 rounded-xl glass border-0 font-title tracking-wide capitalize transition-all duration-300 ${activeRegion === region.name
                        ? "ring-2 ring-accent bg-accent/20"
                        : "opacity-70 hover:opacity-100 hover:scale-105"
                        }`}
                >
                    <span className={`bg-gradient-to-r ${region.color} bg-clip-text text-transparent`}>
                        {region.label}
                    </span>
                </Link>
            ))}
        </div>
    );
}
