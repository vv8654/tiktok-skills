import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { PostCard } from "@/components/post-card";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SKILL_CATEGORIES, type PostWithUser } from "@shared/schema";
import { Search, SlidersHorizontal, Video } from "lucide-react";

export default function RecruiterFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [category, setCategory] = useState("all");
  const [tagSearch, setTagSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const { data: posts, isLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/posts"],
  });

  const { data: savedIds } = useQuery<string[]>({
    queryKey: ["/api/saved-posts/ids"],
  });

  const saveMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("POST", "/api/saved-posts", { postId });
      await apiRequest("POST", "/api/events", { type: "post_saved", postId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts/ids"] });
      toast({ title: "Post saved" });
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("DELETE", `/api/saved-posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts/ids"] });
      toast({ title: "Post unsaved" });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("POST", `/api/posts/${postId}/report`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({ title: "Post reported" });
    },
  });

  const filteredPosts = (posts || [])
    .filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (tagSearch) {
        const tags = (p.tags || "").toLowerCase();
        const title = p.title.toLowerCase();
        const search = tagSearch.toLowerCase();
        if (!tags.includes(search) && !title.includes(search)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sort === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background" data-testid="page-recruiter-feed">
      <NavHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight mb-1">Discover Talent</h1>
          <p className="text-muted-foreground">Browse skill videos from top students</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder="Search by tags or title..."
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-category-filter">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {SKILL_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full sm:w-[140px]" data-testid="select-sort">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="saved">Most Saved</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <Skeleton className="w-20 h-20 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="space-y-3">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isSaved={savedIds?.includes(post.id)}
                onSave={(id) => saveMutation.mutate(id)}
                onUnsave={(id) => unsaveMutation.mutate(id)}
                onReport={(id) => reportMutation.mutate(id)}
                isRecruiter
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center mx-auto mb-4">
                <Video className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium mb-1">No posts found</h3>
              <p className="text-sm text-muted-foreground">
                {tagSearch || category !== "all"
                  ? "Try adjusting your filters"
                  : "No skill videos have been posted yet"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
