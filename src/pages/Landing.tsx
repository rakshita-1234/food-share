import { ArrowRight, Heart, Leaf, Users, Utensils } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const FEATURES = [
  {
    icon: Utensils,
    title: "Share Surplus Food",
    desc: "Post leftovers in seconds. Photo, expiry, done.",
  },
  {
    icon: Users,
    title: "Feed Your Neighbors",
    desc: "Connect with people nearby who need a meal.",
  },
  {
    icon: Leaf,
    title: "Earn Karma Points",
    desc: "Every share counts. Track your positive impact.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Hero */}
      <header className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Heart className="h-8 w-8 text-primary" fill="currentColor" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Food<span className="text-primary">Share</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground font-sans">
            Don't let good food go to waste. Share with your neighborhood — one meal at a time.
          </p>
          <Button
            size="lg"
            className="mt-8 gap-2 rounded-full px-8 text-base font-semibold shadow-lg shadow-primary/25"
            onClick={() => navigate("/feed")}
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </header>

      {/* Features */}
      <section className="mx-auto w-full max-w-lg px-6 pb-20">
        <div className="grid gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.15, duration: 0.5 }}
              className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground font-sans">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
