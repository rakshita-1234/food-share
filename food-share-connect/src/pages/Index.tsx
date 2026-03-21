import { useState, useEffect } from "react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FoodCard } from "@/components/FoodCard";
import { FoodDetailsDialog } from "@/components/FoodDetailsDialog";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS, type FoodListing } from "@/lib/sample-data";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function Index() {
  const [query, setQuery] = useState("");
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

  // Filter by search query
  const results = listings.filter(
    (l) =>
      l.status === "open" &&
      (l.title.toLowerCase().includes(query.toLowerCase()) ||
        l.description.toLowerCase().includes(query.toLowerCase()))
  );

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
        <div className="mx-auto max-w-lg">
          <div className="mb-3">
            <h1 className="text-2xl font-bold text-foreground">
              Food<span className="text-primary">Share</span>
            </h1>
            <p className="text-sm text-muted-foreground">Share food, reduce waste</p>
          </div>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search food near you..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 rounded-full"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-lg px-4 pt-4">
        {loading ? (
          <div className="py-20 text-center text-muted-foreground">
            <Loader2 className="mx-auto h-8 w-8 animate-spin" />
            <p className="mt-2 text-lg font-medium">Loading food listings...</p>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">{results.length} items available</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {results.map((l) => (
                <FoodCard
                  key={l.id}
                  listing={{ ...l, status: claimedIds.has(l.id) ? "claimed" : l.status }}
                  onClaim={handleClaim}
                  onCancel={handleCancelClaim}
                  isClaimed={claimedIds.has(l.id)}
                  onClick={(listing) => {
                    setSelectedListing(listing);
                    setDialogOpen(true);
                  }}
                />
              ))}
            </div>

            {results.length === 0 && (
              <div className="py-20 text-center text-muted-foreground">
                <p className="text-lg font-medium">No food found</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Food Details Dialog */}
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
