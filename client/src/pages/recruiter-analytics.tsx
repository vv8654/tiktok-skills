import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { NavHeader } from "@/components/nav-header";
import { useAuth } from "@/lib/auth";
import { BarChart3, Eye, Bookmark, User, Video, TrendingUp } from "lucide-react";

type AnalyticsData = {
  postCreated: number;
  postViewed: number;
  postSaved: number;
  profileViewed: number;
  saveRate: number;
  profileCtr: number;
};

export default function RecruiterAnalytics() {
  const { user } = useAuth();

  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (!user) return null;

  const stats = [
    { label: "Videos Created", value: analytics?.postCreated ?? 0, icon: Video, color: "text-chart-1" },
    { label: "Videos Viewed", value: analytics?.postViewed ?? 0, icon: Eye, color: "text-chart-2" },
    { label: "Videos Saved", value: analytics?.postSaved ?? 0, icon: Bookmark, color: "text-chart-3" },
    { label: "Profiles Viewed", value: analytics?.profileViewed ?? 0, icon: User, color: "text-chart-4" },
  ];

  const rates = [
    {
      label: "Save Rate",
      value: analytics?.saveRate ?? 0,
      description: "Percentage of viewed posts that were saved",
      icon: TrendingUp,
    },
    {
      label: "Profile CTR",
      value: analytics?.profileCtr ?? 0,
      description: "Percentage of post views that led to profile views",
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen bg-background" data-testid="page-analytics">
      <NavHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Analytics
          </h1>
          <p className="text-muted-foreground">Platform engagement metrics and conversion rates</p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="p-5">
                    <Skeleton className="h-4 w-20 mb-3" />
                    <Skeleton className="h-8 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <stat.icon className={`w-4 h-4 ${stat.color}`} />
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                    <p className="text-3xl font-bold" data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                      {stat.value.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {rates.map((rate) => (
                <Card key={rate.label}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="font-semibold flex items-center gap-2">
                          <rate.icon className="w-4 h-4 text-primary" />
                          {rate.label}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{rate.description}</p>
                      </div>
                      <p className="text-3xl font-bold text-primary" data-testid={`rate-${rate.label.toLowerCase().replace(/\s+/g, '-')}`}>
                        {rate.value.toFixed(1)}%
                      </p>
                    </div>
                    <div className="w-full h-2 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${Math.min(rate.value, 100)}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  Insights
                </h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    A total of <span className="font-medium text-foreground">{analytics?.postCreated ?? 0}</span> skill videos have been created on the platform.
                  </p>
                  {(analytics?.saveRate ?? 0) > 10 && (
                    <p>
                      Strong save rate of <span className="font-medium text-foreground">{analytics?.saveRate.toFixed(1)}%</span> indicates high-quality content that resonates with recruiters.
                    </p>
                  )}
                  {(analytics?.profileCtr ?? 0) > 5 && (
                    <p>
                      Profile CTR of <span className="font-medium text-foreground">{analytics?.profileCtr.toFixed(1)}%</span> shows recruiters are engaging beyond the feed.
                    </p>
                  )}
                  {(analytics?.postViewed ?? 0) === 0 && (
                    <p>No views recorded yet. Analytics will populate as the platform gets used.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
