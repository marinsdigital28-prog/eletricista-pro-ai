import { supabase } from "./supabase";
import type {
  ClientRecord,
  LearningProgressMap,
  QuoteRecord,
  ServiceOrderRecord,
} from "../types";

const KEYS = {
  progress: "epa_learning_progress_v1",
  quotes: "epa_quotes_v1",
  clients: "epa_clients_v1",
  orders: "epa_service_orders_v1",
  materialPrices: "epa_material_prices_v1",
  panels: "epa_saved_panels_v1",
  diagnostics: "epa_diagnostics_v1",
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadLearningProgress(): LearningProgressMap {
  return readLocal<LearningProgressMap>(KEYS.progress, {});
}

export async function saveLessonProgress(
  moduleId: string,
  lessonId: string,
  quizScore: number,
  xpEarned: number
): Promise<LearningProgressMap> {
  const current = loadLearningProgress();
  const completedAt = new Date().toISOString();
  const updated: LearningProgressMap = {
    ...current,
    [lessonId]: { moduleId, completed: true, quizScore, xpEarned, completedAt },
  };
  writeLocal(KEYS.progress, updated);

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from("learning_progress").upsert(
        {
          user_id: data.user.id,
          module_id: moduleId,
          lesson_id: lessonId,
          completed: true,
          quiz_score: quizScore,
          xp_earned: xpEarned,
          completed_at: completedAt,
        },
        { onConflict: "user_id,lesson_id" }
      );
    }
  }
  return updated;
}

export function loadQuotes(): QuoteRecord[] {
  return readLocal<QuoteRecord[]>(KEYS.quotes, []);
}

export async function saveQuotes(quotes: QuoteRecord[]): Promise<void> {
  writeLocal(KEYS.quotes, quotes);
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user && quotes.length > 0) {
      const latest = quotes[0];
      const materialsSum = latest.materials.reduce((s, m) => s + m.qty * m.unitPrice, 0);
      const subtotal = materialsSum + latest.laborCost + latest.travelCost + latest.otherCosts;
      const total = subtotal * (1 + latest.profitMarginPct / 100);
      await supabase.from("quotes").upsert({
        id: latest.id.length === 36 ? latest.id : undefined,
        user_id: data.user.id,
        title: latest.title,
        client_name: latest.clientName,
        client_phone: latest.clientPhone,
        client_address: latest.clientAddress,
        property_type: latest.propertyType,
        service_description: latest.serviceDescription,
        materials: latest.materials,
        labor_cost: latest.laborCost,
        travel_cost: latest.travelCost,
        other_costs: latest.otherCosts,
        profit_margin_pct: latest.profitMarginPct,
        deposit_pct: latest.depositPct,
        total_value: Number(total.toFixed(2)),
        estimated_days: latest.estimatedDays,
        payment_terms: latest.paymentTerms,
        status: latest.status,
      });
    }
  }
}

export function loadClients(): ClientRecord[] {
  return readLocal<ClientRecord[]>(KEYS.clients, []);
}

export function saveClients(clients: ClientRecord[]): void {
  writeLocal(KEYS.clients, clients);
}

export function loadServiceOrders(): ServiceOrderRecord[] {
  return readLocal<ServiceOrderRecord[]>(KEYS.orders, []);
}

export function saveServiceOrders(orders: ServiceOrderRecord[]): void {
  writeLocal(KEYS.orders, orders);
}

export function loadCustomMaterialPrices(): Record<string, number> {
  return readLocal<Record<string, number>>(KEYS.materialPrices, {});
}

export function saveCustomMaterialPrices(prices: Record<string, number>): void {
  writeLocal(KEYS.materialPrices, prices);
}

export interface SavedPanelEntry {
  id: string;
  name: string;
  propertyType: string;
  supplySystem: string;
  voltageLabel: string;
  totalW: number;
  createdAt: string;
}

export function loadSavedPanels(): SavedPanelEntry[] {
  return readLocal<SavedPanelEntry[]>(KEYS.panels, []);
}

export function savePanelEntry(entry: SavedPanelEntry): SavedPanelEntry[] {
  const next = [entry, ...loadSavedPanels()].slice(0, 20);
  writeLocal(KEYS.panels, next);
  return next;
}

export interface SavedDiagnosticEntry {
  id: string;
  symptom: string;
  severity: "normal" | "atencao" | "critico";
  topCause: string;
  createdAt: string;
}

export function loadSavedDiagnostics(): SavedDiagnosticEntry[] {
  return readLocal<SavedDiagnosticEntry[]>(KEYS.diagnostics, []);
}

export function saveDiagnosticEntry(entry: SavedDiagnosticEntry): SavedDiagnosticEntry[] {
  const next = [entry, ...loadSavedDiagnostics()].slice(0, 20);
  writeLocal(KEYS.diagnostics, next);
  return next;
}


const EXTRA_KEYS = {
  completedCourseVideos: "epa_course_videos_v2",
  gameProgress: "epa_game_progress_v1",
};

export function loadCompletedCourseVideos(): Record<string, boolean> {
  return readLocal<Record<string, boolean>>(EXTRA_KEYS.completedCourseVideos, {});
}

export async function toggleCourseVideoCompleted(courseVideoId: string): Promise<Record<string, boolean>> {
  const current = loadCompletedCourseVideos();
  const nextVal = !current[courseVideoId];
  const updated = { ...current, [courseVideoId]: nextVal };
  writeLocal(EXTRA_KEYS.completedCourseVideos, updated);

  if (supabase && nextVal) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from("learning_progress").upsert(
        {
          user_id: data.user.id,
          module_id: "curso-video-autoral",
          lesson_id: `curso-video:${courseVideoId}`,
          completed: true,
          quiz_score: 100,
          xp_earned: 80,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }
  }
  return updated;
}

export function loadGameProgress(): import("../types").GameProgressMap {
  return readLocal<import("../types").GameProgressMap>(EXTRA_KEYS.gameProgress, {
    houseLevels: {},
    faultCases: {},
    borneCompleted: {},
  });
}

export async function saveBorneSimCompleted(
  installationId: string,
  xp: number
): Promise<import("../types").GameProgressMap> {
  const current = loadGameProgress();
  const updated: import("../types").GameProgressMap = {
    ...current,
    borneCompleted: {
      ...(current.borneCompleted ?? {}),
      [installationId]: {
        completed: true,
        xp,
        completedAt: new Date().toISOString(),
      },
    },
  };
  writeLocal(EXTRA_KEYS.gameProgress, updated);

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from("learning_progress").upsert(
        {
          user_id: data.user.id,
          module_id: "borne-sim",
          lesson_id: `borne-sim:${installationId}`,
          completed: true,
          quiz_score: 100,
          xp_earned: xp,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }
  }
  return updated;
}

export async function saveHouseLevelResult(
  level: number,
  stars: number,
  score: number
): Promise<import("../types").GameProgressMap> {
  const current = loadGameProgress();
  const prev = current.houseLevels[level];
  const updated: import("../types").GameProgressMap = {
    ...current,
    houseLevels: {
      ...current.houseLevels,
      [level]: {
        completed: true,
        stars: Math.max(prev?.stars ?? 0, stars),
        score: Math.max(prev?.score ?? 0, score),
        completedAt: new Date().toISOString(),
      },
    },
  };
  writeLocal(EXTRA_KEYS.gameProgress, updated);

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from("learning_progress").upsert(
        {
          user_id: data.user.id,
          module_id: "house-game",
          lesson_id: `house-game:level-${level}`,
          completed: true,
          quiz_score: score,
          xp_earned: stars * 100,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }
  }
  return updated;
}

export async function saveFaultCaseResult(
  caseId: string,
  stars: number,
  safetyScore: number
): Promise<import("../types").GameProgressMap> {
  const current = loadGameProgress();
  const prev = current.faultCases[caseId];
  const updated: import("../types").GameProgressMap = {
    ...current,
    faultCases: {
      ...current.faultCases,
      [caseId]: {
        completed: true,
        stars: Math.max(prev?.stars ?? 0, stars),
        safetyScore: Math.max(prev?.safetyScore ?? 0, safetyScore),
        completedAt: new Date().toISOString(),
      },
    },
  };
  writeLocal(EXTRA_KEYS.gameProgress, updated);

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await supabase.from("learning_progress").upsert(
        {
          user_id: data.user.id,
          module_id: "fault-game",
          lesson_id: `fault-game:${caseId}`,
          completed: true,
          quiz_score: safetyScore,
          xp_earned: stars * 80,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }
  }
  return updated;
}

const FIELD_VISITS_KEY = "epa_field_visits_v1";

export function loadFieldVisits(): import("../types").FieldVisitRecord[] {
  return readLocal<import("../types").FieldVisitRecord[]>(FIELD_VISITS_KEY, []);
}

export async function saveFieldVisit(
  visit: import("../types").FieldVisitRecord
): Promise<import("../types").FieldVisitRecord[]> {
  const current = loadFieldVisits();
  const filtered = current.filter((v) => v.id !== visit.id);
  const next = [visit, ...filtered].slice(0, 25);
  writeLocal(FIELD_VISITS_KEY, next);

  if (supabase) {
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await supabase.from("diagnostic_sessions").insert({
          user_id: data.user.id,
          symptom: `[VISITA] ${visit.clientName || "Cliente"} — ${visit.complaint}`,
          answers: {
            clientName: visit.clientName,
            clientPhone: visit.clientPhone,
            clientAddress: visit.clientAddress,
            supplyType: visit.supplyType,
            room: visit.room,
            complaintNotes: visit.complaintNotes,
            photosCount: visit.photos.length,
          },
          measurements: visit.points,
          probable_causes: visit.rootCauses,
          safety_alerts: visit.safetyAlerts,
          status: visit.overallSeverity,
        });
      }
    } catch {
      // keep local copy if offline
    }
  }
  return next;
}
