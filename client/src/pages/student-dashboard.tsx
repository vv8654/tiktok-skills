import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { PostCard } from "@/components/post-card";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Plus, Video, User, ExternalLink, GraduationCap, Calendar } from "lucide-react";
import type { PostWithUser } from "@shared/schema";

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: posts, isLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/posts/mine"],
  });

  if (!user) return null;

  const skills = user.topSkills ? user.topSkills.split(",").map((s) => s.trim()).filter(Boolean) : [];

  return (
    <div className="min-h-screen bg-background" data-testid="page-student-dashboard">
      <NavHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">Welcome back, {user.name}</h1>
            <p className="text-muted-foreground">Manage your skill videos and profile</p>
          </div>
          <Link href="/student/create">
            <Button className="gap-2" data-testid="button-create-post">
              <Plus className="w-4 h-4" />
              New Skill Video
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground">@{user.username}</p>
                </div>
              </div>
              {user.headline && (
                <p className="text-sm text-muted-foreground mb-2">{user.headline}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 flex-wrap">
                {user.school && (
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" />
                    {user.school}
                  </span>
                )}
                {user.gradYear && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Class of {user.gradYear}
                  </span>
                )}
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs no-default-active-elevate">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
              <Link href={`/u/${user.username}`}>
                <Button variant="outline" size="sm" className="w-full mt-3 gap-1.5" data-testid="button-view-profile">
                  <ExternalLink className="w-3 h-3" />
                  View public profile
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex flex-col items-center justify-center text-center h-full">
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-3">
                <Video className="w-6 h-6 text-primary" />
              </div>
              <p className="text-3xl font-bold">{posts?.length ?? 0}</p>
              <p className="text-sm text-muted-foreground">Skill Videos</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex flex-col items-center justify-center text-center h-full">
              <Link href="/student/create" className="block">
                <div className="w-12 h-12 rounded-md border-2 border-dashed border-muted-foreground/30 flex items-center justify-center mb-3 mx-auto">
                  <Plus className="w-6 h-6 text-muted-foreground/50" />
                </div>
                <p className="font-medium text-sm mb-1">Create a new video</p>
                <p className="text-xs text-muted-foreground">Show recruiters what you can do</p>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Skill Videos</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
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
          ) : posts && posts.length > 0 ? (
            <div className="space-y-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} showUser={false} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center mx-auto mb-4">
                  <Video className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">No skill videos yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first skill video to start building your profile
                </p>
                <Link href="/student/create">
                  <Button className="gap-2" data-testid="button-create-first">
                    <Plus className="w-4 h-4" />
                    Create Skill Video
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
