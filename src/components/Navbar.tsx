import React from "react";
import { Search, X } from "lucide-react";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export default function Navbar({ searchQuery, onSearchChange }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF9]/90 dark:bg-stone-950/90 backdrop-blur-md pt-5 pb-4 px-6 flex justify-center border-b border-stone-200/50 dark:border-stone-800/50">
      <div className="w-full max-w-2xl">
        {/* Search Bar - Google Style but more compact */}
        <div className="w-full flex items-center px-4 py-2.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-full shadow-sm hover:shadow focus-within:shadow focus-within:border-stone-300 dark:focus-within:border-stone-600 transition-all duration-300 group">
          <Search className="w-4 h-4 text-stone-400 dark:text-stone-500 mr-2.5 group-focus-within:text-stone-600 dark:group-focus-within:text-stone-300 transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Telusuri nama kreator, dompet, atau tautan..."
            className="flex-1 bg-transparent text-stone-800 dark:text-stone-200 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-hidden font-medium text-sm w-full"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 dark:text-stone-500 hover:text-stone-600 dark:hover:text-stone-300 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
