import Explorer from "@/components/Explorer";
import { getPlaces } from "@/lib/places";

export default function Home() {
  const places = getPlaces();

  return (
    <main>
      <header className="mx-auto max-w-7xl px-4 pb-2 pt-10">
        <h1 className="text-4xl font-bold tracking-tight">
          Miratú<span className="text-orange-700">.</span>
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-stone-600">
          Sal a vivir Santiago: arte, música, patrimonio, oficios, sabores y
          naturaleza — en la ciudad y sus alrededores.
        </p>
      </header>
      <Explorer places={places} />
    </main>
  );
}
