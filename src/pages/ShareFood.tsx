import { useState } from "react";
import { ArrowLeft, Camera, Clock, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BottomNav } from "@/components/BottomNav";
import { CATEGORY_LABELS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const ALLERGEN_OPTIONS = ["gluten", "dairy", "nuts", "eggs", "soy", "shellfish"];

export default function ShareFood() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("");
  const [allergens, setAllergens] = useState<string[]>([]);

  const toggleAllergen = (a: string) =>
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const handleSubmit = () => {
    toast({
      title: "🌱 Food Listed!",
      description: "Your food is now visible to people nearby. Thank you for sharing!",
    });
    navigate("/feed");
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-lg px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Share Food</h1>
            <p className="text-xs text-muted-foreground">Step {step} of 3</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mx-auto mt-2 max-w-lg">
          <div className="h-1 w-full rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-6">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <Label className="text-sm font-medium">Photo</Label>
              <button className="mt-2 flex h-48 w-full items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/50 text-muted-foreground hover:border-primary/50 transition-colors">
                <div className="text-center">
                  <Camera className="mx-auto h-8 w-8 mb-2" />
                  <span className="text-sm">Tap to add photo</span>
                </div>
              </button>
            </div>
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder='e.g. "Fresh Sourdough Loaves"' className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" placeholder="What are you sharing? How much is there?" className="mt-1.5" rows={3} />
            </div>
            <Button className="w-full rounded-full" onClick={() => setStep(2)}>
              Next — Category & Allergens
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <Label className="text-sm font-medium">Category</Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setCategory(key)}
                    className={cn(
                      "rounded-xl border px-3 py-3 text-sm font-medium transition-colors text-left",
                      category === key
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:border-primary/30"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-accent" />
                Allergens
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALLERGEN_OPTIONS.map((a) => (
                  <button
                    key={a}
                    onClick={() => toggleAllergen(a)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                      allergens.includes(a)
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full rounded-full" onClick={() => setStep(3)}>
              Next — Expiry & Location
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <Label htmlFor="expiry" className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Best before
              </Label>
              <Input id="expiry" type="datetime-local" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="location">Pickup Location</Label>
              <Input id="location" placeholder="Address or landmark" className="mt-1.5" />
              <p className="mt-1 text-xs text-muted-foreground">
                Your exact address is never shared — only an approximate area.
              </p>
            </div>
            <Button className="w-full rounded-full" onClick={handleSubmit}>
              🌱 Share Food
            </Button>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
