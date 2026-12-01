const labels: Record<string, string> = {
  HIGH_DAMAGE: "Alto Daño",
  LOW_DAMAGE: "Bajo Daño",
  HIGH_CONTROL: "Alto Control",
  LOW_CONTROL: "Bajo Control",
  HIGH_VISION: "Alta Visión",
  LOW_VISION: "Baja Visión",
  HIGH_FARMING: "Alto Farmeo",
  LOW_FARMING: "Bajo Farmeo",
  HIGH_TEAMPLAY: "Alto Juego en Equipo",
  LOW_TEAMPLAY: "Bajo Juego en Equipo",
  DAMAGE: "Daño",
  CONTROL: "Control",
  VISION: "Visión",
  FARMING: "Farmeo",
  TEAMPLAY: "Juego en Equipo",
  LANE_TOP: "Superior",
  LANE_JUNGLE: "Jungla",
  LANE_MID: "Central",
  LANE_BOT: "Inferior",
  LANE_SUPPORT: "Soporte",
};

export function translateAnalysisLabel(key: string, fallback: string): string {
  return labels[key] ?? fallback;
}
