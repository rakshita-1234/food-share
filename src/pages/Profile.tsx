import { Heart, Package, TrendingUp, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/BottomNav";

const STATS = [
  { icon: Package, label: "Shared", value: 12 },
  { icon: Heart, label: "Claimed", value: 5 },
  { icon: TrendingUp, label: "Karma", value: 280 },
];

export default function Profile() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="border-b border-border/60 bg-background px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">My Profile</h1>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-6 space-y-6">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
            FS
          </div>
          <h2 className="mt-3 text-lg font-bold text-foreground font-sans">FoodShare User</h2>
          <p className="text-sm text-muted-foreground">Joined February 2026</p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            🌱 Donor
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {STATS.map((s) => (
            <Card key={s.label} className="text-center">
              <CardContent className="p-4">
                <s.icon className="mx-auto h-5 w-5 text-primary mb-1" />
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity placeholder */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3 font-sans">Recent Activity</h3>
          <div className="space-y-2">
            {["Shared Fresh Sourdough Loaves", "Claimed Organic Veggie Box", "Shared Leftover Pasta Trays"].map(
              (activity, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3">
                  <div className="h-8 w-8 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                    {activity.startsWith("Shared") ? (
                      <Package className="h-4 w-4 text-primary" />
                    ) : (
                      <Heart className="h-4 w-4 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{activity}</p>
                    <p className="text-xs text-muted-foreground">{i + 1} days ago</p>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <Button variant="outline" className="w-full rounded-full">
          Sign Out
        </Button>
      </main>

      <BottomNav />
    </div>
  );
}
