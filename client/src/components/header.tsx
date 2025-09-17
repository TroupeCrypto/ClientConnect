import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Bell } from "lucide-react";
import type { ClientWithRelations } from "@shared/schema";

interface HeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export default function Header({ title, subtitle, action }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: searchResults = [] } = useQuery<ClientWithRelations[]>({
    queryKey: ["/api/clients", { search: searchQuery }],
    enabled: searchQuery.length > 2,
  });

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-card-foreground" data-testid="text-page-title">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Input
              type="search"
              placeholder="Search clients, companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-10"
              data-testid="input-global-search"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            
            {/* Search Results Dropdown */}
            {searchQuery.length > 2 && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
                {searchResults.slice(0, 5).map((client) => (
                  <div
                    key={client.id}
                    className="p-3 hover:bg-muted cursor-pointer border-b border-border last:border-b-0"
                    data-testid={`search-result-${client.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                          {client.company?.name?.charAt(0) || client.firstName?.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {client.firstName} {client.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {client.company?.name || client.email}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {client.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
          </Button>
          
          {/* Action Button */}
          {action}
        </div>
      </div>
    </header>
  );
}
