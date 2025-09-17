import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Shield, Users, MessageSquare, Calendar, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">ClientConnect Pro</h1>
              <p className="text-xs text-muted-foreground">Enterprise CRM</p>
            </div>
          </div>
          <Button onClick={handleLogin} data-testid="button-login">
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-6">
            Executive Client Relationship Management
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Streamline your client relationships with enterprise-grade security, 
            SSO authentication, and comprehensive follow-up management for business executives.
          </p>
          <Button size="lg" onClick={handleLogin} data-testid="button-get-started">
            Get Started with SSO
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-2xl font-bold text-center mb-12">Enterprise Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <Shield className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Enterprise Security</CardTitle>
              <CardDescription>
                SSO authentication with Google, GitHub, and enterprise identity providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Multi-factor authentication</li>
                <li>• Role-based access controls</li>
                <li>• Encrypted data storage</li>
                <li>• Audit logs and compliance</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Users className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Client Management</CardTitle>
              <CardDescription>
                Comprehensive client database with company details and relationship tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Contact information management</li>
                <li>• Company relationship mapping</li>
                <li>• Deal value tracking</li>
                <li>• Status and priority management</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Calendar className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Follow-up Management</CardTitle>
              <CardDescription>
                Automated reminders and task management with due dates and priorities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Scheduled follow-ups</li>
                <li>• Priority-based organization</li>
                <li>• Overdue task alerts</li>
                <li>• Completion tracking</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <MessageSquare className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Communication History</CardTitle>
              <CardDescription>
                Complete timeline of all client interactions and communications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Email, call, and meeting logs</li>
                <li>• Interaction timeline</li>
                <li>• Communication summaries</li>
                <li>• Searchable history</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Executive Dashboard</CardTitle>
              <CardDescription>
                Real-time metrics and insights for executive decision making
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Client portfolio overview</li>
                <li>• Revenue pipeline tracking</li>
                <li>• Performance metrics</li>
                <li>• Activity summaries</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Building2 className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Enterprise Ready</CardTitle>
              <CardDescription>
                Built for enterprise environments with scalability and compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• PostgreSQL data storage</li>
                <li>• API-first architecture</li>
                <li>• Backup and recovery</li>
                <li>• 24/7 support</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-card border-t border-border">
        <div className="container mx-auto px-4 py-16 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
          <p className="text-muted-foreground mb-8">
            Join thousands of executives managing their client relationships with ClientConnect Pro
          </p>
          <Button size="lg" onClick={handleLogin} data-testid="button-start-now">
            Start Now with Enterprise SSO
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/50">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 ClientConnect Pro. Enterprise Client Relationship Management.</p>
        </div>
      </footer>
    </div>
  );
}
