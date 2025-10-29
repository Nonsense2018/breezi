import type { LogEntry } from "@shared/schema";

export interface RiskAnalysis {
  overallRisk: "low" | "moderate" | "high" | "very_high";
  riskScore: number; // 0-100
  insights: string[];
  recommendations: string[];
  triggers: {
    name: string;
    frequency: number;
    severity: number;
  }[];
  aqiCorrelation: {
    threshold: number;
    symptomsAbove: number;
    symptomsBelow: number;
  };
}

export function analyzeRisk(logs: LogEntry[], currentAqi?: number): RiskAnalysis {
  if (logs.length === 0) {
    return {
      overallRisk: "low",
      riskScore: 0,
      insights: ["No symptom data available yet. Start logging to get personalized insights."],
      recommendations: ["Begin tracking your symptoms daily to establish a baseline."],
      triggers: [],
      aqiCorrelation: { threshold: 100, symptomsAbove: 0, symptomsBelow: 0 },
    };
  }

  // Calculate severity metrics
  const severityScores = { none: 0, mild: 1, moderate: 2, severe: 3 };
  const avgSeverity = logs.reduce((sum, log) => sum + severityScores[log.severity], 0) / logs.length;
  
  // Analyze recent trend using calendar days (not just entries)
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  
  const last7Days = logs.filter(log => new Date(log.timestamp) >= sevenDaysAgo);
  const prev7Days = logs.filter(log => {
    const logDate = new Date(log.timestamp);
    return logDate >= fourteenDaysAgo && logDate < sevenDaysAgo;
  });
  
  const recentAvgSeverity = last7Days.length > 0 
    ? last7Days.reduce((sum, log) => sum + severityScores[log.severity], 0) / last7Days.length
    : 0;
  const prevAvgSeverity = prev7Days.length > 0
    ? prev7Days.reduce((sum, log) => sum + severityScores[log.severity], 0) / prev7Days.length
    : 0;

  // Analyze trigger patterns
  const triggerCounts: Record<string, { count: number; totalSeverity: number }> = {};
  logs.forEach(log => {
    log.triggers.forEach(trigger => {
      if (!triggerCounts[trigger]) {
        triggerCounts[trigger] = { count: 0, totalSeverity: 0 };
      }
      triggerCounts[trigger].count++;
      triggerCounts[trigger].totalSeverity += severityScores[log.severity];
    });
  });

  const triggers = Object.entries(triggerCounts)
    .map(([name, data]) => ({
      name,
      frequency: data.count,
      severity: data.totalSeverity / data.count,
    }))
    .sort((a, b) => b.frequency - a.frequency);

  // Analyze AQI correlation (only use logs with valid AQI data)
  const logsWithAqi = logs.filter(log => log.aqi !== undefined && log.aqi !== null && log.aqi > 0);
  const aqiThreshold = 100; // Standard sensitive group threshold
  const symptomsAboveThreshold = logsWithAqi.filter(
    log => log.aqi! > aqiThreshold && log.severity !== "none"
  ).length;
  const symptomsAtOrBelowThreshold = logsWithAqi.filter(
    log => log.aqi! <= aqiThreshold && log.severity !== "none"
  ).length;

  // Calculate risk score (0-100)
  let riskScore = 0;
  
  // Base score from average severity (0-30 points)
  riskScore += avgSeverity * 10;
  
  // Recent trend adjustment (0-20 points)
  const trendIncrease = recentAvgSeverity - prevAvgSeverity;
  if (trendIncrease > 0.5) riskScore += 20;
  else if (trendIncrease > 0) riskScore += 10;
  
  // Inhaler usage frequency (0-15 points) - only count if we have enough data
  const inhalerUsageRate = logs.length >= 3 
    ? logs.filter(log => log.inhalerUsed).length / logs.length
    : 0;
  if (logs.length >= 3) {
    riskScore += inhalerUsageRate * 15;
  }
  
  // Current AQI impact (0-20 points)
  if (currentAqi) {
    if (currentAqi > 150) riskScore += 20;
    else if (currentAqi > 100) riskScore += 10;
    else if (currentAqi > 50) riskScore += 5;
  }
  
  // Severe episodes in last 7 days (0-15 points)
  const recentSevereCount = last7Days.filter(log => log.severity === "severe").length;
  riskScore += Math.min(recentSevereCount * 5, 15);
  
  riskScore = Math.min(Math.round(riskScore), 100);

  // Determine overall risk level
  let overallRisk: RiskAnalysis["overallRisk"];
  if (riskScore < 25) overallRisk = "low";
  else if (riskScore < 50) overallRisk = "moderate";
  else if (riskScore < 75) overallRisk = "high";
  else overallRisk = "very_high";

  // Generate insights
  const insights: string[] = [];
  
  if (trendIncrease > 0.5) {
    insights.push("Your symptoms have worsened significantly in the past week.");
  } else if (trendIncrease < -0.5) {
    insights.push("Your symptoms have improved noticeably in the past week.");
  }

  if (symptomsAboveThreshold > symptomsAtOrBelowThreshold * 1.5) {
    insights.push(`You experience ${Math.round((symptomsAboveThreshold / (symptomsAboveThreshold + symptomsAtOrBelowThreshold)) * 100)}% more symptoms when AQI is above ${aqiThreshold}.`);
  }

  if (triggers.length > 0 && triggers[0].frequency >= 3) {
    insights.push(`${triggers[0].name.charAt(0).toUpperCase() + triggers[0].name.slice(1)} is your most common trigger (${triggers[0].frequency} times).`);
  }

  if (inhalerUsageRate > 0.5) {
    insights.push(`You use your inhaler in ${Math.round(inhalerUsageRate * 100)}% of logged episodes.`);
  }

  const recentSevereRate = last7Days.filter(log => log.severity === "severe" || log.severity === "moderate").length / Math.max(last7Days.length, 1);
  if (recentSevereRate > 0.4) {
    insights.push("More than 40% of your recent episodes were moderate to severe.");
  }

  if (insights.length === 0) {
    insights.push("Your asthma appears well-controlled based on your logged symptoms.");
  }

  // Generate recommendations
  const recommendations: string[] = [];

  if (currentAqi && currentAqi > 100) {
    recommendations.push("Current AQI is elevated. Consider staying indoors and limiting physical activity.");
  }

  if (recentSevereCount >= 2) {
    recommendations.push("You've had multiple severe episodes recently. Consult your healthcare provider.");
  }

  if (inhalerUsageRate > 0.6) {
    recommendations.push("Frequent inhaler use detected. Discuss with your doctor about adjusting your controller medication.");
  }

  if (triggers.length > 0) {
    const topTrigger = triggers[0].name;
    if (topTrigger === "pollen") {
      recommendations.push("Check pollen forecasts and consider staying indoors on high pollen days.");
    } else if (topTrigger === "exercise") {
      recommendations.push("Pre-medicate with your rescue inhaler 15 minutes before exercise.");
    } else if (topTrigger === "cold") {
      recommendations.push("Cover your mouth with a scarf in cold weather to warm the air you breathe.");
    }
  }

  if (recommendations.length === 0) {
    recommendations.push("Continue your current management plan and daily symptom tracking.");
  }

  return {
    overallRisk,
    riskScore,
    insights,
    recommendations,
    triggers,
    aqiCorrelation: {
      threshold: aqiThreshold,
      symptomsAbove: symptomsAboveThreshold,
      symptomsBelow: symptomsAtOrBelowThreshold,
    },
  };
}
