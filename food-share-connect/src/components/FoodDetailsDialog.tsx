import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Clock,
  MapPin,
  Leaf,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FoodListing } from "@/lib/sample-data";

interface FoodDetailsDialogProps {
  listing: FoodListing | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClaim?: (id: string) => void;
  isClaimed?: boolean;
}

function timeRemaining(expiry: string): { text: string; isUrgent: boolean; isExpired: boolean } {
  const diff = new Date(expiry).getTime() - Date.now();
  if (diff <= 0) return { text: "Expired", isUrgent: true, isExpired: true };
  
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const days = Math.floor(hrs / 24);
  
  let text: string;
  let isUrgent = false;
  
  if (days > 0) {
    text = `${days}d ${hrs % 24}h left`;
  } else if (hrs > 0) {
    text = `${hrs}h ${mins}m left`;
    isUrgent = hrs < 3;
  } else {
    text = `${mins}m left`;
    isUrgent = true;
  }
  
  return { text, isUrgent, isExpired: false };
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function FoodDetailsDialog({
  listing,
  open,
  onOpenChange,
  onClaim,
  isClaimed,
}: FoodDetailsDialogProps) {
  if (!listing) return null;

  const { text: timeLeft, isUrgent, isExpired } = timeRemaining(listing.expiry_timestamp);
  const donorInitials = listing.donor_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
        {/* Hero Image Section */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          {/* Category Badge */}
          <div className="absolute top-4 left-4">
            <Badge
              className={cn(
                "text-sm font-semibold border-0 shadow-lg",
                {
                  "bg-emerald-500 text-white": listing.category === "produce",
                  "bg-amber-500 text-white": listing.category === "bakery",
                  "bg-blue-500 text-white": listing.category === "dairy",
                  "bg-orange-500 text-white": listing.category === "prepared",
                  "bg-stone-500 text-white": listing.category === "canned",
                  "bg-gray-500 text-white": listing.category === "other",
                }
              )}
            >
              {listing.category === "produce" && "🥬"}
              {listing.category === "bakery" && "🍞"}
              {listing.category === "dairy" && "🧀"}
              {listing.category === "prepared" && "🍝"}
              {listing.category === "canned" && "🥫"}
              {listing.category === "other" && "📦"}
              {" "}{listing.category.charAt(0).toUpperCase() + listing.category.slice(1)}
            </Badge>
          </div>

          {/* Time Remaining Badge */}
          <div className="absolute top-4 right-4">
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold shadow-lg backdrop-blur-sm",
                isExpired
                  ? "bg-gray-500/90 text-white"
                  : isUrgent
                  ? "bg-red-500/90 text-white animate-pulse"
                  : "bg-white/90 text-gray-900"
              )}
            >
              <Clock className="h-4 w-4" />
              {timeLeft}
            </div>
          </div>

          {/* Title on Image */}
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-2xl font-bold text-white shadow-lg">{listing.title}</h2>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 space-y-5">
          {/* Donor Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-primary/20">
                <AvatarImage src={listing.donor_avatar} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {donorInitials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" />
                  Shared by
                </p>
                <p className="font-semibold text-foreground">{listing.donor_name}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="rounded-full">
              <Navigation className="h-4 w-4 mr-1" />
              {listing.distance_km} km
            </Button>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              About this food
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* Allergens */}
          {listing.allergens.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Allergens
              </h3>
              <div className="flex flex-wrap gap-2">
                {listing.allergens.map((allergen) => (
                  <Badge
                    key={allergen}
                    variant="outline"
                    className="border-amber-200 bg-amber-50 text-amber-700 rounded-full px-3"
                  >
                    ⚠️ {allergen}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Leaf className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Karma Earned</p>
                <p className="font-bold text-primary">+{listing.karma_earned}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Posted</p>
                <p className="font-semibold text-foreground">{formatDate(listing.created_at)}</p>
              </div>
            </div>
          </div>

          {/* Expires At */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Clock className="h-4 w-4" />
            <span>Expires on {new Date(listing.expiry_timestamp).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit"
            })}</span>
          </div>

          {/* Claim Button */}
          {isClaimed ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="font-semibold text-emerald-800">You've claimed this!</p>
                  <p className="text-sm text-emerald-600">Check your profile for pickup details</p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full rounded-full border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => onClaim?.(listing.id)}
              >
                Cancel Claim
              </Button>
            </div>
          ) : listing.status === "claimed" ? (
            <Button disabled className="w-full rounded-full">
              Already Claimed
            </Button>
          ) : isExpired ? (
            <Button disabled className="w-full rounded-full">
              Expired
            </Button>
          ) : (
            <Button
              className="w-full rounded-full text-base font-semibold py-6"
              onClick={() => onClaim?.(listing.id)}
            >
              Claim This Food
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

