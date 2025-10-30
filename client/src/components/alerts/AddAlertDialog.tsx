import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { AlertRule, InsertAlertRule } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";

interface AddAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (alert: InsertAlertRule) => Promise<void>;
  editingAlert?: AlertRule | null;
}

const CATEGORY_OPTIONS = [
  { value: "pm25", label: "PM2.5" },
  { value: "ozone", label: "Ozone" },
  { value: "pm10", label: "PM10" },
];

const SCHEDULE_OPTIONS = [
  { value: "morning", label: "Morning Only" },
  { value: "evening", label: "Evening Only" },
  { value: "both", label: "Morning & Evening" },
];

export function AddAlertDialog({
  open,
  onOpenChange,
  onSave,
  editingAlert,
}: AddAlertDialogProps) {
  const { userProfile } = useAuth();
  const [threshold, setThreshold] = useState(100);
  const [categories, setCategories] = useState<string[]>(["pm25", "ozone"]);
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [schedule, setSchedule] = useState<"morning" | "evening" | "both">("both");
  const [forecastLeadDays, setForecastLeadDays] = useState(0);
  const [saving, setSaving] = useState(false);

  // Initialize form with editing alert or defaults
  useEffect(() => {
    if (editingAlert) {
      setThreshold(editingAlert.threshold);
      setCategories(editingAlert.categories);
      setCity(editingAlert.locations[0]?.city || "");
      setZip(editingAlert.locations[0]?.zip || "");
      setSchedule(editingAlert.schedule);
      setForecastLeadDays(editingAlert.forecastLeadDays);
    } else {
      // Reset to defaults
      setThreshold(100);
      setCategories(["pm25", "ozone"]);
      setCity(userProfile?.defaultLocation?.city || "");
      setZip(userProfile?.defaultLocation?.zip || "");
      setSchedule("both");
      setForecastLeadDays(0);
    }
  }, [editingAlert, userProfile, open]);

  const toggleCategory = (category: string) => {
    setCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSave = async () => {
    if (categories.length === 0 || !city) {
      return; // At least one category and city required
    }

    setSaving(true);
    try {
      // Preserve existing locations when editing, or create new location array
      const locations = editingAlert
        ? editingAlert.locations.map((loc, index) =>
            // Only update first location, preserve others
            index === 0 ? { city, zip } : loc
          )
        : [{ city, zip }];

      const alertRule: InsertAlertRule = {
        threshold,
        categories: categories as ("pm25" | "ozone" | "pm10")[],
        locations,
        schedule,
        // Preserve enabled state when editing, default to true for new alerts
        enabled: editingAlert ? editingAlert.enabled : true,
        forecastLeadDays,
      };

      await onSave(alertRule);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save alert:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="dialog-add-alert">
        <DialogHeader>
          <DialogTitle>{editingAlert ? "Edit Alert Rule" : "Create Alert Rule"}</DialogTitle>
          <DialogDescription>
            Get notified when air quality reaches your threshold
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* AQI Threshold */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>AQI Threshold</Label>
              <span className="text-2xl font-mono font-medium text-primary">
                {threshold}
              </span>
            </div>
            <Slider
              value={[threshold]}
              onValueChange={(value) => setThreshold(value[0])}
              min={50}
              max={200}
              step={5}
              data-testid="slider-threshold"
            />
            <p className="text-xs text-muted-foreground">
              You'll be alerted when AQI reaches or exceeds this value
            </p>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <Label>Pollutant Categories</Label>
            <div className="space-y-2">
              {CATEGORY_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${option.value}`}
                    checked={categories.includes(option.value)}
                    onCheckedChange={() => toggleCategory(option.value)}
                    data-testid={`checkbox-category-${option.value}`}
                  />
                  <label
                    htmlFor={`category-${option.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
            {categories.length === 0 && (
              <p className="text-xs text-destructive">Select at least one category</p>
            )}
          </div>

          {/* Location */}
          <div className="space-y-3">
            <Label>Location</Label>
            <Input
              placeholder="City name"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              data-testid="input-city"
            />
            <Input
              placeholder="ZIP code (optional)"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              maxLength={5}
              data-testid="input-zip"
            />
          </div>

          {/* Schedule */}
          <div className="space-y-3">
            <Label>Notification Schedule</Label>
            <Select value={schedule} onValueChange={(value: any) => setSchedule(value)}>
              <SelectTrigger data-testid="select-schedule">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCHEDULE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Forecast Lead Days */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Forecast Alert</Label>
              <span className="text-sm text-muted-foreground">
                {forecastLeadDays === 0 ? "Today only" : "Tomorrow"}
              </span>
            </div>
            <Select
              value={forecastLeadDays.toString()}
              onValueChange={(value) => setForecastLeadDays(parseInt(value))}
            >
              <SelectTrigger data-testid="select-forecast-lead">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Current conditions only</SelectItem>
                <SelectItem value="1">Include tomorrow's forecast</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Alert for current conditions or tomorrow's forecast
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            data-testid="button-cancel-alert"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || categories.length === 0 || !city}
            data-testid="button-save-alert"
          >
            {saving ? "Saving..." : editingAlert ? "Update Rule" : "Create Rule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
