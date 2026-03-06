import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { PostCard } from "@/components/post-card";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { GraduationCap, Calendar, ExternalLink, Video, ArrowLeft, Mail, User as UserIcon } from "lucide-react";
import type { User, PostWithUser } from "@shared/schema";
import { useEffect } from "react";

export default function StudentProfile() {
  const [, params] = useRoute("/u/:username");
  const username = params?.username;
  const { user: currentUser } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery<User>({
    queryKey: ["/api/users", username],
    enabled: !!username,
  });

  const { data: posts, isLoading: postsLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/users", username, "posts"],
    enabled: !!username,
  });

  const trackMutation = useMutation({
    mutationFn: async () => {
      if (currentUser && currentUser.role === "recruiter" && profile) {
        await apiRequest("POST", "/api/events", {
          type: "profile_viewed",
          userId: profile.id,
        });
      }
    },
  });

  useEffect(() => {
    if (profile && currentUser?.role === "recruiter") {
      trackMutation.mutate();
    }
  }, [profile?.id]);

  const skills = profile?.topSkills ? profile.topSkills.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const isOwnProfile = currentUser?.username === username;

  return (
    <div className="min-h-screen bg-background" data-testid="page-student-profile">
      <NavHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        {currentUser && (
          <Link href={currentUser.role === "student" ? "/student/dashboard" : "/recruiter/feed"} className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <ArrowLeft className="w-3 h-3" />
            Back
          </Link>
        )}

        {profileLoading ? (
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Skeleton className="w-16 h-16 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-64" />
                </div>
              </div>
            </CardContent>
          </Card>
        ) : profile ? (
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <UserIcon className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h1 className="text-xl font-bold tracking-tight" data-testid="text-profile-name">{profile.name}</h1>
                      <p className="text-sm text-muted-foreground" data-testid="text-profile-username">@{profile.username}</p>
                    </div>
                    {isOwnProfile && (
                      <Button variant="outline" size="sm" className="gap-1.5" onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                      }} data-testid="button-share-profile">
                        <ExternalLink className="w-3 h-3" />
                        Share
                      </Button>
                    )}
                  </div>
                  {profile.headline && (
                    <p className="text-sm mt-2" data-testid="text-profile-headline">{profile.headline}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                    {profile.school && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5" />
                        {profile.school}
                      </span>
                    )}
                    {profile.gradYear && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Class of {profile.gradYear}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {profile.email}
                    </span>
                  </div>
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {skills.map((skill) => (
                        <Badge key={skill} variant="outline" className="no-default-active-elevate">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8">
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Profile not found</p>
            </CardContent>
          </Card>
        )}

        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Video className="w-5 h-5 text-primary" />
          Skill Videos
          {posts && <span className="text-sm font-normal text-muted-foreground">({posts.length})</span>}
        </h2>

        {postsLoading ? (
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
              <p className="text-sm text-muted-foreground">
                {isOwnProfile ? "Create your first skill video to start building your profile" : "This student hasn't posted any skill videos yet"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
