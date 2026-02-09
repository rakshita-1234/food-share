export interface FoodListing {
  id: string;
  donor_name: string;
  donor_avatar: string;
  title: string;
  description: string;
  category: "produce" | "bakery" | "dairy" | "prepared" | "canned" | "other";
  image_url: string;
  expiry_timestamp: string;
  distance_km: number;
  allergens: string[];
  status: "open" | "claimed" | "expired";
  karma_earned: number;
  created_at: string;
}

export const SAMPLE_LISTINGS: FoodListing[] = [
  {
    id: "1",
    donor_name: "Maria's Bakery",
    donor_avatar: "",
    title: "Fresh Sourdough Loaves",
    description: "3 loaves baked this morning. Still warm! Perfect for families.",
    category: "bakery",
    image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    distance_km: 0.3,
    allergens: ["gluten"],
    status: "open",
    karma_earned: 15,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    donor_name: "Green Grocer",
    donor_avatar: "",
    title: "Organic Veggie Box",
    description: "Mixed seasonal vegetables — carrots, kale, sweet potatoes, peppers.",
    category: "produce",
    image_url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    distance_km: 0.8,
    allergens: [],
    status: "open",
    karma_earned: 20,
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    donor_name: "Café Bloom",
    donor_avatar: "",
    title: "Leftover Pasta Trays",
    description: "2 trays of penne arrabiata, enough for 6-8 people. Vegetarian!",
    category: "prepared",
    image_url: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    distance_km: 1.2,
    allergens: ["gluten", "dairy"],
    status: "open",
    karma_earned: 25,
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    donor_name: "Sarah K.",
    donor_avatar: "",
    title: "Yogurt & Cheese Pack",
    description: "Unopened Greek yogurt (x4) and cheddar blocks. Best before tomorrow.",
    category: "dairy",
    image_url: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    distance_km: 0.5,
    allergens: ["dairy"],
    status: "open",
    karma_earned: 12,
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    donor_name: "Community Pantry",
    donor_avatar: "",
    title: "Canned Goods Bundle",
    description: "10 assorted cans — beans, corn, tomatoes, chickpeas. Long shelf life.",
    category: "canned",
    image_url: "https://images.unsplash.com/photo-1584263347729-70ffb6d236c1?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    distance_km: 2.1,
    allergens: [],
    status: "open",
    karma_earned: 30,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "6",
    donor_name: "The Fruit Stand",
    donor_avatar: "",
    title: "Ripe Banana Bunch",
    description: "Perfect for smoothies or banana bread! About 2 dozen bananas.",
    category: "produce",
    image_url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop",
    expiry_timestamp: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    distance_km: 1.5,
    allergens: [],
    status: "claimed",
    karma_earned: 10,
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  produce: "🥬 Produce",
  bakery: "🍞 Bakery",
  dairy: "🧀 Dairy",
  prepared: "🍝 Prepared",
  canned: "🥫 Canned",
  other: "📦 Other",
};

export const CATEGORY_COLORS: Record<string, string> = {
  produce: "bg-emerald-100 text-emerald-800",
  bakery: "bg-amber-100 text-amber-800",
  dairy: "bg-blue-100 text-blue-800",
  prepared: "bg-orange-100 text-orange-800",
  canned: "bg-stone-200 text-stone-700",
  other: "bg-muted text-muted-foreground",
};
