import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ACTIVITY_TYPES, BADGES, CarbonInput, CarbonResult, getWeekDates } from "@/constants/carbonData";

export interface ActivityLog {
  id: string;
  date: string;
  typeId: string;
  label: string;
  carbonSaved: number;
  points: number;
}

export interface Goal {
  id: string;
  title: string;
  unit: string;
  targetValue: number;
  currentValue: number;
  deadline: string;
  completed: boolean;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  totalPoints: number;
  earnedBadges: string[];
  joinDate: string;
}

export interface DailySaved {
  date: string;
  carbonSaved: number;
}

interface AppState {
  userProfile: UserProfile;
  latestCalculation: { input: CarbonInput; result: CarbonResult } | null;
  activities: ActivityLog[];
  goals: Goal[];
  isLoaded: boolean;
}

interface AppContextType extends AppState {
  updateProfile: (updates: Partial<UserProfile>) => void;
  saveCalculation: (input: CarbonInput, result: CarbonResult) => void;
  logActivity: (typeId: string) => void;
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "completed" | "currentValue">) => void;
  updateGoalProgress: (goalId: string, delta: number) => void;
  deleteGoal: (goalId: string) => void;
  todayActivities: ActivityLog[];
  todayCarbonSaved: number;
  todayPoints: number;
  weeklyData: DailySaved[];
  totalCarbonSaved: number;
  streak: number;
}

const STORAGE_KEY = "carbonwise_v1";

const defaultProfile: UserProfile = {
  name: "Eco User",
  totalPoints: 0,
  earnedBadges: [],
  joinDate: new Date().toISOString().split("T")[0] as string,
};

const AppContext = createContext<AppContextType | null>(null);

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function todayStr(): string {
  return new Date().toISOString().split("T")[0] as string;
}

function checkBadges(
  activities: ActivityLog[],
  latestCalc: { input: CarbonInput; result: CarbonResult } | null,
  goals: Goal[],
  current: string[]
): string[] {
  const earned = new Set(current);

  if (activities.length >= 1) earned.add("green_beginner");
  if (activities.length >= 10) earned.add("eco_warrior");
  if (activities.length >= 30) earned.add("climate_champion");
  if (latestCalc) earned.add("carbon_calculator");
  if (goals.length >= 1) earned.add("goal_setter");
  if (goals.some((g) => g.completed)) earned.add("goal_crusher");
  if (latestCalc && latestCalc.result.dailyTotal < 5) earned.add("low_carbon");

  const dates = new Set(activities.map((a) => a.date));
  let streakCount = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split("T")[0];
    if (dates.has(ds ?? "")) streakCount++;
    else break;
  }
  if (streakCount >= 7) earned.add("week_streak");

  return Array.from(earned);
}

function computeStreak(activities: ActivityLog[]): number {
  const dates = new Set(activities.map((a) => a.date));
  let count = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split("T")[0];
    if (dates.has(ds ?? "")) count++;
    else break;
  }
  return count;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    userProfile: defaultProfile,
    latestCalculation: null,
    activities: [],
    goals: [],
    isLoaded: false,
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Partial<AppState>;
          setState((s) => ({
            ...s,
            userProfile: parsed.userProfile ?? defaultProfile,
            latestCalculation: parsed.latestCalculation ?? null,
            activities: parsed.activities ?? [],
            goals: parsed.goals ?? [],
            isLoaded: true,
          }));
        } catch {
          setState((s) => ({ ...s, isLoaded: true }));
        }
      } else {
        setState((s) => ({ ...s, isLoaded: true }));
      }
    });
  }, []);

  const persist = useCallback(
    (updates: Partial<AppState>) => {
      const next = { ...state, ...updates };
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          userProfile: next.userProfile,
          latestCalculation: next.latestCalculation,
          activities: next.activities,
          goals: next.goals,
        })
      );
    },
    [state]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setState((s) => {
        const updated = { ...s, userProfile: { ...s.userProfile, ...updates } };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const saveCalculation = useCallback(
    (input: CarbonInput, result: CarbonResult) => {
      setState((s) => {
        const newBadges = checkBadges(s.activities, { input, result }, s.goals, s.userProfile.earnedBadges);
        const newPoints = s.userProfile.totalPoints + (newBadges.length - s.userProfile.earnedBadges.length) * 100;
        const updated: AppState = {
          ...s,
          latestCalculation: { input, result },
          userProfile: { ...s.userProfile, earnedBadges: newBadges, totalPoints: Math.max(s.userProfile.totalPoints, newPoints) },
        };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const logActivity = useCallback(
    (typeId: string) => {
      const actType = ACTIVITY_TYPES.find((a) => a.id === typeId);
      if (!actType) return;
      setState((s) => {
        const newActivity: ActivityLog = {
          id: generateId(),
          date: todayStr(),
          typeId,
          label: actType.label,
          carbonSaved: actType.carbonSaved,
          points: actType.points,
        };
        const newActivities = [newActivity, ...s.activities];
        const newTotalPoints = s.userProfile.totalPoints + actType.points;
        const newBadges = checkBadges(newActivities, s.latestCalculation, s.goals, s.userProfile.earnedBadges);
        const updated: AppState = {
          ...s,
          activities: newActivities,
          userProfile: { ...s.userProfile, totalPoints: newTotalPoints, earnedBadges: newBadges },
        };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const addGoal = useCallback(
    (goal: Omit<Goal, "id" | "createdAt" | "completed" | "currentValue">) => {
      setState((s) => {
        const newGoal: Goal = {
          ...goal,
          id: generateId(),
          createdAt: new Date().toISOString(),
          completed: false,
          currentValue: 0,
        };
        const newGoals = [...s.goals, newGoal];
        const newBadges = checkBadges(s.activities, s.latestCalculation, newGoals, s.userProfile.earnedBadges);
        const updated: AppState = {
          ...s,
          goals: newGoals,
          userProfile: { ...s.userProfile, earnedBadges: newBadges },
        };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const updateGoalProgress = useCallback(
    (goalId: string, delta: number) => {
      setState((s) => {
        const newGoals = s.goals.map((g) => {
          if (g.id !== goalId) return g;
          const next = Math.min(g.currentValue + delta, g.targetValue);
          const completed = next >= g.targetValue;
          return { ...g, currentValue: next, completed };
        });
        const newBadges = checkBadges(s.activities, s.latestCalculation, newGoals, s.userProfile.earnedBadges);
        const updated: AppState = {
          ...s,
          goals: newGoals,
          userProfile: { ...s.userProfile, earnedBadges: newBadges },
        };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      setState((s) => {
        const updated: AppState = { ...s, goals: s.goals.filter((g) => g.id !== goalId) };
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const today = todayStr();
  const todayActivities = state.activities.filter((a) => a.date === today);
  const todayCarbonSaved = todayActivities.reduce((sum, a) => sum + a.carbonSaved, 0);
  const todayPoints = todayActivities.reduce((sum, a) => sum + a.points, 0);
  const totalCarbonSaved = state.activities.reduce((sum, a) => sum + a.carbonSaved, 0);
  const streak = computeStreak(state.activities);

  const weekDates = getWeekDates();
  const weeklyData: DailySaved[] = weekDates.map((date) => {
    const saved = state.activities
      .filter((a) => a.date === date)
      .reduce((sum, a) => sum + a.carbonSaved, 0);
    return { date, carbonSaved: saved };
  });

  return (
    <AppContext.Provider
      value={{
        ...state,
        updateProfile,
        saveCalculation,
        logActivity,
        addGoal,
        updateGoalProgress,
        deleteGoal,
        todayActivities,
        todayCarbonSaved,
        todayPoints,
        weeklyData,
        totalCarbonSaved,
        streak,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
