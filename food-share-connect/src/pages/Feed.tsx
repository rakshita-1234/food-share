import { useState, useEffect } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FoodCard } from "@/components/FoodCard";
import { FoodDetailsDialog } from "@/components/FoodDetailsDialog";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS, CATEGORY_LABELS, type FoodListing } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const CATEGORIES = ["all", ...Object.keys(CATEGORY_LABELS)];

export default function Feed() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [claimedIds, setClaimedIds] = useState<Set<string>>(new Set());
  const [selectedListing, setSelectedListing] = useState<FoodListing | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch food listings from Supabase
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        // Fetch food listings with category info by joining with categories table
        const { data, error } = await supabase
          .from('food_listings')
          .select(`
            *,
            category:categories(name)
          `)
          .eq('status', 'open')
          .order('created_at', { ascending: false });

        if (error) {
          console.error("Error fetching listings:", error);
          // Fall back to sample data
          setListings(SAMPLE_LISTINGS);
        } else if (data && data.length > 0) {
          // Map Supabase data to FoodListing format
          const mappedListings: FoodListing[] = data.map((item: any) => ({
            id: item.id,
            donor_name: item.donor_name,
            donor_avatar: item.donor_avatar || '',
            title: item.title,
            description: item.description,
            category: item.category?.name || 'other', // Get category name from join
            image_url: item.image_url || '',
            expiry_timestamp: item.expiry_timestamp,
            distance_km: item.distance_km || 0,
            allergens: item.allergens || [],
            status: item.status,
            karma_earned: item.karma_earned || 0,
            created_at: item.created_at,
          }));
          setListings(mappedListings);
        } else {
          // No data from Supabase, use sample data
          setListings(SAMPLE_LISTINGS);
        }
      } catch (error) {
        console.error("Error:", error);
        setListings(SAMPLE_LISTINGS);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  // Load claimed IDs from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("claimedFoodIds");
    if (stored) {
      try {
        setClaimedIds(new Set(JSON.parse(stored)));
      } catch (e) {
        console.error("Failed to parse claimed IDs", e);
      }
    }
  }, []);

  const filtered = listings.filter((l) => {
    if (activeCategory === "all") return true;
    return l.category === activeCategory;
  });

  const handleClaim = (id: string) => {
    const newClaimedIds = new Set([...claimedIds, id]);
    setClaimedIds(newClaimedIds);
    localStorage.setItem("claimedFoodIds", JSON.stringify(Array.from(newClaimedIds)));
    toast({
      title: "🎉 Food Claimed!",
      description: "The donor has been notified. Check your profile for pickup details.",
    });
  };

  const handleCancelClaim = (id: string) => {
    const newClaimedIds = new Set(claimedIds);
    newClaimedIds.delete(id);
    setClaimedIds(newClaimedIds);
    localStorage.setItem("claimedFoodIds", JSON.stringify(Array.from(newClaimedIds)));
    toast({
      title: "Claim Cancelled",
      description: "Your claim has been cancelled.",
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
        {loading ? (
          <div className="py-20 text-center text-muted-foreground">
            <p className="text-lg font-medium">Loading food listings...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((listing) => (
              <FoodCard
                key={listing.id}
                listing={{ ...listing, status: claimedIds.has(listing.id) ? "claimed" : listing.status }}
                onClaim={handleClaim}
                onCancel={handleCancelClaim}
                isClaimed={claimedIds.has(listing.id)}
                onClick={(listing) => {
                  setSelectedListing(listing);
                  setDialogOpen(true);
                }}
              />
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="py-20 text-center text-muted-foreground">
            <p className="text-lg font-medium">No food in this category yet</p>
            <p className="text-sm mt-1">Be the first to share!</p>
          </div>
        )}
      </main>

      <FoodDetailsDialog
        listing={selectedListing}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onClaim={(id) => {
          handleClaim(id);
          setDialogOpen(false);
        }}
        isClaimed={selectedListing ? claimedIds.has(selectedListing.id) : false}
      />

      <BottomNav />
    </div>
  );
}
