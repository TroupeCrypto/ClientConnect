import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MessageSquare, Phone, Mail, Calendar, Users } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCommunicationSchema } from "@shared/schema";
import { z } from "zod";
import type { CommunicationWithRelations, ClientWithRelations } from "@shared/schema";

const communicationFormSchema = insertCommunicationSchema.extend({
  clientId: z.string().min(1, "Client is required"),
  type: z.string().min(1, "Type is required"),
  subject: z.string().optional(),
  content: z.string().min(1, "Content is required"),
});

type CommunicationFormData = z.infer<typeof communicationFormSchema>;

export default function Communications() {
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: communications = [], isLoading } = useQuery<CommunicationWithRelations[]>({
    queryKey: ["/api/communications"],
  });

  const { data: clients = [] } = useQuery<ClientWithRelations[]>({
    queryKey: ["/api/clients"],
  });

  const form = useForm<CommunicationFormData>({
    resolver: zodResolver(communicationFormSchema),
    defaultValues: {
      clientId: "",
      type: "email",
      subject: "",
      content: "",
      direction: "outbound",
    },
  });

  const createCommunicationMutation = useMutation({
    mutationFn: async (data: CommunicationFormData) => {
      await apiRequest("POST", "/api/communications", {
        ...data,
        completedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Success",
        description: "Communication logged successfully",
      });
      setIsDialogOpen(false);
      form.reset();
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
        description: "Failed to log communication",
        variant: "destructive",
      });
    },
  });

  const filteredCommunications = communications.filter(comm => {
    return typeFilter === "all" || comm.type === typeFilter;
  });

  const onSubmit = (data: CommunicationFormData) => {
    createCommunicationMutation.mutate(data);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "email": return <Mail className="w-4 h-4" />;
      case "call": return <Phone className="w-4 h-4" />;
      case "meeting": return <Users className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "email": return "bg-primary/10 text-primary";
      case "call": return "bg-accent/10 text-accent";
      case "meeting": return "bg-secondary/10 text-secondary";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <Header 
        title="Communications" 
        subtitle="Track all client interactions and communication history"
        action={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-log-communication">
                <Plus className="w-4 h-4 mr-2" />
                Log Communication
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Log Communication</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="clientId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-client">
                                <SelectValue placeholder="Select client" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {clients.map((client) => (
                                <SelectItem key={client.id} value={client.id}>
                                  {client.firstName} {client.lastName}
                                  {client.company && ` - ${client.company.name}`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-type">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="call">Phone Call</SelectItem>
                              <SelectItem value="meeting">Meeting</SelectItem>
                              <SelectItem value="note">Note</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Communication subject..." 
                            {...field} 
                            data-testid="input-subject"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Communication details..." 
                            className="min-h-32"
                            {...field} 
                            data-testid="textarea-content"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createCommunicationMutation.isPending}
                      data-testid="button-save-communication"
                    >
                      Save Communication
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        }
      />
      
      <div className="flex-1 overflow-y-auto p-6">
        {/* Filter */}
        <div className="flex items-center gap-4 mb-6">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-48" data-testid="select-type-filter">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="call">Phone Call</SelectItem>
              <SelectItem value="meeting">Meeting</SelectItem>
              <SelectItem value="note">Note</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Communications Timeline */}
        {isLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-5 w-16" />
                      </div>
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredCommunications.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <div className="text-muted-foreground mb-4">
                {typeFilter === "all" ? "No communications yet" : `No ${typeFilter} communications`}
              </div>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-log-first-communication">
                <Plus className="w-4 h-4 mr-2" />
                Log Your First Communication
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Timeline line */}
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border"></div>
              
              <div className="space-y-6">
                {filteredCommunications.map((comm) => (
                  <div key={comm.id} className="relative flex items-start gap-4">
                    <div className="relative z-10 w-3 h-3 bg-primary rounded-full border-2 border-background"></div>
                    
                    <Card className="flex-1">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getTypeColor(comm.type)}`}>
                              {getTypeIcon(comm.type)}
                            </div>
                            <div>
                              <CardTitle className="text-lg" data-testid={`text-communication-subject-${comm.id}`}>
                                {comm.subject || `${comm.type} with ${comm.client?.firstName} ${comm.client?.lastName}`}
                              </CardTitle>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{comm.client?.firstName} {comm.client?.lastName}</span>
                                {comm.client?.company && (
                                  <>
                                    <span>•</span>
                                    <span className="text-primary font-medium">{comm.client.company.name}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getTypeColor(comm.type)}>
                              {comm.type}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {comm.direction}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4" data-testid={`text-communication-content-${comm.id}`}>
                          {comm.content}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span data-testid={`text-communication-date-${comm.id}`}>
                            {(() => {
                              const dateValue = comm.completedAt || comm.createdAt;
                              return dateValue ? format(new Date(dateValue), "MMM d, yyyy 'at' h:mm a") : "Unknown date";
                            })()}
                          </span>
                          {comm.duration && (
                            <>
                              <span>•</span>
                              <span>{comm.duration} minutes</span>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
