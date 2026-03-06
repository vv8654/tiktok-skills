import { useState, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Play, ArrowLeft, Loader2, GraduationCap, Briefcase } from "lucide-react";

export default function RegisterPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const defaultRole = params.get("role") === "recruiter" ? "recruiter" : "student";

  const [role, setRole] = useState<"student" | "recruiter">(defaultRole);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [headline, setHeadline] = useState("");
  const [topSkills, setTopSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const { register, user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (params.get("role") === "recruiter" || params.get("role") === "student") {
      setRole(params.get("role") as "student" | "recruiter");
    }
  }, [searchString]);

  if (user) {
    if (user.role === "student") navigate("/student/dashboard");
    else navigate("/recruiter/feed");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({
        email,
        password,
        name,
        username,
        role,
        ...(role === "student" ? {
          school: school || undefined,
          gradYear: gradYear ? parseInt(gradYear) : undefined,
          headline: headline || undefined,
          topSkills: topSkills || undefined,
        } : {}),
      });
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8" data-testid="page-register">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
            <Play className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight">TikTok Skills</span>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Create your account</CardTitle>
            <CardDescription>Choose your role and get started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6">
              <Button
                type="button"
                variant={role === "student" ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={() => setRole("student")}
                data-testid="button-role-student"
              >
                <GraduationCap className="w-4 h-4" />
                Student
              </Button>
              <Button
                type="button"
                variant={role === "recruiter" ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={() => setRole("recruiter")}
                data-testid="button-role-recruiter"
              >
                <Briefcase className="w-4 h-4" />
                Recruiter
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  required
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alexj"
                  required
                  data-testid="input-username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                  data-testid="input-password"
                />
              </div>

              {role === "student" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="school">School</Label>
                    <Input
                      id="school"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="MIT, Stanford, etc."
                      data-testid="input-school"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gradYear">Graduation Year</Label>
                    <Input
                      id="gradYear"
                      type="number"
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      placeholder="2026"
                      data-testid="input-grad-year"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="headline">Headline</Label>
                    <Input
                      id="headline"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="CS student passionate about AI"
                      data-testid="input-headline"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="topSkills">Top Skills (comma-separated)</Label>
                    <Input
                      id="topSkills"
                      value={topSkills}
                      onChange={(e) => setTopSkills(e.target.value)}
                      placeholder="React, Python, Machine Learning"
                      data-testid="input-top-skills"
                    />
                  </div>
                </>
              )}

              <Button type="submit" className="w-full" disabled={loading} data-testid="button-register">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create account"}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-medium">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>

        <div className="text-center mt-4">
          <Link href="/" className="text-sm text-muted-foreground inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
