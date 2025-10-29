import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Flame, Target, Calendar, Star, Award } from "lucide-react";
import type { LogEntry } from "@shared/schema";
import { differenceInDays, startOfDay } from "date-fns";

interface AchievementBadgesProps {
  logs: LogEntry[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  earned: boolean;
  progress?: number;
  target?: number;
}

export default function AchievementBadges({ logs }: AchievementBadgesProps) {
  const calculateStreak = (): number => {
    if (logs.length === 0) return 0;

    // Group logs by calendar day to avoid double-counting
    const daySet = new Set<string>();
    logs.forEach(log => {
      const dayKey = startOfDay(new Date(log.timestamp)).toISOString();
      daySet.add(dayKey);
    });

    const uniqueDays = Array.from(daySet)
      .map(day => new Date(day))
      .sort((a, b) => b.getTime() - a.getTime());

    if (uniqueDays.length === 0) return 0;

    let streak = 0;
    const today = startOfDay(new Date());
    let checkDate = today;

    for (let i = 0; i < uniqueDays.length; i++) {
      const logDate = startOfDay(uniqueDays[i]);
      const daysDiff = differenceInDays(checkDate, logDate);

      if (daysDiff === 0) {
        streak++;
      } else if (daysDiff === 1) {
        streak++;
        checkDate = logDate;
      } else {
        break;
      }
    }

    return streak;
  };

  const currentStreak = calculateStreak();
  const totalLogs = logs.length;
  const daysWithLogs = new Set(logs.map(log => 
    startOfDay(new Date(log.timestamp)).toISOString()
  )).size;

  const achievements: Achievement[] = [
    {
      id: "first-log",
      title: "Getting Started",
      description: "Log your first symptom",
      icon: Star,
      earned: totalLogs >= 1,
    },
    {
      id: "week-streak",
      title: "Week Warrior",
      description: "Log symptoms for 7 days in a row",
      icon: Flame,
      earned: currentStreak >= 7,
      progress: currentStreak,
      target: 7,
    },
    {
      id: "month-streak",
      title: "Monthly Champion",
      description: "Log symptoms for 30 days in a row",
      icon: Trophy,
      earned: currentStreak >= 30,
      progress: currentStreak,
      target: 30,
    },
    {
      id: "ten-logs",
      title: "Dedicated Tracker",
      description: "Record 10 symptom logs",
      icon: Target,
      earned: totalLogs >= 10,
      progress: totalLogs,
      target: 10,
    },
    {
      id: "fifty-logs",
      title: "Health Champion",
      description: "Record 50 symptom logs",
      icon: Award,
      earned: totalLogs >= 50,
      progress: totalLogs,
      target: 50,
    },
    {
      id: "month-consistent",
      title: "Consistency Pro",
      description: "Log at least 20 different days",
      icon: Calendar,
      earned: daysWithLogs >= 20,
      progress: daysWithLogs,
      target: 20,
    },
  ];

  const earnedCount = achievements.filter(a => a.earned).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Achievements</CardTitle>
          <Badge variant="secondary">
            {earnedCount} / {achievements.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Current Streak Highlight */}
        {currentStreak > 0 && (
          <div className="p-4 rounded-lg bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20">
            <div className="flex items-center gap-3">
              <Flame className="w-8 h-8 text-orange-500" />
              <div>
                <div className="text-2xl font-mono font-medium text-foreground">
                  {currentStreak} day{currentStreak !== 1 ? "s" : ""}
                </div>
                <div className="text-xs text-muted-foreground">Current Streak</div>
              </div>
            </div>
          </div>
        )}

        {/* Achievement Grid */}
        <div className="grid grid-cols-2 gap-3">
          {achievements.map((achievement) => {
            const Icon = achievement.icon;
            return (
              <div
                key={achievement.id}
                className={`p-3 rounded-lg border ${
                  achievement.earned
                    ? "bg-primary/5 border-primary/20"
                    : "bg-muted/30 border-muted opacity-60"
                }`}
                data-testid={`achievement-${achievement.id}`}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      achievement.earned
                        ? "bg-primary/20"
                        : "bg-muted"
                    }`}
                  >
                    <Icon
                      className={`w-6 h-6 ${
                        achievement.earned ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-foreground">
                      {achievement.title}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {achievement.description}
                    </div>
                    {achievement.target && !achievement.earned && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {achievement.progress || 0} / {achievement.target}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
