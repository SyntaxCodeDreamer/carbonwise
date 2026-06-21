import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { formatKg, getCarbonLevel, BADGES } from "@/constants/carbonData";

function todayFormatted() {
  return new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function buildHTML(
  userName: string,
  period: "daily" | "weekly" | "monthly",
  data: ReturnType<typeof buildData>
): string {
  const periodLabel = period.charAt(0).toUpperCase() + period.slice(1);
  const level = getCarbonLevel(data.dailyTotal);

  const breakdownRows = Object.entries(data.breakdown)
    .map(([key, val]) => {
      const pct = data.dailyTotal > 0 ? Math.round((val / data.dailyTotal) * 100) : 0;
      return `
        <tr>
          <td style="padding:10px 16px;font-size:14px;color:#1B3A2D;text-transform:capitalize;">${key}</td>
          <td style="padding:10px 16px;">
            <div style="background:#E8F5EE;border-radius:6px;overflow:hidden;height:10px;width:100%;">
              <div style="width:${pct}%;background:#2D6A4F;height:100%;border-radius:6px;"></div>
            </div>
          </td>
          <td style="padding:10px 16px;font-size:14px;color:#6B8F7E;text-align:right;">${val.toFixed(2)} kg</td>
        </tr>`;
    }).join("");

  const badgeRows = data.earnedBadges.map((badgeId) => {
    const badge = BADGES.find((b) => b.id === badgeId);
    if (!badge) return "";
    return `<span style="display:inline-block;background:#D8F3DC;color:#1B4332;border-radius:20px;padding:4px 12px;font-size:12px;font-weight:600;margin:4px;">${badge.name}</span>`;
  }).join("");

  const actRows = data.recentActivities
    .slice(0, 10)
    .map((a) => `
      <tr>
        <td style="padding:8px 16px;font-size:13px;color:#1B3A2D;">${a.label}</td>
        <td style="padding:8px 16px;font-size:13px;color:#2D6A4F;text-align:right;">-${a.carbonSaved.toFixed(1)} kg</td>
        <td style="padding:8px 16px;font-size:13px;color:#6B8F7E;text-align:right;">+${a.points} pts</td>
      </tr>`)
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif; background:#F0F7F4; color:#1B3A2D; }
  .page { max-width:700px; margin:0 auto; background:#fff; min-height:100vh; }
  .header { background:#2D6A4F; padding:40px 32px 32px; color:#fff; }
  .logo-row { display:flex; align-items:center; gap:12px; margin-bottom:20px; }
  .logo { width:48px; height:48px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:24px; }
  .brand-name { font-size:22px; font-weight:700; color:#fff; }
  .report-title { font-size:28px; font-weight:700; margin-bottom:8px; }
  .report-meta { font-size:14px; color:rgba(255,255,255,0.7); }
  .section { padding:24px 32px; border-bottom:1px solid #E8F5EE; }
  .section-title { font-size:16px; font-weight:700; color:#1B3A2D; margin-bottom:16px; text-transform:uppercase; letter-spacing:0.5px; font-size:12px; color:#6B8F7E; }
  .hero-number { font-size:64px; font-weight:700; color:${level.color}; line-height:1; }
  .hero-unit { font-size:16px; color:#6B8F7E; margin-top:6px; }
  .level-badge { display:inline-block; background:${level.color}20; color:${level.color}; border-radius:20px; padding:4px 14px; font-size:13px; font-weight:600; margin-top:12px; }
  .stats-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; }
  .stat-card { background:#F0F7F4; border-radius:12px; padding:16px; text-align:center; }
  .stat-val { font-size:22px; font-weight:700; color:#1B3A2D; }
  .stat-label { font-size:12px; color:#6B8F7E; margin-top:4px; }
  table { width:100%; border-collapse:collapse; }
  tr:nth-child(even) { background:#F7FBFB; }
  .footer { padding:24px 32px; text-align:center; color:#6B8F7E; font-size:12px; background:#F0F7F4; }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="logo-row">
      <div class="logo">🌿</div>
      <div class="brand-name">CarbonWise</div>
    </div>
    <div class="report-title">${periodLabel} Carbon Report</div>
    <div class="report-meta">${userName} &nbsp;·&nbsp; Generated on ${todayFormatted()}</div>
  </div>

  <div class="section">
    <div class="section-title">Daily Carbon Footprint</div>
    <div class="hero-number">${data.dailyTotal.toFixed(2)}</div>
    <div class="hero-unit">kg CO₂ per day</div>
    <div class="level-badge">${level.label} — ${level.description}</div>
  </div>

  <div class="section">
    <div class="section-title">Summary</div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-val">${formatKg(data.dailyTotal)}</div>
        <div class="stat-label">Daily</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${formatKg(data.monthlyTotal)}</div>
        <div class="stat-label">Monthly</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${formatKg(data.annualTotal)}</div>
        <div class="stat-label">Annual</div>
      </div>
    </div>
  </div>

  ${Object.keys(data.breakdown).length > 0 ? `
  <div class="section">
    <div class="section-title">Emissions Breakdown</div>
    <table>${breakdownRows}</table>
  </div>` : ""}

  <div class="section">
    <div class="section-title">Eco Activity</div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-val">${data.totalActivities}</div>
        <div class="stat-label">Activities Logged</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${formatKg(data.totalCarbonSaved)}</div>
        <div class="stat-label">Total CO₂ Saved</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${data.streak}d</div>
        <div class="stat-label">Current Streak</div>
      </div>
    </div>
  </div>

  ${actRows ? `
  <div class="section">
    <div class="section-title">Recent Activities</div>
    <table>
      <thead><tr>
        <th style="text-align:left;padding:8px 16px;font-size:12px;color:#6B8F7E;">Activity</th>
        <th style="text-align:right;padding:8px 16px;font-size:12px;color:#6B8F7E;">CO₂ Saved</th>
        <th style="text-align:right;padding:8px 16px;font-size:12px;color:#6B8F7E;">Points</th>
      </tr></thead>
      <tbody>${actRows}</tbody>
    </table>
  </div>` : ""}

  ${data.earnedBadges.length > 0 ? `
  <div class="section">
    <div class="section-title">Badges Earned</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">${badgeRows}</div>
  </div>` : ""}

  <div class="footer">
    <div style="font-weight:600;color:#2D6A4F;margin-bottom:4px;">CarbonWise</div>
    <div>Track your carbon. Make a difference.</div>
    <div style="margin-top:8px;">Generated on ${todayFormatted()}</div>
  </div>
</div>
</body>
</html>`;
}

function buildData(
  latestCalculation: ReturnType<typeof useApp>["latestCalculation"],
  activities: ReturnType<typeof useApp>["activities"],
  totalCarbonSaved: number,
  streak: number,
  userProfile: ReturnType<typeof useApp>["userProfile"]
) {
  return {
    dailyTotal: latestCalculation?.result.dailyTotal ?? 0,
    monthlyTotal: latestCalculation?.result.monthlyTotal ?? 0,
    annualTotal: latestCalculation?.result.annualTotal ?? 0,
    breakdown: latestCalculation?.result.breakdown ?? {},
    totalActivities: activities.length,
    totalCarbonSaved,
    streak,
    earnedBadges: userProfile.earnedBadges,
    recentActivities: activities.slice(0, 10),
    totalPoints: userProfile.totalPoints,
  };
}

export function usePDFReport() {
  const { userName } = useAuth();
  const { latestCalculation, activities, totalCarbonSaved, streak, userProfile } = useApp();
  const [generating, setGenerating] = useState<"daily" | "weekly" | "monthly" | null>(null);

  const downloadReport = useCallback(
    async (period: "daily" | "weekly" | "monthly") => {
      if (generating) return;
      setGenerating(period);
      try {
        const data = buildData(latestCalculation, activities, totalCarbonSaved, streak, userProfile);
        const html = buildHTML(userName || userProfile.name, period, data);

        if (Platform.OS === "web") {
          const blob = new Blob([html], { type: "text/html" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `carbonwise-${period}-report.html`;
          a.click();
          URL.revokeObjectURL(url);
          return { success: true };
        }

        const { uri } = await Print.printToFileAsync({ html, base64: false });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, {
            mimeType: "application/pdf",
            dialogTitle: `CarbonWise ${period.charAt(0).toUpperCase() + period.slice(1)} Report`,
            UTI: "com.adobe.pdf",
          });
        } else {
          Alert.alert("Report saved", `Your report has been saved to: ${uri}`);
        }
        return { success: true };
      } catch (err) {
        Alert.alert("Error", "Could not generate the report. Please try again.");
        return { success: false };
      } finally {
        setGenerating(null);
      }
    },
    [generating, userName, latestCalculation, activities, totalCarbonSaved, streak, userProfile]
  );

  return { downloadReport, generating };
}
