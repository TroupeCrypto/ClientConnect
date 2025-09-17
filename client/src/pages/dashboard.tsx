import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, TrendingUp, Clock, DollarSign, Eye, Calendar, CheckCircle } from "lucide-react";
import { format, isAfter, isPast } from "date-fns";
import type { ClientWithRelations, FollowupWithRelations, CommunicationWithRelations } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: metrics, isLoading: metricsLoading } = useQuery<{
    totalClients: number;
    activeDeals: number;
    followupsDue: number;
    overdueFollowups: number;
    revenuePipeline: number;
  }>({
    queryKey: ["/api/dashboard/metrics"],
    enabled: isAuthenticated,
  });

  const { data: clients = [], isLoading: clientsLoading } = useQuery<ClientWithRelations[]>({
    queryKey: ["/api/clients"],
    enabled: isAuthenticated,
  });

  const { data: upcomingFollowups = [], isLoading: followupsLoading } = useQuery<FollowupWithRelations[]>({
    queryKey: ["/api/followups", "upcoming"],
    enabled: isAuthenticated,
  });

  const { data: communications = [], isLoading: communicationsLoading } = useQuery<CommunicationWithRelations[]>({
    queryKey: ["/api/communications"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return <div className="flex-1 flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  const recentClients = clients.slice(0, 5);
  const recentCommunications = communications.slice(0, 5);
  const nextFollowups = upcomingFollowups.slice(0, 5);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-accent/10 text-accent";
      case "prospect": return "bg-primary/10 text-primary";
      case "closed_won": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "closed_lost": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-destructive/10 text-destructive";
      case "medium": return "bg-accent/10 text-accent";
      case "low": return "bg-primary/10 text-primary";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <Header title="Executive Dashboard" subtitle="Client relationship overview and key metrics" />
      
      <div className="flex-1 overflow-y-auto p-6">
        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Clients</p>
                  {metricsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-card-foreground" data-testid="text-total-clients">
                      {metrics?.totalClients || 0}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                  {metricsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-card-foreground" data-testid="text-active-deals">
                      {metrics?.activeDeals || 0}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Follow-ups Due</p>
                  {metricsLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-card-foreground" data-testid="text-followups-due">
                      {metrics?.followupsDue || 0}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-destructive" />
                </div>
              </div>
              {metrics?.overdueFollowups ? (
                <div className="mt-2 flex items-center text-sm">
                  <span className="text-destructive font-medium">{metrics.overdueFollowups} overdue</span>
                  <span className="text-muted-foreground ml-2">require attention</span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Revenue Pipeline</p>
                  {metricsLoading ? (
                    <Skeleton className="h-8 w-24 mt-2" />
                  ) : (
                    <p className="text-2xl font-bold text-card-foreground" data-testid="text-revenue-pipeline">
                      {formatCurrency(metrics?.revenuePipeline || 0)}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Client Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Client Activity</CardTitle>
                <p className="text-sm text-muted-foreground">Latest interactions and updates</p>
              </CardHeader>
              <CardContent>
                {communicationsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-lg border border-border">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentCommunications.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No recent communications</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentCommunications.map((comm) => (
                      <div key={comm.id} className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {comm.client?.company?.name?.charAt(0) || comm.client?.firstName?.charAt(0) || "?"}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium" data-testid={`text-communication-client-${comm.id}`}>
                              {comm.client?.company?.name || `${comm.client?.firstName} ${comm.client?.lastName}`}
                            </span>
                            <Badge variant="secondary" className="text-xs">
                              {comm.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {comm.subject || comm.content}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{comm.createdAt ? format(new Date(comm.createdAt), "MMM d, h:mm a") : "Unknown date"}</span>
                            <span>with {comm.client?.firstName} {comm.client?.lastName}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Client Portfolio Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Client Portfolio</CardTitle>
                    <p className="text-sm text-muted-foreground">Your key client relationships</p>
                  </div>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {clientsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-lg border border-border">
                        <Skeleton className="w-8 h-8 rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-3 w-1/3" />
                        </div>
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ))}
                  </div>
                ) : recentClients.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No clients yet</p>
                    <Button className="mt-4" data-testid="button-add-first-client">
                      Add Your First Client
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentClients.map((client) => (
                      <div key={client.id} className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {client.company?.name?.charAt(0) || client.firstName?.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-card-foreground" data-testid={`text-client-name-${client.id}`}>
                            {client.company?.name || `${client.firstName} ${client.lastName}`}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {client.firstName} {client.lastName} • {client.position || "No position"}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(client.status || "prospect")}>
                            {client.status}
                          </Badge>
                          {client.dealValue && (
                            <div className="text-sm font-medium mt-1">
                              {formatCurrency(client.dealValue)}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" data-testid={`button-view-client-${client.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-schedule-followup-${client.id}`}>
                            <Calendar className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Upcoming Follow-ups */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Follow-ups</CardTitle>
                <p className="text-sm text-muted-foreground">Scheduled client touchpoints</p>
              </CardHeader>
              <CardContent>
                {followupsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-lg border border-border">
                        <Skeleton className="w-2 h-2 rounded-full mt-3" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : nextFollowups.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No upcoming follow-ups</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {nextFollowups.map((followup) => {
                      const isOverdue = isPast(new Date(followup.dueDate));
                      const priorityColor = getPriorityColor(followup.priority || "medium");

                      return (
                        <div
                          key={followup.id}
                          className={`flex items-start gap-4 p-4 rounded-lg border ${
                            isOverdue ? "border-destructive/20 bg-destructive/5" : "border-border"
                          }`}
                        >
                          <div className={`w-2 h-2 rounded-full mt-3 flex-shrink-0 ${
                            isOverdue ? "bg-destructive" : "bg-accent"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-card-foreground" data-testid={`text-followup-client-${followup.id}`}>
                                {followup.client?.company?.name || `${followup.client?.firstName} ${followup.client?.lastName}`}
                              </span>
                              <Badge className={priorityColor}>
                                {followup.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-card-foreground mb-2">
                              {followup.title}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span data-testid={`text-followup-date-${followup.id}`}>
                                {format(new Date(followup.dueDate), "MMM d, h:mm a")}
                              </span>
                              <span>•</span>
                              <span>{followup.client?.firstName} {followup.client?.lastName}</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" data-testid={`button-complete-followup-${followup.id}`}>
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
                <Button className="w-full mt-4" data-testid="button-schedule-followup">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Follow-up
                </Button>
              </CardContent>
            </Card>

            {/* Security & Access Controls */}
            <Card>
              <CardHeader>
                <CardTitle>Security & Access</CardTitle>
                <p className="text-sm text-muted-foreground">Enterprise security status</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/5 border border-accent/20">
                  <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-card-foreground">SSO Authentication</p>
                    <p className="text-xs text-muted-foreground">Enterprise SSO active</p>
                  </div>
                  <Badge className="bg-accent text-accent-foreground">Active</Badge>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-card-foreground">Data Encryption</p>
                    <p className="text-xs text-muted-foreground">PostgreSQL encrypted</p>
                  </div>
                  <Badge className="bg-primary text-primary-foreground">Secured</Badge>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/5 border border-secondary/20">
                  <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-secondary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-card-foreground">Role-Based Access</p>
                    <p className="text-xs text-muted-foreground">Executive level access</p>
                  </div>
                  <Badge className="bg-secondary text-secondary-foreground">Enabled</Badge>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <Button variant="ghost" className="w-full text-left text-sm" data-testid="button-view-audit-logs">
                    View Audit Logs →
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
