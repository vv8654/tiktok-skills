import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Play, Clock, Bookmark, BookmarkCheck, Flag, User } from "lucide-react";
import type { PostWithUser } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

type PostCardProps = {
  post: PostWithUser;
  isSaved?: boolean;
  onSave?: (postId: string) => void;
  onUnsave?: (postId: string) => void;
  onReport?: (postId: string) => void;
  showUser?: boolean;
  isRecruiter?: boolean;
};

export function PostCard({ post, isSaved, onSave, onUnsave, onReport, showUser = true, isRecruiter }: PostCardProps) {
  const tags = post.tags ? post.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <Card className="group" data-testid={`card-post-${post.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Link href={`/post/${post.id}`} className="shrink-0">
            <div className="w-20 h-20 rounded-md bg-muted flex items-center justify-center relative">
              <Play className="w-6 h-6 text-muted-foreground" />
              <div className="absolute inset-0 rounded-md bg-primary/5" />
            </div>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link href={`/post/${post.id}`}>
                  <h3 className="font-semibold text-sm leading-tight truncate" data-testid={`text-title-${post.id}`}>
                    {post.title}
                  </h3>
                </Link>
                {showUser && post.user && (
                  <Link href={`/u/${post.user.username}`} className="inline-flex items-center gap-1 mt-0.5">
                    <User className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground" data-testid={`text-user-${post.id}`}>
                      {post.user.name}
                    </span>
                  </Link>
                )}
              </div>
              {isRecruiter && (
                <div className="flex items-center gap-1 shrink-0">
                  {onSave && onUnsave && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => isSaved ? onUnsave(post.id) : onSave(post.id)}
                      data-testid={`button-save-${post.id}`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-primary" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </Button>
                  )}
                  {onReport && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onReport(post.id)}
                      data-testid={`button-report-${post.id}`}
                    >
                      <Flag className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{post.description}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <Badge variant="secondary" className="text-xs no-default-active-elevate">
                {post.category}
              </Badge>
              {post.proofBadge && (
                <Badge variant="default" className="text-xs gap-1 no-default-active-elevate">
                  <Shield className="w-3 h-3" />
                  Proof
                </Badge>
              )}
              {tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs no-default-active-elevate">
                  {tag}
                </Badge>
              ))}
              {tags.length > 2 && (
                <span className="text-xs text-muted-foreground">+{tags.length - 2}</span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-2">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
