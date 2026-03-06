import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { PostCard } from "@/components/post-card";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Bookmark, User, ExternalLink } from "lucide-react";
import type { PostWithUser } from "@shared/schema";
import { Link } from "wouter";

type SavedGroup = {
  user: { id: string; name: string; username: string; school: string | null; headline: string | null };
  posts: PostWithUser[];
};

export default function RecruiterSaved() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: savedPosts, isLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/saved-posts"],
  });

  const { data: savedIds } = useQuery<string[]>({
    queryKey: ["/api/saved-posts/ids"],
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

  const groups: SavedGroup[] = [];
  if (savedPosts) {
    const userMap = new Map<string, SavedGroup>();
    for (const post of savedPosts) {
      if (!post.user) continue;
      const key = post.user.id;
      if (!userMap.has(key)) {
        userMap.set(key, { user: post.user, posts: [] });
      }
      userMap.get(key)!.posts.push(post);
    }
    groups.push(...userMap.values());
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background" data-testid="page-recruiter-saved">
      <NavHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-primary" />
            Saved Posts
          </h1>
          <p className="text-muted-foreground">
            Posts you've saved, grouped by student
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-md" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <Skeleton className="w-20 h-20 rounded-md" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-full" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        ) : groups.length > 0 ? (
          <div className="space-y-8">
            {groups.map((group) => (
              <div key={group.user.id}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{group.user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        @{group.user.username}
                        {group.user.school && ` · ${group.user.school}`}
                      </p>
                    </div>
                  </div>
                  <Link href={`/u/${group.user.username}`}>
                    <Button variant="outline" size="sm" className="gap-1.5" data-testid={`button-profile-${group.user.username}`}>
                      <ExternalLink className="w-3 h-3" />
                      Profile
                    </Button>
                  </Link>
                </div>
                <div className="space-y-3">
                  {group.posts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      showUser={false}
                      isSaved={true}
                      onUnsave={(id) => unsaveMutation.mutate(id)}
                      onSave={() => {}}
                      isRecruiter
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center mx-auto mb-4">
                <Bookmark className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium mb-1">No saved posts yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Browse the feed and save posts you're interested in
              </p>
              <Link href="/recruiter/feed">
                <Button data-testid="button-browse-feed">Browse Feed</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
