import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FoodCard } from "@/components/FoodCard";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS } from "@/lib/sample-data";
import { useState } from "react";

export default function Explore() {
  const [query, setQuery] = useState("");

  const results = SAMPLE_LISTINGS.filter(
    (l) =>
      l.status === "open" &&
      (l.title.toLowerCase().includes(query.toLowerCase()) ||
        l.description.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-lg px-4 py-3">
        <div className="mx-auto max-w-lg">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search food near you…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 rounded-full"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-4">
        <p className="mb-3 text-xs text-muted-foreground">{results.length} items available</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {results.map((l) => (
            <FoodCard key={l.id} listing={l} />
          ))}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
