import React, { useState } from "react";
import { useLocation } from "wouter";
import { VisitorHeader, VisitorFooter } from "../components/Navigation";
import { useApplication } from "../contexts/ApplicationContext";
import { trpc } from "../lib/trpc";
import { Search, ArrowRight, ArrowLeft, Loader2, Database, Globe2 } from "lucide-react";

export default function MeetAndGreetCelebrities() {
  const [, setLocation] = useLocation();
  const { countryCode, countryName, selectedCelebrityId, setCelebrity } = useApplication();

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const category = selectedCategory === "ALL" ? undefined : selectedCategory;
  const normalizedSearch = searchQuery.trim();

  const categoriesQuery = trpc.catalog.getCategories.useQuery();

  // Country suggestions: this query intentionally has no limit so the database
  // can return a 15+ slate of active talent available in the selected country.
  const countryCelebritiesQuery = trpc.catalog.getCelebrities.useQuery({
    countryCode,
    category,
  });

  // Search stays tailored to the selected event country while including the
  // worldwide top-popularity slate available for that country.
  const allSearchQuery = trpc.catalog.getCelebrities.useQuery(
    {
      countryCode,
      search: normalizedSearch,
      category,
      limit: 1000,
    },
    { enabled: normalizedSearch.length > 0 }
  );

  const isSearching = normalizedSearch.length > 0;
  const activeQuery = isSearching ? allSearchQuery : countryCelebritiesQuery;
  const celebrities = activeQuery.data || [];
  const categories = ["ALL", ...(categoriesQuery.data || [])];

  const handleSelectCelebrity = (celebrity: { id: string; name: string; category: string }) => {
    // Persist the selected database record in the applicant context before
    // moving to details. The final application mutation revalidates this ID.
    setCelebrity(celebrity.id, celebrity.name, celebrity.category);
    setLocation("/meet-and-greet/plan");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080b] text-[#f1f3f7]">
      <VisitorHeader />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <button
          onClick={() => setLocation("/meet-and-greet/country")}
          className="inline-flex items-center space-x-2 text-xs text-neutral-400 hover:text-amber-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Change event country ({countryName})</span>
        </button>

        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400 block mb-1">
              Meet & Greet Flow — Step 2
            </span>
            <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
              Talent Directory & Search
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
              {isSearching
                ? `Searching ${countryName} talent plus the world's top 1,000 popular figures for “${normalizedSearch}”.`
                : `Showing the most popular local figures from ${countryName}, plus global talent available worldwide.`}
            </p>
          </div>

          <div className="text-xs font-mono text-neutral-400 bg-[#12141c] px-4 py-2 rounded-xl border border-neutral-800 flex items-center gap-2">
            {isSearching ? <Database className="w-3.5 h-3.5 text-amber-400" /> : <Globe2 className="w-3.5 h-3.5 text-amber-400" />}
            <span>
              <strong className="text-amber-400">{activeQuery.isLoading ? "…" : celebrities.length}</strong>{" "}
                {isSearching ? "Country + Global Search Results" : "Top Profiles Available"}
            </span>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="search"
              placeholder="Search every celebrity, category, badge, or biography..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full bg-[#12141d] border border-neutral-800 focus:border-amber-400/80 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map((categoryName) => (
              <button
                key={categoryName}
                type="button"
                onClick={() => setSelectedCategory(categoryName)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === categoryName
                    ? "bg-amber-400 text-black font-bold shadow-sm shadow-amber-400/30"
                    : "bg-[#141620] hover:bg-neutral-800 text-neutral-300 border border-neutral-800"
                }`}
              >
                {categoryName}
              </button>
            ))}
          </div>
        </div>

        {activeQuery.isLoading ? (
          <div className="min-h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
          </div>
        ) : activeQuery.isError ? (
          <div className="card-luxury rounded-2xl border border-red-500/30 p-8 text-center text-sm text-red-200">
            We could not load the celebrity catalog. Please refresh and try again.
          </div>
        ) : celebrities.length === 0 ? (
          <div className="card-luxury rounded-2xl border border-neutral-800 p-10 text-center">
            <Database className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <h2 className="font-cinzel text-xl font-bold text-white">No matching celebrities</h2>
            <p className="text-xs text-neutral-400 mt-2">Try a different search term or clear the category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {celebrities.map((celebrity) => {
              const isSelected = selectedCelebrityId === celebrity.id;

              return (
                <div
                  key={celebrity.id}
                  className={`card-luxury rounded-2xl p-6 flex flex-col justify-between transition-all ${
                    isSelected ? "border-amber-400/80 shadow-[0_4px_25px_rgba(212,175,55,0.25)]" : "border-neutral-800"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {celebrity.category}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">{celebrity.badge}</span>
                    </div>

                    <h3 className="font-cinzel text-xl font-bold text-white mb-2">{celebrity.name}</h3>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-6">{celebrity.bio}</p>
                  </div>

                  <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono text-neutral-400">
                      {celebrity.primaryCountryCode === countryCode ? "Country Featured" : "Available Worldwide"}
                    </span>
                    <button
                      onClick={() => handleSelectCelebrity(celebrity)}
                      className="btn-gold py-2.5 px-4 rounded-lg text-xs font-bold flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>SELECT & PROCEED</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <VisitorFooter />
    </div>
  );
}
