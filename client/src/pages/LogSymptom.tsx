import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLogEntrySchema, type InsertLogEntry } from "@shared/schema";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useLogs } from "@/hooks/useLogs";
import { useCurrentAqi } from "@/hooks/useAqi";
import { useCurrentPollen } from "@/hooks/usePollen";
import { useAuth } from "@/contexts/AuthContext";
import { X, MapPin, Wind } from "lucide-react";

const SEVERITY_LABELS = ["None", "Mild", "Moderate", "Severe"];
const SYMPTOMS = ["cough", "wheeze", "tightness", "shortness"] as const;
const TRIGGERS = ["exercise", "smoke", "pollen", "cold", "dust", "pet"] as const;

export default function LogSymptom() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { addLog } = useLogs();
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [severityIndex, setSeverityIndex] = useState(0);

  // Fetch current AQI and pollen data to auto-attach
  const { data: aqiData } = useCurrentAqi(
    userProfile?.defaultLocation?.lat,
    userProfile?.defaultLocation?.lng
  );
  const { data: pollenData } = useCurrentPollen(
    userProfile?.defaultLocation?.lat,
    userProfile?.defaultLocation?.lng
  );

  const form = useForm<InsertLogEntry>({
    resolver: zodResolver(insertLogEntrySchema),
    defaultValues: {
      timestamp: new Date(),
      severity: "none",
      symptoms: [],
      inhalerUsed: false,
      triggers: [],
      note: "",
    },
  });

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers(prev =>
      prev.includes(trigger)
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const onSubmit = async (data: InsertLogEntry) => {
    setLoading(true);
    try {
      const severityMap = ["none", "mild", "moderate", "severe"] as const;
      
      // Auto-attach current AQI, pollutant, city, and pollen data
      const entry: InsertLogEntry = {
        ...data,
        severity: severityMap[severityIndex],
        symptoms: selectedSymptoms as any,
        triggers: selectedTriggers as any,
        timestamp: new Date(),
        // Auto-attached environmental data
        aqi: aqiData?.aqi,
        pollutant: aqiData?.pollutant,
        city: aqiData?.city || userProfile?.defaultLocation?.city,
        zip: userProfile?.defaultLocation?.zip,
        pollenIndex: pollenData?.index,
      };

      await addLog(entry);

      toast({
        title: "Log saved",
        description: "Your symptom log has been recorded with current air quality data.",
      });

      setLocation("/history");
    } catch (error) {
      toast({
        title: "Failed to save",
        description: "Could not save your log. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Log Symptoms" showBack />

      <div className="max-w-md mx-auto p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Severity Slider */}
            <Card className="p-6 space-y-4">
              <FormLabel>How are you feeling?</FormLabel>
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-3xl font-medium text-primary mb-2">
                    {SEVERITY_LABELS[severityIndex]}
                  </div>
                </div>
                <Slider
                  value={[severityIndex]}
                  onValueChange={(values) => setSeverityIndex(values[0])}
                  min={0}
                  max={3}
                  step={1}
                  data-testid="slider-severity"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  {SEVERITY_LABELS.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              </div>
            </Card>

            {/* Symptoms */}
            <Card className="p-6 space-y-4">
              <FormLabel>Symptoms</FormLabel>
              <div className="flex flex-wrap gap-2">
                {SYMPTOMS.map((symptom) => (
                  <Badge
                    key={symptom}
                    variant={selectedSymptoms.includes(symptom) ? "default" : "outline"}
                    className="cursor-pointer hover-elevate active-elevate-2 px-4 py-2 text-sm capitalize"
                    onClick={() => toggleSymptom(symptom)}
                    data-testid={`badge-symptom-${symptom}`}
                  >
                    {symptom}
                    {selectedSymptoms.includes(symptom) && (
                      <X className="w-3 h-3 ml-2" />
                    )}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Inhaler */}
            <Card className="p-6 space-y-4">
              <FormField
                control={form.control}
                name="inhalerUsed"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel className="mb-0">Used inhaler?</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-inhaler"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {form.watch("inhalerUsed") && (
                <FormField
                  control={form.control}
                  name="puffs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of puffs</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => field.onChange(Math.max(0, (field.value || 0) - 1))}
                            data-testid="button-puffs-decrease"
                          >
                            -
                          </Button>
                          <div className="text-2xl font-medium w-12 text-center">
                            {field.value || 0}
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => field.onChange((field.value || 0) + 1)}
                            data-testid="button-puffs-increase"
                          >
                            +
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </Card>

            {/* Triggers */}
            <Card className="p-6 space-y-4">
              <FormLabel>Possible triggers</FormLabel>
              <div className="flex flex-wrap gap-2">
                {TRIGGERS.map((trigger) => (
                  <Badge
                    key={trigger}
                    variant={selectedTriggers.includes(trigger) ? "default" : "outline"}
                    className="cursor-pointer hover-elevate active-elevate-2 px-4 py-2 text-sm capitalize"
                    onClick={() => toggleTrigger(trigger)}
                    data-testid={`badge-trigger-${trigger}`}
                  >
                    {trigger}
                    {selectedTriggers.includes(trigger) && (
                      <X className="w-3 h-3 ml-2" />
                    )}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Notes */}
            <Card className="p-6 space-y-4">
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Any other details..."
                        className="min-h-32 resize-none"
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Auto-attached Environmental Data (readonly) */}
            {(aqiData || pollenData || userProfile?.defaultLocation) && (
              <Card className="p-6 space-y-3 bg-muted/30">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Wind className="w-4 h-4" />
                  <span>Environmental data (auto-attached)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {aqiData && (
                    <>
                      <Badge variant="secondary" data-testid="badge-aqi-attached">
                        AQI: {aqiData.aqi}
                      </Badge>
                      {aqiData.pollutant && (
                        <Badge variant="secondary" data-testid="badge-pollutant-attached">
                          {aqiData.pollutant}
                        </Badge>
                      )}
                    </>
                  )}
                  {(aqiData?.city || userProfile?.defaultLocation?.city) && (
                    <Badge variant="secondary" data-testid="badge-city-attached">
                      <MapPin className="w-3 h-3 mr-1" />
                      {aqiData?.city || userProfile?.defaultLocation?.city}
                    </Badge>
                  )}
                  {pollenData && (
                    <Badge variant="secondary" data-testid="badge-pollen-attached">
                      Pollen: {pollenData.index}/12
                    </Badge>
                  )}
                </div>
              </Card>
            )}

            {/* Submit */}
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="button-save-log"
            >
              {loading ? "Saving..." : "Save Log"}
            </Button>
          </form>
        </Form>
      </div>

      <BottomNav />
    </div>
  );
}
