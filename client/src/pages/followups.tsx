import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import FollowupDialog from "@/components/followup-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Clock, CheckCircle, Calendar, Edit, Trash2 } from "lucide-react";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import type { FollowupWithRelations, ClientWithRelations } from "@shared/schema";

export default function Followups() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState("pending");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFollowup, setEditingFollowup] = useState<FollowupWithRelations | null>(null);

  const { data: followups = [], isLoading } = useQuery<FollowupWithRelations[]>({
    queryKey: ["/api/followups"],
  });

  const { data: clients = [] } = useQuery<ClientWithRelations[]>({
    queryKey: ["/api/clients"],
  });

  const completeFollowupMutation = useMutation({
    mutationFn: async (followupId: string) => {
      await apiRequest("PUT", `/api/followups/${followupId}`, {
        completed: true,
        completedAt: new Date().toISOString(),
        status: "completed",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/followups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({
        title: "Success",
        description: "Follow-up marked as completed",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to complete follow-up",
        variant: "destructive",
      });
    },
  });

  const deleteFollowupMutation = useMutation({
    mutationFn: async (followupId: string) => {
      await apiRequest("DELETE", `/api/followups/${followupId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/followups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({
        title: "Success",
        description: "Follow-up deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to delete follow-up",
        variant: "destructive",
      });
    },
  });

  const filteredFollowups = followups.filter(followup => {
    if (statusFilter === "all") return true;
    if (statusFilter === "pending") return !followup.completed;
    if (statusFilter === "completed") return followup.completed;
    if (statusFilter === "overdue") return !followup.completed && isPast(new Date(followup.dueDate));
    return true;
  });

  const handleAddFollowup = () => {
    setEditingFollowup(null);
    setIsDialogOpen(true);
  };

  const handleEditFollowup = (followup: FollowupWithRelations) => {
    setEditingFollowup(followup);
    setIsDialogOpen(true);
  };

  const handleCompleteFollowup = (followupId: string) => {
    completeFollowupMutation.mutate(followupId);
  };

  const handleDeleteFollowup = (followupId: string) => {
    if (confirm("Are you sure you want to delete this follow-up?")) {
      deleteFollowupMutation.mutate(followupId);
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

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    if (isPast(date)) return "Overdue";
    return format(date, "MMM d");
  };

  const getDateColor = (date: Date, completed: boolean) => {
    if (completed) return "text-muted-foreground";
    if (isPast(date)) return "text-destructive";
    if (isToday(date)) return "text-accent";
    return "text-foreground";
  };

  return (
    <>
      <Header 
        title="Follow-ups" 
        subtitle="Manage your client follow-up tasks and reminders"
        action={
          <Button onClick={handleAddFollowup} data-testid="button-add-followup">
            <Plus className="w-4 h-4 mr-2" />
            Add Follow-up
          </Button>
        }
      />
      
      <div className="flex-1 overflow-y-auto p-6">
        {/* Filter */}
        <div className="flex items-center gap-4 mb-6">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Follow-ups</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Follow-ups List */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-2 h-2 rounded-full mt-3" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredFollowups.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <div className="text-muted-foreground mb-4">
                {statusFilter === "all" ? "No follow-ups yet" : `No ${statusFilter} follow-ups`}
              </div>
              <Button onClick={handleAddFollowup} data-testid="button-add-first-followup">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Your First Follow-up
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredFollowups.map((followup) => {
              const dueDate = new Date(followup.dueDate);
              const isOverdue = !followup.completed && isPast(dueDate);

              return (
                <Card key={followup.id} className={`${
                  isOverdue ? "border-destructive/20 bg-destructive/5" : ""
                } ${followup.completed ? "opacity-70" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                        followup.completed ? "bg-accent" : 
                        isOverdue ? "bg-destructive" : "bg-primary"
                      }`} />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-card-foreground" data-testid={`text-followup-title-${followup.id}`}>
                                {followup.title}
                              </h3>
                              <Badge className={getPriorityColor(followup.priority || "medium")}>
                                {followup.priority}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {followup.type}
                              </Badge>
                              {followup.completed && (
                                <Badge className="bg-accent/10 text-accent">
                                  Completed
                                </Badge>
                              )}
                            </div>
                            
                            <p className="text-sm text-muted-foreground mb-2">
                              {followup.description}
                            </p>
                            
                            <div className="flex items-center gap-4 text-sm">
                              <span className={`font-medium ${getDateColor(dueDate, followup.completed || false)}`} data-testid={`text-followup-date-${followup.id}`}>
                                {getDateLabel(dueDate)} • {format(dueDate, "h:mm a")}
                              </span>
                              <span className="text-muted-foreground">
                                with {followup.client?.firstName} {followup.client?.lastName}
                              </span>
                              {followup.client?.company && (
                                <span className="text-primary font-medium">
                                  {followup.client.company.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {!followup.completed && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleCompleteFollowup(followup.id)}
                            disabled={completeFollowupMutation.isPending}
                            data-testid={`button-complete-followup-${followup.id}`}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleEditFollowup(followup)}
                          data-testid={`button-edit-followup-${followup.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDeleteFollowup(followup.id)}
                          disabled={deleteFollowupMutation.isPending}
                          data-testid={`button-delete-followup-${followup.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <FollowupDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        followup={editingFollowup}
        clients={clients}
      />
    </>
  );
}
