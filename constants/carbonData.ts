export const TRANSPORT_FACTORS: Record<string, number> = {
  car: 0.21,
  motorcycle: 0.10,
  bus: 0.089,
  metro: 0.041,
  walking: 0,
};

export const FOOD_FACTORS: Record<string, number> = {
  vegan: 1.5,
  vegetarian: 2.5,
  "non-vegetarian": 4.0,
};

export const ELECTRICITY_FACTOR = 0.82;

export const WASTE_FACTORS: Record<string, number> = {
  plastic: 6.0,
  paper: 0.9,
  food: 0.5,
};

export type TransportMode = "car" | "motorcycle" | "bus" | "metro" | "walking";
export type FoodType = "vegan" | "vegetarian" | "non-vegetarian";

export interface CarbonInput {
  transportMode: TransportMode;
  transportDistance: number;
  monthlyElectricity: number;
  foodType: FoodType;
  monthlyPlasticWaste: number;
  monthlyPaperWaste: number;
  monthlyFoodWaste: number;
}

export interface CarbonBreakdown {
  transport: number;
  electricity: number;
  food: number;
  waste: number;
}

export interface CarbonResult {
  dailyTotal: number;
  monthlyTotal: number;
  annualTotal: number;
  breakdown: CarbonBreakdown;
}

export function calculateCarbon(input: CarbonInput): CarbonResult {
  const transport = TRANSPORT_FACTORS[input.transportMode] * input.transportDistance;
  const electricity = (input.monthlyElectricity / 30) * ELECTRICITY_FACTOR;
  const food = FOOD_FACTORS[input.foodType];
  const waste =
    (input.monthlyPlasticWaste * WASTE_FACTORS.plastic +
      input.monthlyPaperWaste * WASTE_FACTORS.paper +
      input.monthlyFoodWaste * WASTE_FACTORS.food) /
    30;

  const dailyTotal = transport + electricity + food + waste;

  return {
    dailyTotal,
    monthlyTotal: dailyTotal * 30,
    annualTotal: dailyTotal * 365,
    breakdown: { transport, electricity, food, waste },
  };
}

export function simulateModeChange(
  input: CarbonInput,
  newMode: TransportMode
): number {
  const oldEmissions = TRANSPORT_FACTORS[input.transportMode] * input.transportDistance;
  const newEmissions = TRANSPORT_FACTORS[newMode] * input.transportDistance;
  return (oldEmissions - newEmissions) * 365;
}

export interface ActivityType {
  id: string;
  label: string;
  icon: string;
  carbonSaved: number;
  points: number;
}

export const ACTIVITY_TYPES: ActivityType[] = [
  { id: "public_transport", label: "Public transport", icon: "navigation", carbonSaved: 2.1, points: 50 },
  { id: "walked", label: "Walked 5 km", icon: "trending-up", carbonSaved: 1.05, points: 30 },
  { id: "reusable_bottle", label: "Reusable bottle", icon: "droplet", carbonSaved: 0.5, points: 20 },
  { id: "plant_based_meal", label: "Plant-based meal", icon: "heart", carbonSaved: 1.5, points: 40 },
  { id: "recycled_waste", label: "Recycled waste", icon: "refresh-cw", carbonSaved: 0.9, points: 35 },
  { id: "switched_appliances", label: "Switched off appliances", icon: "zap-off", carbonSaved: 0.5, points: 25 },
  { id: "carpooled", label: "Carpooled", icon: "users", carbonSaved: 1.05, points: 30 },
  { id: "led_bulbs", label: "LED bulbs", icon: "sun", carbonSaved: 0.3, points: 15 },
  { id: "planted_tree", label: "Planted a tree", icon: "git-branch", carbonSaved: 21.77, points: 200 },
  { id: "short_shower", label: "Short shower", icon: "wind", carbonSaved: 0.2, points: 10 },
];

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const BADGES: Badge[] = [
  { id: "green_beginner", name: "Green Beginner", description: "Log your first eco activity", icon: "star", color: "#95D5B2" },
  { id: "eco_warrior", name: "Eco Warrior", description: "Log 10 eco activities", icon: "shield", color: "#52B788" },
  { id: "climate_champion", name: "Climate Champion", description: "Log 30 eco activities", icon: "award", color: "#2D6A4F" },
  { id: "carbon_calculator", name: "Carbon Calculator", description: "Calculate your first footprint", icon: "bar-chart-2", color: "#74C69D" },
  { id: "goal_setter", name: "Goal Setter", description: "Set your first goal", icon: "flag", color: "#40916C" },
  { id: "goal_crusher", name: "Goal Crusher", description: "Complete a sustainability goal", icon: "check-circle", color: "#1B4332" },
  { id: "week_streak", name: "7-Day Streak", description: "Log activities 7 days in a row", icon: "zap", color: "#F4A261" },
  { id: "low_carbon", name: "Low Carbon Hero", description: "Achieve below 5 kg CO2/day", icon: "trending-down", color: "#52B788" },
];

export function getRecommendations(input: CarbonInput): string[] {
  const recs: string[] = [];
  if (input.transportMode === "car" && input.transportDistance > 5) {
    recs.push("Switch to metro or bus to cut transport emissions by up to 80%");
  }
  if (input.monthlyElectricity > 150) {
    recs.push("Replace traditional bulbs with LEDs to save 80% on lighting energy");
  }
  if (input.monthlyElectricity > 300) {
    recs.push("Use smart power strips to eliminate standby power consumption");
  }
  if (input.foodType === "non-vegetarian") {
    recs.push("Try one plant-based meal per week to reduce food emissions by 15%");
  }
  if (input.monthlyPlasticWaste > 1.5) {
    recs.push("Switch to reusable bags and bottles to eliminate plastic waste");
  }
  if (input.transportMode === "car") {
    recs.push("Carpool to split your transport emissions with fellow commuters");
  }
  if (recs.length < 2) {
    recs.push("Great work! Consider installing solar panels for zero-emission electricity");
    recs.push("Composting food waste reduces landfill methane by up to 50%");
  }
  return recs.slice(0, 4);
}

export function getCarbonLevel(dailyKg: number): { label: string; color: string; description: string } {
  if (dailyKg < 4) return { label: "Excellent", color: "#2D6A4F", description: "Well below global average" };
  if (dailyKg < 7) return { label: "Good", color: "#52B788", description: "Near global average" };
  if (dailyKg < 10) return { label: "Moderate", color: "#F4A261", description: "Above average" };
  if (dailyKg < 14) return { label: "High", color: "#E76F51", description: "Significantly above average" };
  return { label: "Critical", color: "#E63946", description: "Very high — immediate action needed" };
}

export function formatKg(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t`;
  return `${kg.toFixed(1)} kg`;
}

export function getWeekDates(): string[] {
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0] as string);
  }
  return dates;
}

export function getDayLabel(dateStr: string): string {
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const d = new Date(dateStr + "T12:00:00");
  return days[d.getDay()] ?? "";
}
