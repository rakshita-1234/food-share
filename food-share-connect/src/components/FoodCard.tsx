import { Clock, MapPin, Leaf } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, CATEGORY_COLORS, type FoodListing } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

function timeRemaining(expiry: string): string {
  const diff = new Date(expiry).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hrs > 24) return `${Math.floor(hrs / 24)}d left`;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
}

interface FoodCardProps {
  listing: FoodListing;
  onClaim?: (id: string) => void;
  onCancel?: (id: string) => void;
  isClaimed?: boolean;
  onClick?: (listing: FoodListing) => void;
}

export function FoodCard({ listing, onClaim, onCancel, isClaimed, onClick }: FoodCardProps) {
  const timeLeft = timeRemaining(listing.expiry_timestamp);
  const isUrgent = new Date(listing.expiry_timestamp).getTime() - Date.now() < 3 * 60 * 60 * 1000;

  return (
    <Card 
      className="overflow-hidden border-border/60 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer"
      onClick={() => onClick?.(listing)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge className={cn("text-xs font-medium border-0", CATEGORY_COLORS[listing.category])}>
            {CATEGORY_LABELS[listing.category]}
          </Badge>
        </div>
        <div className={cn(
          "absolute top-2 right-2 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold",
          isUrgent ? "bg-destructive text-destructive-foreground" : "bg-card/90 text-foreground backdrop-blur-sm"
        )}>
          <Clock className="h-3 w-3" />
          {timeLeft}
        </div>
        {listing.status === "claimed" && (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/50">
            <span className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
              Claimed ✓
            </span>
          </div>
        )}
      </div>
      <CardContent className="p-3">
        <h3 className="font-semibold text-foreground leading-tight">{listing.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{listing.description}</p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {listing.distance_km}km
            </span>
            <span className="flex items-center gap-1 text-primary font-medium">
              <Leaf className="h-3 w-3" />
              +{listing.karma_earned} karma
            </span>
          </div>
          {isClaimed && onCancel ? (
            <Button
              size="sm"
              variant="outline"
              className="h-7 rounded-full px-4 text-xs font-semibold border-red-200 text-red-600 hover:bg-red-50"
              onClick={() => onCancel(listing.id)}
            >
              Cancel Claim
            </Button>
          ) : listing.status === "open" && (
            <Button
              size="sm"
              className="h-7 rounded-full px-4 text-xs font-semibold"
              onClick={() => onClaim?.(listing.id)}
            >
              Claim
            </Button>
          )}
        </div>
        {listing.allergens.length > 0 && (
          <div className="mt-2 flex gap-1">
            {listing.allergens.map((a) => (
              <span key={a} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                {a}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
