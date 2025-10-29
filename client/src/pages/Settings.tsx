import { useState } from "react";
import { useLocation } from "wouter";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { User, MapPin, Bell, Accessibility, Shield, LogOut, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { user, userProfile, signOut, updateUserProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [textScale, setTextScale] = useState(userProfile?.a11yTextScale || 1.0);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You've been signed out successfully.",
      });
      setLocation("/signin");
    } catch (error) {
      toast({
        title: "Sign out failed",
        description: "Could not sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTextScaleChange = async (value: number[]) => {
    const scale = value[0];
    setTextScale(scale);
    
    try {
      await updateUserProfile({ a11yTextScale: scale });
      document.documentElement.style.fontSize = `${scale * 16}px`;
    } catch (error) {
      console.error("Failed to update text scale:", error);
    }
  };

  const handleUnitsToggle = async () => {
    const newUnits = userProfile?.units === "F" ? "C" : "F";
    try {
      await updateUserProfile({ units: newUnits });
      toast({
        title: "Units updated",
        description: `Temperature will now display in °${newUnits}`,
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Could not update temperature units.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Settings" showBack />

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Profile Section */}
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {userProfile?.displayName ? getInitials(userProfile.displayName) : "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="font-medium text-foreground text-lg">
                {userProfile?.displayName || "User"}
              </div>
              <div className="text-sm text-muted-foreground">
                {user?.email}
              </div>
            </div>
          </div>
        </Card>

        {/* Location Settings */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Location
          </h3>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="font-medium text-foreground mb-1">Default Location</div>
                <div className="text-sm text-muted-foreground">
                  {userProfile?.defaultLocation?.city || "Not set"}
                </div>
              </div>
              <Button variant="outline" size="sm" data-testid="button-change-location">
                Change
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-foreground mb-1">Temperature Units</div>
                <div className="text-sm text-muted-foreground">
                  {userProfile?.units === "F" ? "Fahrenheit (°F)" : "Celsius (°C)"}
                </div>
              </div>
              <Switch
                checked={userProfile?.units === "F"}
                onCheckedChange={handleUnitsToggle}
                data-testid="switch-temperature-units"
              />
            </div>
          </Card>
        </div>

        {/* Notifications Settings */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1 flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </h3>
          <Card className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground mb-1">Push Notifications</div>
                  <div className="text-sm text-muted-foreground">
                    Receive AQI alerts
                  </div>
                </div>
                <Switch defaultChecked data-testid="switch-push-notifications" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground mb-1">Daily Reminders</div>
                  <div className="text-sm text-muted-foreground">
                    Log your symptoms daily
                  </div>
                </div>
                <Switch data-testid="switch-daily-reminders" />
              </div>
            </div>
          </Card>
        </div>

        {/* Accessibility Settings */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1 flex items-center gap-2">
            <Accessibility className="w-4 h-4" />
            Accessibility
          </h3>
          <Card className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground mb-1">Dark Mode</div>
                  <div className="text-sm text-muted-foreground">
                    Use dark color scheme
                  </div>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                  data-testid="switch-dark-mode"
                />
              </div>

              <div className="space-y-3">
                <div className="font-medium text-foreground">Text Size</div>
                <div className="text-center text-sm text-muted-foreground mb-2">
                  {Math.round(textScale * 100)}%
                </div>
                <Slider
                  value={[textScale]}
                  onValueChange={handleTextScaleChange}
                  min={0.8}
                  max={1.5}
                  step={0.1}
                  data-testid="slider-text-size"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Small</span>
                  <span>Large</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Data & Privacy */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Data & Privacy
          </h3>
          <Card className="p-4 space-y-3">
            <Button variant="outline" className="w-full justify-start" data-testid="button-export-data">
              Download My Data
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-destructive hover:text-destructive"
              data-testid="button-delete-account"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </Card>
        </div>

        {/* Sign Out */}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleSignOut}
          data-testid="button-signout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>

        {/* App Info */}
        <div className="text-center text-sm text-muted-foreground pt-4">
          Breezi v1.0.0
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
