import Link from "next/link";
import { Search, Bus, Home, MapPin, ShieldAlert, Award, FileText } from "lucide-react";
import React from "react";

const API_URL = process.env.API_URL || "http://localhost:4000";

async function getCategories() {
  try {
    const res = await fetch(`${API_URL}/api/v1/categories`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error("Failed to fetch");
    const json = await res.json();
    return json.success ? json.data : [];
  } catch (err) {
    console.warn("API categories fetch failed, utilizing fallbacks.");
    return [
      { id: "transport", nameUk: "Транспортні пільги", iconName: "bus" },
      { id: "utilities", nameUk: "Комунальні пільги", iconName: "home" },
      { id: "land", nameUk: "Земельні питання", iconName: "map-pin" }
    ];
  }
}

async function getVeteranCategories() {
  try {
    const res = await fetch(`${API_URL}/api/v1/veteran-categories`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error("Failed to fetch");
    const json = await res.json();
    return json.success ? json.data : [];
  } catch (err) {
    console.warn("API veteran categories fetch failed, utilizing fallbacks.");
    return [
      { id: "ubd", nameUk: "Учасник бойових дій (УБД)", descriptionUk: "Пільги для учасників бойових дій" },
      { id: "disability", nameUk: "Особа з інвалідністю внаслідок війни", descriptionUk: "Соціальні гарантії по інвалідності" }
    ];
  }
}

export default async function HomePage() {
  const categories = await getCategories();
  const veteranCategories = await getVeteranCategories();

  const getIcon = (name?: string) => {
    switch (name) {
      case "bus": return <Bus className="h-6 w-6 text-primary-light" />;
      case "home": return <Home className="h-6 w-6 text-primary-light" />;
      case "map-pin": return <MapPin className="h-6 w-6 text-primary-light" />;
      default: return <FileText className="h-6 w-6 text-primary-light" />;
    }
  };

  return (
    <div className="space-y-16 py-8">
      {/* Hero section */}
      <section className="relative max-w-4xl mx-auto text-center space-y-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10" />
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Юридичний довідник пільг для{" "}
          <span className="bg-gradient-to-r from-accent to-amber-300 bg-clip-text text-transparent">
            Українських Ветеранів
          </span>
        </h1>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
          Простий пошук соціальних гарантій, необхідних документів та покрокових процедур оформлення на основі ветеранського довідника.
        </p>

        {/* Hero Search */}
        <form action="/benefits" method="GET" className="max-w-xl mx-auto relative pt-4">
          <div className="relative">
            <input
              type="text"
              name="q"
              placeholder="Пошук пільги (наприклад, проїзд, комунальні, земля)..."
              className="w-full h-14 pl-12 pr-4 bg-zinc-900 border border-card-border focus:border-primary rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-zinc-200"
            />
            <Search className="absolute left-4 top-4 h-6 w-6 text-zinc-500" />
          </div>
        </form>
      </section>

      {/* Grid of Main Benefit Categories */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight border-l-4 border-primary pl-3">
          Категорії пільг
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat: any) => (
            <Link
              key={cat.id}
              href={`/benefits?categoryId=${cat.id}`}
              className="group p-6 rounded-xl border border-card-border bg-card/40 hover:bg-card hover:border-zinc-700 transition-all duration-300 flex flex-col justify-between space-y-4 shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <div className="p-3 bg-zinc-900 group-hover:bg-primary/10 rounded-lg transition-colors">
                  {getIcon(cat.iconName)}
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 group-hover:text-accent group-hover:bg-accent/5 transition-colors">
                  Дивитись
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold group-hover:text-primary-light transition-colors">
                  {cat.nameUk}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Перелік державних та регіональних пільг у цій сфері.
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Veteran Eligibility Categories Cards */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight border-l-4 border-primary pl-3">
          Хто має право на допомогу?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {veteranCategories.map((vc: any) => (
            <div
              key={vc.id}
              className="p-6 rounded-xl border border-card-border bg-gradient-to-br from-card/30 to-zinc-900/10 flex items-start space-x-4"
            >
              <div className="p-2 bg-primary/10 rounded-lg text-primary-light mt-1">
                {vc.nameUk.includes("інвалідністю") ? (
                  <ShieldAlert className="h-6 w-6" />
                ) : (
                  <Award className="h-6 w-6" />
                )}
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-lg text-zinc-100">{vc.nameUk}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {vc.descriptionUk || "Перевірте перелік пільг та гарантій, передбачених законодавством для цієї категорії осіб."}
                </p>
                <Link
                  href={`/benefits?veteranCategoryId=${vc.id}`}
                  className="inline-block text-xs font-bold text-primary-light hover:text-white transition-colors"
                >
                  Переглянути пільги категорії &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
