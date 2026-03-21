import { MapPin } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { SAMPLE_LISTINGS } from "@/lib/sample-data";

export default function MapView() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-lg px-4 py-3">
        <div className="mx-auto max-w-lg">
          <h1 className="text-xl font-bold text-foreground">Nearby Food</h1>
          <p className="text-xs text-muted-foreground">Map view coming with Leaflet integration</p>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-6">
        {/* Placeholder map */}
        <div className="relative flex h-[60vh] items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/30">
          <div className="text-center text-muted-foreground">
            <MapPin className="mx-auto h-12 w-12 mb-3 animate-float" />
            <p className="text-lg font-semibold">Interactive Map</p>
            <p className="text-sm mt-1">Will show {SAMPLE_LISTINGS.filter(l => l.status === "open").length} food pins near you</p>
            <p className="text-xs mt-3 max-w-xs mx-auto">
              Connect to Cloud to enable geolocation and the full map experience with react-leaflet.
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
