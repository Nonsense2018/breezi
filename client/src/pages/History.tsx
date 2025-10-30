import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogs } from "@/hooks/useLogs";
import AchievementBadges from "@/components/achievements/AchievementBadges";
import RiskScoreCard from "@/components/analytics/RiskScoreCard";
import { analyzeRisk } from "@/lib/riskAnalysis";
import { useCurrentAqi } from "@/hooks/useAqi";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { FilterDialog, type LogFilters } from "@/components/history/FilterDialog";
import { Download, Calendar, Filter, MoreVertical, Trash2 } from "lucide-react";
import { format, isAfter, isBefore, startOfDay, endOfDay } from "date-fns";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useState, useMemo } from "react";

export default function History() {
  const { logs, loading, deleteLog } = useLogs();
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logToDelete, setLogToDelete] = useState<string | null>(null);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [filters, setFilters] = useState<LogFilters>({
    dateFrom: null,
    dateTo: null,
    severities: [],
    triggers: [],
  });
  
  const { data: aqiData } = useCurrentAqi(
    userProfile?.defaultLocation?.lat,
    userProfile?.defaultLocation?.lng
  );

  // Apply filters to logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Date filter
      if (filters.dateFrom && isBefore(new Date(log.timestamp), startOfDay(filters.dateFrom))) {
        return false;
      }
      if (filters.dateTo && isAfter(new Date(log.timestamp), endOfDay(filters.dateTo))) {
        return false;
      }

      // Severity filter
      if (filters.severities.length > 0 && !filters.severities.includes(log.severity)) {
        return false;
      }

      // Trigger filter
      if (filters.triggers.length > 0) {
        const hasMatchingTrigger = filters.triggers.some((trigger) => 
          log.triggers.includes(trigger as "exercise" | "smoke" | "pollen" | "cold" | "dust" | "pet")
        );
        if (!hasMatchingTrigger) return false;
      }

      return true;
    });
  }, [logs, filters]);
  
  const riskAnalysis = analyzeRisk(filteredLogs, aqiData?.aqi);

  const hasActiveFilters = 
    filters.dateFrom !== null ||
    filters.dateTo !== null ||
    filters.severities.length > 0 ||
    filters.triggers.length > 0;

  const handleDeleteClick = (logId: string) => {
    setLogToDelete(logId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!logToDelete) return;
    
    try {
      await deleteLog(logToDelete);
      toast({
        title: "Log deleted",
        description: "Your symptom log has been removed.",
      });
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "Could not delete log. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setLogToDelete(null);
    }
  };

  const severityColors = {
    none: "#22c55e",
    mild: "#eab308",
    moderate: "#f97316",
    severe: "#ef4444",
  };

  // Chart data calculations (using filtered logs)
  const severityData = filteredLogs.reduce((acc, log) => {
    const date = format(new Date(log.timestamp), "MMM d");
    const existing = acc.find(item => item.date === date);
    const severityValue = { none: 0, mild: 1, moderate: 2, severe: 3 }[log.severity];
    
    if (existing) {
      existing.count++;
      existing.avgSeverity = (existing.avgSeverity * (existing.count - 1) + severityValue) / existing.count;
    } else {
      acc.push({ date, avgSeverity: severityValue, count: 1 });
    }
    return acc;
  }, [] as Array<{ date: string; avgSeverity: number; count: number }>);

  const aqiBucketData = filteredLogs.reduce((acc, log) => {
    if (!log.aqi) return acc;
    const bucket = Math.floor(log.aqi / 50) * 50;
    const key = `${bucket}-${bucket + 49}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const aqiChartData = Object.entries(aqiBucketData).map(([range, count]) => ({
    range,
    count,
  }));

  const inhalerData = [
    { name: "Used", value: filteredLogs.filter(log => log.inhalerUsed).length },
    { name: "Not Used", value: filteredLogs.filter(log => !log.inhalerUsed).length },
  ];

  const COLORS = ['#3b82f6', '#94a3b8'];

  const downloadCSV = () => {
    const headers = ["Date", "Severity", "Symptoms", "Inhaler Used", "Puffs", "Triggers", "AQI", "Notes"];
    const rows = filteredLogs.map(log => [
      format(new Date(log.timestamp), "yyyy-MM-dd HH:mm"),
      log.severity,
      log.symptoms.join("; "),
      log.inhalerUsed ? "Yes" : "No",
      log.puffs || "",
      log.triggers.join("; "),
      log.aqi || "",
      log.note || "",
    ]);

    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `breezi-logs-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="History & Insights" showBack />

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Header Actions */}
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1" 
            onClick={() => setFilterDialogOpen(true)}
            data-testid="button-filter"
          >
            <Filter className="w-4 h-4 mr-2" />
            {hasActiveFilters ? "Filters Active" : "Filter"}
          </Button>
          <Button variant="outline" className="flex-1" onClick={downloadCSV} data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Charts */}
        <Tabs defaultValue="risk" className="w-full">
          <TabsList className="grid w-full grid-cols-5 text-xs">
            <TabsTrigger value="risk">Risk</TabsTrigger>
            <TabsTrigger value="severity">Severity</TabsTrigger>
            <TabsTrigger value="aqi">AQI</TabsTrigger>
            <TabsTrigger value="inhaler">Inhaler</TabsTrigger>
            <TabsTrigger value="achievements">Badges</TabsTrigger>
          </TabsList>

          <TabsContent value="risk">
            <RiskScoreCard analysis={riskAnalysis} />
          </TabsContent>

          <TabsContent value="severity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Severity Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                {severityData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={severityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis domain={[0, 3]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip />
                      <Line type="monotone" dataKey="avgSeverity" stroke="hsl(var(--primary))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="aqi" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Logs by AQI Range</CardTitle>
              </CardHeader>
              <CardContent>
                {aqiChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={aqiChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="range" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--primary))" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inhaler" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Inhaler Usage</CardTitle>
              </CardHeader>
              <CardContent>
                {inhalerData.some(d => d.value > 0) ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={inhalerData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {inhalerData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements">
            <AchievementBadges logs={logs} />
          </TabsContent>
        </Tabs>

        {/* Log Entries */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1">
            {hasActiveFilters ? `Filtered Entries (${filteredLogs.length})` : "Recent Entries"}
          </h3>
          {loading ? (
            <Card className="h-32 animate-pulse bg-muted" />
          ) : filteredLogs.length > 0 ? (
            filteredLogs.slice(0, 10).map((log) => (
              <Card key={log.id} className="p-4" data-testid={`log-entry-${log.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <Badge
                      style={{
                        backgroundColor: severityColors[log.severity],
                        color: "white",
                      }}
                    >
                      {log.severity}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(log.timestamp), "MMM d, h:mm a")}
                    </span>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        aria-label="Log entry actions"
                        title="Log entry actions"
                        data-testid={`button-log-menu-${log.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleDeleteClick(log.id)}
                        className="text-destructive"
                        data-testid={`button-delete-${log.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {log.symptoms.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {log.symptoms.map((symptom) => (
                      <Badge key={symptom} variant="outline" className="text-xs capitalize">
                        {symptom}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {log.aqi && <span>AQI: {log.aqi}</span>}
                  {log.inhalerUsed && <span>Inhaler: {log.puffs || 0} puffs</span>}
                </div>

                {log.note && (
                  <p className="mt-2 text-sm text-muted-foreground">{log.note}</p>
                )}
              </Card>
            ))
          ) : (
            <Card className="p-8 text-center">
              <Filter className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-40" />
              <p className="text-muted-foreground mb-2">
                {hasActiveFilters 
                  ? "No logs match your filters" 
                  : "No logs yet. Start tracking your symptoms!"}
              </p>
              {hasActiveFilters && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setFilters({ dateFrom: null, dateTo: null, severities: [], triggers: [] })}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>

      <FilterDialog
        open={filterDialogOpen}
        onOpenChange={setFilterDialogOpen}
        filters={filters}
        onApply={setFilters}
        onReset={() => setFilters({ dateFrom: null, dateTo: null, severities: [], triggers: [] })}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete log entry?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your symptom log entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </div>
  );
}
