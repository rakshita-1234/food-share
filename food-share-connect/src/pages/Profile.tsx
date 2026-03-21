import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Package, TrendingUp, Settings, LogOut, X, Bell, Moon, Sun, Shield, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { BottomNav } from "@/components/BottomNav";
import { useToast } from "@/hooks/use-toast";
import { SAMPLE_LISTINGS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

interface UserStats {
  shared: number;
  claimed: number;
  karma: number;
}

interface ActivityItem {
  id: string;
  title: string;
  type: "shared" | "claimed";
  daysAgo: number;
}

export default function Profile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const [claimedIds, setClaimedIds] = useState<Set<string>>(new Set());
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [stats, setStats] = useState<UserStats>({ shared: 12, claimed: 5, karma: 280 });
  const [activities, setActivities] = useState<ActivityItem[]>([
    { id: "1", title: "Shared Fresh Sourdough Loaves", type: "shared", daysAgo: 1 },
    { id: "2", title: "Claimed Organic Veggie Box", type: "claimed", daysAgo: 1 },
    { id: "3", title: "Shared Leftover Pasta Trays", type: "shared", daysAgo: 2 },
  ]);

  // Settings state
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    privacy: true,
    location: true,
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("userSettings");
    if (stored) {
      try {
        setSettings(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem("userSettings", JSON.stringify(settings));
  }, [settings]);

  // Handle settings toggle changes
  const handleSettingsChange = (key: string, value: boolean) => {
    setSettings((prev) => {
      const newSettings = { ...prev, [key]: value };
      return newSettings;
    });
    
    // Apply dark mode immediately to document
    if (key === "darkMode") {
      if (value) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      toast({
        title: value ? "Dark mode enabled" : "Dark mode disabled",
        description: value ? "Switching to dark theme" : "Switching to light theme",
      });
    } else if (key === "notifications") {
      toast({
        title: value ? "Notifications enabled" : "Notifications disabled",
        description: value ? "You'll receive push notifications" : "Notifications are muted",
      });
    }
  };

  // Fetch user data from Supabase on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
          console.error("Error fetching user:", error);
        } else {
          setUser(user);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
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

  // Update stats and activities when claimedIds change
  useEffect(() => {
    const claimedCount = claimedIds.size;
    const karmaEarned = Array.from(claimedIds).reduce((total, id) => {
      const listing = SAMPLE_LISTINGS.find((l) => l.id === id);
      return total + (listing?.karma_earned || 0);
    }, 0);

    setStats((prev) => ({
      ...prev,
      claimed: 5 + claimedCount,
      karma: 280 + karmaEarned,
    }));

    // Update activities to include newly claimed items
    const claimedActivities = Array.from(claimedIds).map((id) => {
      const listing = SAMPLE_LISTINGS.find((l) => l.id === id);
      return {
        id,
        title: listing?.title || "Unknown Item",
        type: "claimed" as const,
        daysAgo: 0,
      };
    });

    setActivities([
      ...claimedActivities,
      { id: "1", title: "Shared Fresh Sourdough Loaves", type: "shared", daysAgo: 1 },
      { id: "2", title: "Claimed Organic Veggie Box", type: "claimed", daysAgo: 1 },
      { id: "3", title: "Shared Leftover Pasta Trays", type: "shared", daysAgo: 2 },
    ]);
  }, [claimedIds]);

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

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      navigate("/auth");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSigningOut(false);
    }
  };

  const STATS = [
    { icon: Package, label: "Shared", value: stats.shared },
    { icon: Heart, label: "Claimed", value: stats.claimed },
    { icon: TrendingUp, label: "Karma", value: stats.karma },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="border-b border-border/60 bg-background px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">My Profile</h1>
          <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)}>
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-6 space-y-6">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
            {loading ? (
              <span className="animate-pulse">...</span>
            ) : user?.user_metadata?.full_name ? (
              <span>
                {user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
              </span>
            ) : user?.email ? (
              <span>{user.email.split('@')[0].slice(0, 2).toUpperCase()}</span>
            ) : (
              'FS'
            )}
          </div>
          <h2 className="mt-3 text-lg font-bold text-foreground font-sans">
            {loading ? (
              <span className="animate-pulse bg-muted h-6 w-32 inline-block rounded"></span>
            ) : user?.user_metadata?.full_name || user?.email || 'FoodShare User'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {loading ? (
              <span className="animate-pulse bg-muted h-4 w-24 inline-block rounded"></span>
            ) : user?.created_at ? (
              `Joined ${new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
            ) : (
              'Joined February 2026'
            )}
          </p>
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

        {/* Recent Activity */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3 font-sans">Recent Activity</h3>
          <div className="space-y-2">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3",
                  activity.type === "claimed" && claimedIds.has(activity.id) && "border-primary/30"
                )}
              >
                <div
                  className={cn(
                    "h-8 w-8 shrink-0 rounded-full flex items-center justify-center",
                    activity.type === "shared"
                      ? "bg-primary/10"
                      : claimedIds.has(activity.id)
                      ? "bg-green-100"
                      : "bg-accent/10"
                  )}
                >
                  {activity.type === "shared" ? (
                    <Package className="h-4 w-4 text-primary" />
                  ) : (
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        claimedIds.has(activity.id) ? "text-green-600" : "text-accent"
                      )}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {activity.type === "claimed" && claimedIds.has(activity.id) ? "Claimed " : ""}
                    {activity.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activity.daysAgo === 0 ? "Just now" : `${activity.daysAgo} day${activity.daysAgo > 1 ? "s" : ""} ago`}
                  </p>
                </div>
                {activity.type === "claimed" && claimedIds.has(activity.id) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-red-600"
                    onClick={() => handleCancelClaim(activity.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        <Button 
          variant="outline" 
          className="w-full rounded-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" 
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {signingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </main>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Settings
            </DialogTitle>
            <DialogDescription>
              Manage your preferences and app settings
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Bell className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <Label htmlFor="notifications" className="text-sm font-medium cursor-pointer">Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive push notifications</p>
                </div>
              </div>
              <Switch 
                id="notifications" 
                checked={settings.notifications}
                onCheckedChange={(checked) => handleSettingsChange("notifications", checked)}
              />
            </div>
            
            <Separator />
            
            {/* Dark Mode */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  {settings.darkMode ? (
                    <Moon className="h-4 w-4 text-primary" />
                  ) : (
                    <Sun className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div>
                  <Label htmlFor="darkMode" className="text-sm font-medium cursor-pointer">Dark Mode</Label>
                  <p className="text-xs text-muted-foreground">Switch to dark theme</p>
                </div>
              </div>
              <Switch 
                id="darkMode" 
                checked={settings.darkMode}
                onCheckedChange={(checked) => handleSettingsChange("darkMode", checked)}
              />
            </div>
            
            <Separator />
            
            {/* Privacy */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <Label htmlFor="privacy" className="text-sm font-medium cursor-pointer">Privacy Mode</Label>
                  <p className="text-xs text-muted-foreground">Hide your profile from others</p>
                </div>
              </div>
              <Switch 
                id="privacy" 
                checked={settings.privacy}
                onCheckedChange={(checked) => handleSettingsChange("privacy", checked)}
              />
            </div>
            
            <Separator />
            
            {/* Location */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Info className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <Label htmlFor="location" className="text-sm font-medium cursor-pointer">Show Location</Label>
                  <p className="text-xs text-muted-foreground">Display your approximate location</p>
                </div>
              </div>
              <Switch 
                id="location" 
                checked={settings.location}
                onCheckedChange={(checked) => handleSettingsChange("location", checked)}
              />
            </div>
          </div>
          
          <DialogFooter className="sm:justify-center">
            <p className="text-xs text-muted-foreground text-center">
              FoodShare Connect v1.0.0
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}
