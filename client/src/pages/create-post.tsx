import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NavHeader } from "@/components/nav-header";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SKILL_CATEGORIES } from "@shared/schema";
import { ArrowLeft, Loader2, Video, Shield, Link as LinkIcon, Tag } from "lucide-react";

export default function CreatePost() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [videoUrl, setVideoUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [proofBadge, setProofBadge] = useState(false);
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [tags, setTags] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/posts", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts/mine"] });
      toast({ title: "Skill video created!" });
      navigate(`/u/${user?.username}`);
    },
    onError: (err: Error) => {
      toast({ title: "Failed to create post", description: err.message, variant: "destructive" });
    },
  });

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      videoUrl,
      title,
      description,
      category,
      proofBadge,
      evidenceUrl: evidenceUrl || undefined,
      tags,
    });
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-create-post">
      <NavHeader />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/student/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <ArrowLeft className="w-3 h-3" />
          Back to dashboard
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="w-5 h-5 text-primary" />
              Create Skill Video
            </CardTitle>
            <CardDescription>
              Share a video that demonstrates your skills. Paste a video URL from YouTube, Loom, or any public source.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="videoUrl" className="flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5" />
                  Video URL
                </Label>
                <Input
                  id="videoUrl"
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or https://loom.com/..."
                  required
                  data-testid="input-video-url"
                />
                <p className="text-xs text-muted-foreground">YouTube, Loom, Vimeo, or any direct video URL</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value.slice(0, 60))}
                  placeholder="Building a REST API from scratch"
                  required
                  data-testid="input-title"
                />
                <p className="text-xs text-muted-foreground text-right">{title.length}/60</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                  placeholder="A quick walkthrough of how I built a Node.js REST API with authentication..."
                  className="resize-none"
                  rows={3}
                  required
                  data-testid="input-description"
                />
                <p className="text-xs text-muted-foreground text-right">{description.length}/200</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Skill Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {SKILL_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-md bg-muted/50">
                <Checkbox
                  id="proofBadge"
                  checked={proofBadge}
                  onCheckedChange={(checked) => setProofBadge(checked === true)}
                  data-testid="checkbox-proof-badge"
                />
                <div className="space-y-0.5 leading-none">
                  <Label htmlFor="proofBadge" className="flex items-center gap-1.5 cursor-pointer">
                    <Shield className="w-3.5 h-3.5 text-primary" />
                    This is a real demo / walkthrough
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Check this if your video shows actual work you did, not a concept or tutorial
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="evidenceUrl" className="flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5" />
                  Evidence Link (optional)
                </Label>
                <Input
                  id="evidenceUrl"
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://github.com/yourrepo or portfolio link"
                  data-testid="input-evidence-url"
                />
                <p className="text-xs text-muted-foreground">GitHub repo, portfolio, or any supporting link</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags" className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Tags (comma-separated)
                </Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="react, api, node.js, backend"
                  data-testid="input-tags"
                />
              </div>

              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-submit-post">
                {createMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Publish Skill Video"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
