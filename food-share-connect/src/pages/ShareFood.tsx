import { useState, useRef } from "react";
import { ArrowLeft, Camera, Clock, AlertTriangle, X, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BottomNav } from "@/components/BottomNav";
import { CATEGORY_LABELS } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const ALLERGEN_OPTIONS = ["gluten", "dairy", "nuts", "eggs", "soy", "shellfish"];

export default function ShareFood() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expiry, setExpiry] = useState("");
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleAllergen = (a: string) =>
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate that it's an image
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file (JPEG, PNG, etc.)",
          variant: "destructive",
        });
        return;
      }
      setImageFile(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (!title || !description || !category || !expiry || !location) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let imageUrl = "";
      let categoryId = null;

      // First, get the category ID from the category name
      const { data: categoryData, error: categoryError } = await supabase
        .from('categories')
        .select('id')
        .eq('name', category)
        .single();

      if (categoryError) {
        console.error("Category lookup error:", categoryError);
      } else if (categoryData) {
        categoryId = categoryData.id;
      }

      // Upload image to Supabase Storage if exists
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const randomId = Math.random().toString(36).substring(2, 15);
        const fileName = `${randomId}.${fileExt}`;
        const filePath = `food-images/${fileName}`;

        try {
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('food-images')
            .upload(filePath, imageFile, {
              cacheControl: '3600',
              upsert: false
            });

          if (uploadError) {
            console.error("Image upload error:", uploadError);
            // Continue without image - don't block the listing
          } else {
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('food-images')
              .getPublicUrl(filePath);
            imageUrl = publicUrl;
          }
        } catch (uploadErr) {
          console.error("Image upload exception:", uploadErr);
          // Continue without image - don't block the listing
        }
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      let donorId = null;

      if (user) {
        // Check if user has a profile, if not create one
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single();

        if (!existingProfile) {
          // Create a new profile for the user
          const { data: newProfile, error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Anonymous',
              avatar_url: user.user_metadata?.avatar_url || '',
              karma_points: 0,
            })
            .select('id')
            .single();

          if (profileError) {
            console.error("Profile creation error:", profileError);
          } else if (newProfile) {
            donorId = newProfile.id;
          }
        } else {
          donorId = existingProfile.id;
        }
      }

      // Save food listing to database
      const { data, error } = await supabase
        .from('food_listings')
        .insert({
          donor_id: donorId,
          donor_name: user?.email?.split('@')[0] || 'Anonymous',
          donor_avatar: user?.user_metadata?.avatar_url || '',
          title: title,
          description: description,
          category_id: categoryId,
          image_url: imageUrl,
          expiry_timestamp: new Date(expiry).toISOString(),
          location_address: location,
          allergens: allergens,
          status: 'open',
          karma_earned: 0,
          created_at: new Date().toISOString(),
        })
        .select();

      if (error) {
        console.error("Database error:", error);
        toast({
          title: "Error saving listing",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "🌱 Food Listed!",
        description: "Your food is now visible to people nearby. Thank you for sharing!",
      });
      navigate("/feed");
    } catch (error) {
      console.error("Submit error:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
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
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              {/* Photo upload area - shows preview or dashed box */}
              {imagePreview ? (
                <div className="mt-2 relative rounded-2xl overflow-hidden border-2 border-dashed border-border">
                  <img
                    src={imagePreview}
                    alt="Food preview"
                    className="h-48 w-full object-cover"
                  />
                  <button
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 rounded-full p-1.5 transition-colors"
                    type="button"
                  >
                    <X className="h-4 w-4 text-white" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={triggerFileInput}
                  className="mt-2 flex h-48 w-full items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/50 text-muted-foreground hover:border-primary/50 transition-colors"
                  type="button"
                >
                  <div className="text-center">
                    <Camera className="mx-auto h-8 w-8 mb-2" />
                    <span className="text-sm">Tap to add photo</span>
                  </div>
                </button>
              )}
            </div>
            <div>
              <Label htmlFor="title">Title</Label>
              <Input 
                id="title" 
                placeholder='e.g. "Fresh Sourdough Loaves"' 
                className="mt-1.5"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="desc">Description</Label>
              <Textarea 
                id="desc" 
                placeholder="What are you sharing? How much is there?" 
                className="mt-1.5" 
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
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
              <Input 
                id="expiry" 
                type="datetime-local" 
                className="mt-1.5"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="location">Pickup Location</Label>
              <Input 
                id="location" 
                placeholder="Address or landmark" 
                className="mt-1.5"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Your exact address is never shared — only an approximate area.
              </p>
            </div>
            <Button 
              className="w-full rounded-full" 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                "🌱 Share Food"
              )}
            </Button>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
