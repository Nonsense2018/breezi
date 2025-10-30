import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { getToken } from "firebase/messaging";
import { deleteUser } from "firebase/auth";
import { doc, deleteDoc, collection, getDocs } from "firebase/firestore";
import { messaging } from "@/lib/firebase";
import { db, auth } from "@/lib/firebase";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useLogs } from "@/hooks/useLogs";
import { User, MapPin, Bell, Accessibility, Shield, LogOut, Trash2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { user, userProfile, signOut, updateUserProfile } = useAuth();
  const { logs } = useLogs();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [textScale, setTextScale] = useState(userProfile?.a11yTextScale || 1.0);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Check if push notifications are enabled
  useEffect(() => {
    if ('Notification' in window) {
      setPushEnabled(Notification.permission === 'granted');
    }
  }, []);

  const handlePushToggle = async (enabled: boolean) => {
    if (enabled) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted' && messaging) {
          const token = await getToken(messaging, {
            vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
          });
          
          if (token) {
            await updateUserProfile({ fcmToken: token });
            setPushEnabled(true);
            toast({
              title: "Notifications enabled",
              description: "You'll receive push notifications for alerts.",
            });
          }
        } else {
          setPushEnabled(false);
          toast({
            title: "Permission denied",
            description: "Please allow notifications in your browser settings.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("FCM token error:", error);
        setPushEnabled(false);
        toast({
          title: "Failed to enable notifications",
          description: "Could not register for push notifications.",
          variant: "destructive",
        });
      }
    } else {
      await updateUserProfile({ fcmToken: undefined });
      setPushEnabled(false);
      toast({
        title: "Notifications disabled",
        description: "You won't receive push notifications.",
      });
    }
  };

  const handleExportData = () => {
    try {
      const exportData = {
        profile: {
          displayName: userProfile?.displayName,
          email: user?.email,
          defaultLocation: userProfile?.defaultLocation,
          units: userProfile?.units,
          thresholdAqi: userProfile?.thresholdAqi,
        },
        logs: logs.map(log => ({
          timestamp: log.timestamp.toISOString(),
          severity: log.severity,
          symptoms: log.symptoms,
          triggers: log.triggers,
          inhalerUsed: log.inhalerUsed,
          puffs: log.puffs,
          aqi: log.aqi,
          pollutant: log.pollutant,
          pollenIndex: log.pollenIndex,
          city: log.city,
          zip: log.zip,
          note: log.note,
        })),
        exportDate: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `breezi-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Data exported",
        description: `Downloaded ${logs.length} log entries.`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Could not export your data.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    setDeleting(true);
    try {
      // Delete all user data from Firestore
      const userDocRef = doc(db, "users", user.uid);
      
      // Delete logs collection
      const logsRef = collection(db, "logs", user.uid, "entries");
      const logsSnapshot = await getDocs(logsRef);
      await Promise.all(logsSnapshot.docs.map(doc => deleteDoc(doc.ref)));
      
      // Delete alerts collection
      const alertsRef = collection(db, "alerts", user.uid, "rules");
      const alertsSnapshot = await getDocs(alertsRef);
      await Promise.all(alertsSnapshot.docs.map(doc => deleteDoc(doc.ref)));
      
      // Delete user profile
      await deleteDoc(userDocRef);
      
      // Delete Firebase Auth account
      if (auth.currentUser) {
        await deleteUser(auth.currentUser);
      }

      toast({
        title: "Account deleted",
        description: "Your account and all data have been permanently deleted.",
      });

      setLocation("/signin");
    } catch (error: any) {
      console.error("Account deletion error:", error);
      setDeleting(false);
      
      // Check if re-authentication is required
      if (error.code === 'auth/requires-recent-login') {
        toast({
          title: "Re-authentication required",
          description: "For security, please sign out and sign back in, then try deleting your account again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Deletion failed",
          description: "Could not delete your account. Please try again or contact support.",
          variant: "destructive",
        });
      }
    }
  };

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
                <Switch
                  checked={pushEnabled}
                  onCheckedChange={handlePushToggle}
                  data-testid="switch-push-notifications"
                />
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
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleExportData}
              data-testid="button-export-data"
            >
              <Download className="w-4 h-4 mr-2" />
              Download My Data
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-destructive hover:text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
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

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your account, all symptom logs, alert rules, and personal data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} data-testid="button-cancel-delete-account">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-account"
            >
              {deleting ? "Deleting..." : "Delete Account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </div>
  );
}
