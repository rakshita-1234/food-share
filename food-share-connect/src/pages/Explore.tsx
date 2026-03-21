import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FoodCard } from "@/components/FoodCard";
import { FoodDetailsDialog } from "@/components/FoodDetailsDialog";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS, type FoodListing } from "@/lib/sample-data";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function Explore() {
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
        const { data, error } = await supabase
          .from('food_listings')
          .select('*')
          .eq('status', 'open')
          .order('created_at', { ascending: false });

        if (error) {
          console.error("Error fetching listings:", error);
          setListings(SAMPLE_LISTINGS);
        } else if (data && data.length > 0) {
          const mappedListings: FoodListing[] = data.map((item) => ({
            id: item.id,
            donor_name: item.donor_name,
            donor_avatar: item.donor_avatar || '',
            title: item.title,
            description: item.description,
            category: item.category,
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
