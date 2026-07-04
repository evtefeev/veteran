"use client";

import React, { useState, useEffect, Suspense } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, MapPin, Tag, Award, Loader2, ArrowRight } from "lucide-react";
import { Benefit, Category, Region, VeteranCategory } from "@veteran/shared-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const fetcher = (url: string) => fetch(url).then((res) => res.json());

function BenefitsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Extract initial filters from search params
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("categoryId") || "");
  const [selectedRegion, setSelectedRegion] = useState(searchParams.get("regionId") || "");
  const [selectedVeteranCategory, setSelectedVeteranCategory] = useState(searchParams.get("veteranCategoryId") || "");

  // Update component states if query string changes externally
  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setSelectedCategory(searchParams.get("categoryId") || "");
    setSelectedRegion(searchParams.get("regionId") || "");
    setSelectedVeteranCategory(searchParams.get("veteranCategoryId") || "");
  }, [searchParams]);

  // Fetch metadata filters
  const { data: catData } = useSWR<{ success: boolean; data: Category[] }>(`${API_BASE_URL}/api/v1/categories`, fetcher);
  const { data: regData } = useSWR<{ success: boolean; data: Region[] }>(`${API_BASE_URL}/api/v1/regions`, fetcher);
  const { data: vetData } = useSWR<{ success: boolean; data: VeteranCategory[] }>(`${API_BASE_URL}/api/v1/veteran-categories`, fetcher);

  // Construct filtered query url
  const buildQueryUrl = () => {
    const params = new URLSearchParams();
    if (q) params.append("q", q);
    if (selectedCategory) params.append("categoryId", selectedCategory);
    if (selectedRegion) params.append("regionId", selectedRegion);
    if (selectedVeteranCategory) params.append("veteranCategoryId", selectedVeteranCategory);
    return `${API_BASE_URL}/api/v1/benefits?${params.toString()}`;
  };

  // Fetch benefits list dynamically
  const { data: benefitsData, error: benefitsError, isLoading: benefitsLoading } = useSWR<{ success: boolean; data: Benefit[] }>(
    buildQueryUrl(),
    fetcher
  );

  // Sync state selections back to URL query parameters
  const updateUrl = (filters: { q?: string; categoryId?: string; regionId?: string; veteranCategoryId?: string }) => {
    const params = new URLSearchParams();
    const query = filters.q !== undefined ? filters.q : q;
    const cat = filters.categoryId !== undefined ? filters.categoryId : selectedCategory;
    const reg = filters.regionId !== undefined ? filters.regionId : selectedRegion;
    const vet = filters.veteranCategoryId !== undefined ? filters.veteranCategoryId : selectedVeteranCategory;

    if (query) params.append("q", query);
    if (cat) params.append("categoryId", cat);
    if (reg) params.append("regionId", reg);
    if (vet) params.append("veteranCategoryId", vet);

    router.push(`/benefits?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ q });
  };

  const clearFilters = () => {
    setQ("");
    setSelectedCategory("");
    setSelectedRegion("");
    setSelectedVeteranCategory("");
    router.push("/benefits");
  };

  return (
    <div className="space-y-8">
      {/* Header title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Довідник пільг та соціальних гарантій</h1>
        <p className="text-sm text-zinc-400 mt-1">Знайдіть пільги відповідно до статусу, регіону проживання та потреб.</p>
      </div>

      {/* Grid container layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <aside className="space-y-6 lg:col-span-1">
          <div className="p-5 rounded-xl border border-card-border bg-card/25 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">Фільтри</h2>
              <button 
                onClick={clearFilters}
                className="text-xs text-primary-light hover:text-white transition-colors"
              >
                Скинути все
              </button>
            </div>

            {/* Region Select */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Регіон</label>
              <div className="relative">
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedRegion(val);
                    updateUrl({ regionId: val });
                  }}
                  className="w-full h-10 px-3 bg-zinc-900 border border-card-border rounded-lg text-sm text-zinc-300 focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Вся Україна (Національні)</option>
                  {regData?.data?.map((r) => (
                    <option key={r.id} value={r.id}>{r.nameUk}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category Select */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Категорія пільги</label>
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedCategory(val);
                    updateUrl({ categoryId: val });
                  }}
                  className="w-full h-10 px-3 bg-zinc-900 border border-card-border rounded-lg text-sm text-zinc-300 focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Всі сфери</option>
                  {catData?.data?.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameUk}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Veteran Category Checkboxes */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Пільгова категорія</label>
              <div className="relative">
                <select
                  value={selectedVeteranCategory}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedVeteranCategory(val);
                    updateUrl({ veteranCategoryId: val });
                  }}
                  className="w-full h-10 px-3 bg-zinc-900 border border-card-border rounded-lg text-sm text-zinc-300 focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Будь-який статус</option>
                  {vetData?.data?.map((v) => (
                    <option key={v.id} value={v.id}>{v.nameUk}</option>
                  ))}
                </select>
              </div>
            </div>

          </div>
        </aside>

        {/* Benefits Cards Section */}
        <section className="lg:col-span-3 space-y-6">
          {/* Keyword Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="relative flex-grow">
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Пошук за ключовим словом..."
                className="w-full h-11 pl-10 pr-4 bg-zinc-900 border border-card-border focus:border-primary rounded-lg focus:outline-none text-zinc-200 text-sm"
              />
              <Search className="absolute left-3 top-3 h-5 w-5 text-zinc-500" />
            </div>
            <button
              type="submit"
              className="px-5 h-11 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-semibold transition-colors focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
            >
              Шукати
            </button>
          </form>

          {/* Active status & filters badges */}
          <div className="flex flex-wrap gap-2 text-xs text-zinc-400">
            {selectedRegion && <span className="px-2.5 py-1 bg-zinc-900 border border-card-border rounded-full flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Регіональні пільги</span>}
            {selectedCategory && <span className="px-2.5 py-1 bg-zinc-900 border border-card-border rounded-full flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Фільтр категорії</span>}
            {selectedVeteranCategory && <span className="px-2.5 py-1 bg-zinc-900 border border-card-border rounded-full flex items-center gap-1"><Award className="h-3.5 w-3.5" /> Цільовий статус</span>}
          </div>

          {/* Loading state */}
          {benefitsLoading && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <p className="text-zinc-500 text-sm">Завантаження результатів пошуку...</p>
            </div>
          )}

          {/* Error state */}
          {benefitsError && (
            <div className="p-6 rounded-lg bg-red-950/20 border border-red-900/40 text-red-400 text-center text-sm">
              Помилка завантаження пільг. Перевірте зʼєднання з сервером API.
            </div>
          )}

          {/* Benefits Grid */}
          {!benefitsLoading && !benefitsError && (
            <div className="space-y-4">
              {benefitsData?.data && benefitsData.data.length > 0 ? (
                benefitsData.data.map((benefit) => (
                  <div
                    key={benefit.id}
                    className="p-6 rounded-xl border border-card-border bg-card/30 hover:bg-card/75 hover:border-zinc-700 transition-all duration-300 flex flex-col md:flex-row justify-between md:items-center gap-6"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary-light">
                          {benefit.category?.nameUk || "Пільга"}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                          {benefit.scope === "national" ? "Загальнодержавна" : "Регіональна"}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-zinc-100">{benefit.titleUk}</h3>
                      <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                        {benefit.descriptionUk}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <Link
                        href={`/benefits/${benefit.id}`}
                        className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-zinc-900 border border-card-border hover:bg-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white rounded-lg text-xs font-bold transition-all"
                      >
                        Детальніше <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center border border-dashed border-card-border rounded-xl text-zinc-500">
                  <p className="text-lg font-medium">Нічого не знайдено</p>
                  <p className="text-sm mt-1">Спробуйте змінити фільтри або ввести інший пошуковий запит.</p>
                </div>
              )}
            </div>
          )}

        </section>
      </div>
    </div>
  );
}

export default function BenefitsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-zinc-500 text-sm">Завантаження...</p>
      </div>
    }>
      <BenefitsContent />
    </Suspense>
  );
}
