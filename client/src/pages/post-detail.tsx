import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Shield, ExternalLink, Clock, ArrowLeft, Bookmark, BookmarkCheck, Flag, User, Play } from "lucide-react";
import type { PostWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useMemo } from "react";

function getEmbedUrl(url: string): { type: "iframe" | "video"; src: string } {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      let videoId = "";
      if (u.hostname.includes("youtu.be")) {
        videoId = u.pathname.slice(1);
      } else {
        videoId = u.searchParams.get("v") || "";
      }
      if (videoId) {
        return { type: "iframe", src: `https://www.youtube.com/embed/${videoId}` };
      }
    }
    if (u.hostname.includes("vimeo.com")) {
      const match = u.pathname.match(/\/(\d+)/);
      if (match) {
        return { type: "iframe", src: `https://player.vimeo.com/video/${match[1]}` };
      }
    }
    if (u.hostname.includes("loom.com")) {
      const match = u.pathname.match(/\/share\/([a-zA-Z0-9]+)/);
      if (match) {
        return { type: "iframe", src: `https://www.loom.com/embed/${match[1]}` };
      }
    }
    if (url.match(/\.(mp4|webm|ogg)$/i)) {
      return { type: "video", src: url };
    }
    return { type: "iframe", src: url };
  } catch {
    return { type: "iframe", src: url };
  }
}

export default function PostDetail() {
  const [, params] = useRoute("/post/:id");
  const postId = params?.id;
  const { user } = useAuth();
  const { toast } = useToast();
  const isRecruiter = user?.role === "recruiter";

  const { data: post, isLoading } = useQuery<PostWithUser>({
    queryKey: ["/api/posts", postId],
    enabled: !!postId,
  });

  const { data: savedIds } = useQuery<string[]>({
    queryKey: ["/api/saved-posts/ids"],
    enabled: isRecruiter,
  });

  const isSaved = savedIds?.includes(postId || "") ?? false;

  const trackMutation = useMutation({
    mutationFn: async () => {
      if (isRecruiter && postId) {
        await apiRequest("POST", "/api/events", {
          type: "post_viewed",
          postId,
        });
      }
    },
  });

  useEffect(() => {
    if (post && isRecruiter) {
      trackMutation.mutate();
    }
  }, [post?.id]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/saved-posts", { postId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts/ids"] });
      toast({ title: "Post saved" });
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/saved-posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts/ids"] });
      toast({ title: "Post unsaved" });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${postId}/report`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
      toast({ title: "Post reported", description: "Thanks for helping keep the feed clean." });
    },
  });

  const embed = useMemo(() => post ? getEmbedUrl(post.videoUrl) : null, [post?.videoUrl]);
  const tags = post?.tags ? post.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="min-h-screen bg-background" data-testid="page-post-detail">
      <NavHeader />
      <div className="max-w-3xl mx-auto px-4 py-8">
        {user && (
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-6"
          >
            <ArrowLeft className="w-3 h-3" />
            Back
          </button>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="w-full aspect-video rounded-md" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : post ? (
          <div className="space-y-6">
            <div className="w-full aspect-video rounded-md bg-muted relative">
              {embed?.type === "iframe" ? (
                <iframe
                  src={embed.src}
                  className="w-full h-full rounded-md"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  data-testid="video-embed"
                />
              ) : embed?.type === "video" ? (
                <video
                  src={embed.src}
                  controls
                  className="w-full h-full rounded-md object-contain bg-black"
                  data-testid="video-player"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Play className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold tracking-tight" data-testid="text-post-title">{post.title}</h1>
                {isRecruiter && (
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => isSaved ? unsaveMutation.mutate() : saveMutation.mutate()}
                      data-testid="button-save-post"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-5 h-5 text-primary" />
                      ) : (
                        <Bookmark className="w-5 h-5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => reportMutation.mutate()}
                      data-testid="button-report-post"
                    >
                      <Flag className="w-5 h-5" />
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-muted-foreground mt-2" data-testid="text-post-description">{post.description}</p>
            </div>

            {post.user && (
              <Link href={`/u/${post.user.username}`}>
                <Card className="hover-elevate">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{post.user.name}</p>
                      <p className="text-xs text-muted-foreground">@{post.user.username}</p>
                      {post.user.school && (
                        <p className="text-xs text-muted-foreground">{post.user.school}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}

            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="no-default-active-elevate">{post.category}</Badge>
              {post.proofBadge && (
                <Badge variant="default" className="gap-1 no-default-active-elevate">
                  <Shield className="w-3 h-3" />
                  Verified Proof
                </Badge>
              )}
              {tags.map((tag) => (
                <Badge key={tag} variant="outline" className="no-default-active-elevate">{tag}</Badge>
              ))}
            </div>

            {post.evidenceUrl && (
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-primary" />
                <a href={post.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline" data-testid="link-evidence">
                  View evidence / source code
                </a>
              </div>
            )}

            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              Posted {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Post not found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
