import { useState } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FoodCard } from "@/components/FoodCard";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS, CATEGORY_LABELS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["all", ...Object.keys(CATEGORY_LABELS)];

export default function Feed() {
  const [activeCategory, setActiveCategory] = useState("all");
  const { toast } = useToast();

  const filtered = SAMPLE_LISTINGS.filter(
    (l) => activeCategory === "all" || l.category === activeCategory
  );

  const handleClaim = (id: string) => {
    toast({
      title: "🎉 Food Claimed!",
      description: "The donor has been notified. Check your profile for pickup details.",
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-lg px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Food<span className="text-primary">Share</span>
            </h1>
            <p className="text-xs text-muted-foreground">Fresh food near you</p>
          </div>
          <Button variant="outline" size="icon" className="rounded-full">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Category pills */}
      <div className="sticky top-[73px] z-30 bg-background/95 backdrop-blur-lg px-4 py-2">
        <div className="mx-auto flex max-w-lg gap-2 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                activeCategory === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {cat === "all" ? "🍽️ All" : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Feed grid */}
      <main className="mx-auto max-w-lg px-4 pt-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((listing) => (
            <FoodCard key={listing.id} listing={listing} onClaim={handleClaim} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="py-20 text-center text-muted-foreground">
            <p className="text-lg font-medium">No food in this category yet</p>
            <p className="text-sm mt-1">Be the first to share!</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
