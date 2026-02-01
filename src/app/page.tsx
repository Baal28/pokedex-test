import RegionSelector from "@/components/RegionSelector";
import TypeSelector from "@/components/TypeSelector";
import SearchBar from "@/components/SearchBar";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8 md:p-24 relative overflow-hidden font-body">
      {/* Decorative background blobs */}
      <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-accent opacity-20 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 -z-10 w-96 h-96 bg-white opacity-10 blur-[120px] rounded-full -translate-x-1/2 translate-y-1/2" />

      <div className="max-w-6xl mx-auto">
        <header className="mb-20 text-center md:text-left">
          <h1 className="text-7xl md:text-9xl mb-8 tracking-widest text-logo py-8 transform -rotate-1">
            POKÉDEX
          </h1>
          <p className="text-xl md:text-2xl text-slate-100 font-body font-medium max-w-2xl mx-auto md:mx-0 leading-relaxed">
            Explora el mundo Pokémon con la tecnología de vanguardia del <span className="text-accent font-title tracking-wider bg-white/5 px-2 py-1 rounded-lg">Profesor Oak</span>.
          </p>
        </header>

        <section className="mb-24">
          <SearchBar />
        </section>

        <section className="mb-20">
          <h2 className="text-3xl font-title mb-8 text-white text-center md:text-left tracking-wide">Explorar por Región</h2>
          <RegionSelector />
        </section>

        <section className="mb-24">
          <TypeSelector />
        </section>

        <section className="grid md:grid-cols-2 gap-8">
          <div className="glass rounded-3xl p-8 border-l-4 border-accent">
            <h3 className="text-2xl font-bold mb-4">Consulta Instantánea</h3>
            <p className="text-slate-400 leading-relaxed">
              Nuestra Pokedex utiliza la API oficial de PokeAPI para brindarte los datos más actualizados de la franquicia.
            </p>
          </div>
          <div className="glass rounded-3xl p-8 border-l-4 border-purple-500">
            <h3 className="text-2xl font-bold mb-4">Diseño Moderno</h3>
            <p className="text-slate-400 leading-relaxed">
              Inspirado en interfaces futuristas, con efectos de glassmorfismo y animaciones fluidas para una mejor navegación.
            </p>
          </div>
        </section>

        <footer className="mt-32 text-center text-slate-500 text-sm font-medium">
          <p>Hecho con Next.js y PokeAPI &bull; 2026</p>
        </footer>
      </div>
    </main>
  );
}
