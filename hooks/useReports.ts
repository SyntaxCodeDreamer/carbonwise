import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";

export function useReports() {
  const { userName } = useAuth();
  const { latestCalculation, activities, totalCarbonSaved, streak, userProfile } = useApp();

  function buildReportData() {
    return {
      userName: userName || userProfile.name,
      generatedAt: new Date().toISOString(),
      dailyTotal: latestCalculation?.result.dailyTotal ?? 0,
      monthlyTotal: latestCalculation?.result.monthlyTotal ?? 0,
      annualTotal: latestCalculation?.result.annualTotal ?? 0,
      breakdown: latestCalculation?.result.breakdown ?? {},
      totalActivities: activities.length,
      totalCarbonSaved,
      streak,
      earnedBadges: userProfile.earnedBadges,
      totalPoints: userProfile.totalPoints,
      recentActivities: activities.slice(0, 10),
    };
  }

  return { buildReportData };
}
