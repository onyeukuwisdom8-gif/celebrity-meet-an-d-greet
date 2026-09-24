import React, { useState, useMemo } from "react";
import { COUNTRIES } from "../../../shared/catalogData";
import { Search, Check, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface CountrySelectorProps {
  selectedCountryCode: string;
  onSelectCountry: (code: string, name: string, currency: string) => void;
  triggerClassName?: string;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  selectedCountryCode,
  onSelectCountry,
  triggerClassName,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const currentCountry = useMemo(() => {
    return COUNTRIES.find((c) => c.code.toLowerCase() === selectedCountryCode.toLowerCase()) || COUNTRIES[0];
  }, [selectedCountryCode]);

  const filtered = useMemo(() => {
    if (!query.trim()) return COUNTRIES;
    const q = query.toLowerCase();
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.currency.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            triggerClassName ||
            "flex items-center justify-between w-full px-4 py-3 rounded-lg bg-[#12141c] border border-amber-500/30 hover:border-amber-500/70 text-left transition-all text-sm font-medium"
          }
        >
          <div className="flex items-center space-x-3">
            <span className="text-xl">{currentCountry.flag}</span>
            <div>
              <span className="font-semibold text-white">{currentCountry.name}</span>
              <span className="text-xs text-amber-400/80 ml-2">({currentCountry.currency})</span>
            </div>
          </div>
          <span className="text-xs text-neutral-400 uppercase tracking-wider font-mono">Change Country</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-[#0f1118] border border-amber-500/30 text-white p-6 max-h-[85vh] flex flex-col">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-lg font-cinzel text-amber-400 flex items-center space-x-2">
            <Globe className="w-5 h-5" />
            <span>Select Your Country / Territory</span>
          </DialogTitle>
          <p className="text-xs text-neutral-400">
            Over 150 countries supported. The selected country determines your local currency and exchange rates.
          </p>
        </DialogHeader>

        <div className="relative my-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search country, currency, or ISO code..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#171923] border border-neutral-700 focus:border-amber-500 rounded-md py-2 pl-9 pr-4 text-sm text-white focus:outline-none"
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1 divide-y divide-neutral-800/60 max-h-[50vh]">
          {filtered.map((country) => {
            const isSelected = country.code.toLowerCase() === selectedCountryCode.toLowerCase();
            return (
              <button
                key={country.code}
                type="button"
                onClick={() => {
                  onSelectCountry(country.code, country.name, country.currency);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-left transition-colors ${
                  isSelected ? "bg-amber-500/20 text-amber-300 font-semibold" : "hover:bg-neutral-800/70 text-neutral-200"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{country.flag}</span>
                  <span className="text-sm">{country.name}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
                  <span className="bg-[#1b1e2a] px-2 py-0.5 rounded border border-neutral-700/60 text-amber-300/80">
                    {country.currency}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-amber-400 ml-1" />}
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-sm text-neutral-500">
              No matching country found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
