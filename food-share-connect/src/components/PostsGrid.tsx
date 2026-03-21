import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { fetchPosts, getImageUrl, type Post } from "@/lib/supabase-posts";
import { Clock, AlertCircle } from "lucide-react";

// Fallback image for when image fails to load
const FALLBACK_IMAGE = "/placeholder.svg";

/**
 * PostCard component - displays a single post in a card format
 * with error handling for image loading
 */
function PostCard({ post }: { post: Post }) {
  const [imageError, setImageError] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  useEffect(() => {
    // Generate public URL from the image path
    if (post.image_url) {
      const url = getImageUrl(post.image_url);
      setImageUrl(url);
    }
  }, [post.image_url]);

  // Format the created_at date
  const formattedDate = new Date(post.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedTime = new Date(post.created_at).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Card className="overflow-hidden border-border/60 shadow-sm hover:shadow-lg transition-all">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={post.food_name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <div className="text-center text-muted-foreground">
              <AlertCircle className="mx-auto h-8 w-8 mb-2" />
              <p className="text-sm">Image not available</p>
            </div>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-foreground leading-tight line-clamp-1">
          {post.food_name}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
          {post.description}
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>
            Posted {formattedDate} at {formattedTime}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * PostsGrid component - fetches and displays posts from Supabase
 * in a responsive grid layout with error handling
 */
export default function PostsGrid() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true);
      setError(null);

      const result = await fetchPosts();

      if (result.success && result.data) {
        setPosts(result.data);
      } else {
        setError(result.error || "Failed to load posts");
        // Set empty array on error
        setPosts([]);
      }

      setLoading(false);
    };

    loadPosts();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Loading skeleton cards */}
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/3] rounded-t-lg bg-muted" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted" />
                <div className="h-3 w-2/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
          <h3 className="text-lg font-semibold text-destructive">Error Loading Posts</h3>
          <p className="mt-2 text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <h3 className="text-lg font-semibold text-foreground">No Posts Yet</h3>
          <p className="mt-2 text-muted-foreground">
            Be the first to share food!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}

