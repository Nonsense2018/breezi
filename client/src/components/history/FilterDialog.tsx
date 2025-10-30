import { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface LogFilters {
  dateFrom: Date | null;
  dateTo: Date | null;
  severities: string[];
  triggers: string[];
}

interface FilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: LogFilters;
  onApply: (filters: LogFilters) => void;
  onReset: () => void;
}

const SEVERITY_OPTIONS = ['none', 'mild', 'moderate', 'severe'];
const TRIGGER_OPTIONS = ['exercise', 'smoke', 'pollen', 'cold', 'dust', 'pet'];

export function FilterDialog({
  open,
  onOpenChange,
  filters,
  onApply,
  onReset,
}: FilterDialogProps) {
  const [localFilters, setLocalFilters] = useState<LogFilters>(filters);

  const handleApply = () => {
    onApply(localFilters);
    onOpenChange(false);
  };

  const handleReset = () => {
    const resetFilters: LogFilters = {
      dateFrom: null,
      dateTo: null,
      severities: [],
      triggers: [],
    };
    setLocalFilters(resetFilters);
    onReset();
    onOpenChange(false);
  };

  const toggleSeverity = (severity: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      severities: prev.severities.includes(severity)
        ? prev.severities.filter((s) => s !== severity)
        : [...prev.severities, severity],
    }));
  };

  const toggleTrigger = (trigger: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      triggers: prev.triggers.includes(trigger)
        ? prev.triggers.filter((t) => t !== trigger)
        : [...prev.triggers, trigger],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Filter Logs</DialogTitle>
          <DialogDescription>
            Filter your symptom logs by date range, severity, and triggers
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date Range */}
          <div className="space-y-3">
            <Label>Date Range</Label>
            <div className="flex gap-2 items-center">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "flex-1 justify-start text-left font-normal",
                      !localFilters.dateFrom && "text-muted-foreground"
                    )}
                    data-testid="button-date-from"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {localFilters.dateFrom ? format(localFilters.dateFrom, "MMM d, yyyy") : "From"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={localFilters.dateFrom || undefined}
                    onSelect={(date) => setLocalFilters((prev) => ({ ...prev, dateFrom: date || null }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <span className="text-muted-foreground">to</span>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "flex-1 justify-start text-left font-normal",
                      !localFilters.dateTo && "text-muted-foreground"
                    )}
                    data-testid="button-date-to"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {localFilters.dateTo ? format(localFilters.dateTo, "MMM d, yyyy") : "To"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={localFilters.dateTo || undefined}
                    onSelect={(date) => setLocalFilters((prev) => ({ ...prev, dateTo: date || null }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Severity */}
          <div className="space-y-3">
            <Label>Severity Levels</Label>
            <div className="grid grid-cols-2 gap-3">
              {SEVERITY_OPTIONS.map((severity) => (
                <div key={severity} className="flex items-center space-x-2">
                  <Checkbox
                    id={`severity-${severity}`}
                    checked={localFilters.severities.includes(severity)}
                    onCheckedChange={() => toggleSeverity(severity)}
                    data-testid={`checkbox-severity-${severity}`}
                  />
                  <label
                    htmlFor={`severity-${severity}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize cursor-pointer"
                  >
                    {severity}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Triggers */}
          <div className="space-y-3">
            <Label>Triggers</Label>
            <div className="grid grid-cols-2 gap-3">
              {TRIGGER_OPTIONS.map((trigger) => (
                <div key={trigger} className="flex items-center space-x-2">
                  <Checkbox
                    id={`trigger-${trigger}`}
                    checked={localFilters.triggers.includes(trigger)}
                    onCheckedChange={() => toggleTrigger(trigger)}
                    data-testid={`checkbox-trigger-${trigger}`}
                  />
                  <label
                    htmlFor={`trigger-${trigger}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize cursor-pointer"
                  >
                    {trigger}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-filters">
            Reset
          </Button>
          <Button onClick={handleApply} data-testid="button-apply-filters">
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
