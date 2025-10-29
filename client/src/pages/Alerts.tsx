import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAlerts } from "@/hooks/useAlerts";
import { Plus, Bell, MapPin, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Alerts() {
  const { toast } = useToast();
  const { alerts: rules, loading, updateAlert } = useAlerts();

  const toggleRule = async (ruleId: string, enabled: boolean) => {
    try {
      await updateAlert(ruleId, { enabled });

      toast({
        title: enabled ? "Alert enabled" : "Alert disabled",
        description: enabled ? "You'll receive notifications for this alert." : "Notifications disabled for this alert.",
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Could not update alert rule.",
        variant: "destructive",
      });
    }
  };

  const sendTestNotification = async () => {
    try {
      const response = await fetch("/api/alerts/test", {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to send test notification");

      toast({
        title: "Test notification sent",
        description: "Check your notifications!",
      });
    } catch (error) {
      toast({
        title: "Test failed",
        description: "Could not send test notification.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Air Quality Alerts" showBack />

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Test Notification */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-medium text-foreground">Test Notifications</div>
                <div className="text-sm text-muted-foreground">Make sure alerts are working</div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={sendTestNotification}
              data-testid="button-test-notification"
            >
              Send Test
            </Button>
          </div>
        </Card>

        {/* Alert Rules */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-medium text-foreground">Your Alert Rules</h3>
            <Button variant="outline" size="sm" data-testid="button-add-alert">
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </div>

          {loading ? (
            <Card className="h-32 animate-pulse bg-muted" />
          ) : rules.length > 0 ? (
            rules.map((rule) => (
              <Card key={rule.id} className="p-4" data-testid={`alert-rule-${rule.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-2xl font-mono font-medium text-primary">
                        {rule.threshold}
                      </div>
                      <span className="text-sm text-muted-foreground">AQI threshold</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      {rule.categories.map((category) => (
                        <Badge key={category} variant="secondary" className="text-xs uppercase">
                          {category}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Switch
                    checked={rule.enabled}
                    onCheckedChange={(checked) => toggleRule(rule.id, checked)}
                    data-testid={`switch-alert-${rule.id}`}
                  />
                </div>

                <div className="space-y-2 text-sm">
                  {rule.locations.length > 0 && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{rule.locations.map(l => l.city).join(", ")}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span className="capitalize">{rule.schedule} notifications</span>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-8 text-center">
              <Bell className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
              <p className="text-muted-foreground mb-4">No alert rules yet</p>
              <Button variant="outline" data-testid="button-create-first-alert">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Alert
              </Button>
            </Card>
          )}
        </div>

        {/* Info Card */}
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground leading-relaxed">
              Alert rules check air quality automatically and send you notifications when conditions match your criteria.
            </div>
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
