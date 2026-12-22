export type ModuleRoute =
  | "home"
  | "school"
  | "panel"
  | "calculators"
  | "diagnostic"
  | "simulator"
  | "quotes"
  | "materials"
  | "tools"
  | "floorplan"
  | "norms"
  | "professor"
  | "services"
  | "videos"
  | "borne-sim"
  | "house-game"
  | "fault-game"
  | "field-visit";

export interface GameProgressMap {
  houseLevels: Record<number, { completed: boolean; stars: number; score: number; completedAt: string }>;
  faultCases: Record<string, { completed: boolean; stars: number; safetyScore: number; completedAt: string }>;
  borneCompleted?: Record<string, { completed: boolean; xp: number; completedAt: string }>;
}

export type SupplySystem = "monofasico" | "bifasico" | "trifasico";
export type InstallMethod = "B1" | "B2" | "C" | "D";
export type CircuitCategory = "iluminacao" | "tug" | "tue" | "motor";

export interface CircuitSpec {
  id: string;
  name: string;
  category: CircuitCategory;
  powerW: number;
  voltageV: number;
  lengthM: number;
  powerFactor?: number;
  needsDr?: boolean;
}

export interface CircuitSizingInput {
  equipmentName: string;
  powerW: number;
  voltageV: number;
  supplyType: SupplySystem;
  lengthM: number;
  installMethod: InstallMethod;
  groupedCircuits: number;
  ambientTempC: number;
  circuitType: CircuitCategory;
  powerFactor?: number;
}

export interface CircuitSizingResult {
  designCurrentA: number;
  tempFactor: number;
  groupingFactor: number;
  requiredAmpacityA: number;
  recommendedSectionMm2: number;
  cableBaseAmpacityA: number;
  cableCorrectedAmpacityA: number;
  voltageDropV: number;
  voltageDropPct: number;
  upsizedForVoltageDrop: boolean;
  recommendedBreakerA: number;
  breakerCurve: "B" | "C";
  breakerPoles: 1 | 2 | 3;
  coordinationOk: boolean;
  explanationSteps: string[];
  pendingConfirmations: string[];
  safetyWarnings: string[];
  normReference: string;
}

export interface PanelCircuitProposal {
  id: string;
  code: string;
  name: string;
  category: CircuitCategory;
  powerW: number;
  voltageV: number;
  currentA: number;
  wireSectionMm2: number;
  breakerA: number;
  breakerCurve: "B" | "C";
  poles: 1 | 2 | 3;
  protectedByDr: boolean;
  phaseColor: string;
}

export interface PanelMaterialItem {
  name: string;
  spec: string;
  qty: number;
  unit: string;
}

export interface PanelProposal {
  propertyType: string;
  supplySystem: SupplySystem;
  voltageLabel: string;
  totalInstalledW: number;
  demandFactor: number;
  estimatedDemandW: number;
  mainCurrentA: number;
  mainBreakerA: number;
  mainBreakerPoles: 1 | 2 | 3;
  mainCableMm2: number;
  idrRatingA: number;
  idrPoles: 2 | 4;
  dpsCount: number;
  dpsSpec: string;
  totalDinModules: number;
  recommendedBoxModules: number;
  circuits: PanelCircuitProposal[];
  materials: PanelMaterialItem[];
  warnings: string[];
}

export interface QuoteMaterialItem {
  id: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface QuoteRecord {
  id: string;
  title: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  propertyType: string;
  serviceDescription: string;
  materials: QuoteMaterialItem[];
  laborCost: number;
  travelCost: number;
  otherCosts: number;
  profitMarginPct: number;
  depositPct: number;
  estimatedDays: string;
  paymentTerms: string;
  status: "rascunho" | "enviado" | "aprovado" | "recusado";
  createdAt: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  phone: string;
  address: string;
  propertyType: string;
  notes: string;
  createdAt: string;
}

export interface ServiceOrderRecord {
  id: string;
  quoteId?: string;
  clientName: string;
  address: string;
  title: string;
  status: "pendente" | "em_andamento" | "concluido" | "cancelado";
  checklist: { id: string; text: string; done: boolean }[];
  receivedValue: number;
  expenses: number;
  scheduledDate: string;
  notes: string;
  createdAt: string;
}

export interface LearningProgressMap {
  [lessonId: string]: {
    moduleId: string;
    completed: boolean;
    quizScore: number;
    xpEarned: number;
    completedAt: string;
  };
}

export interface FieldVisitPhoto {
  id: string;
  dataUrl: string;
  tag: "QDC" | "Tomada" | "Chuveiro" | "Interruptor" | "Fiação/Caixa";
  note: string;
  createdAt: string;
}

export interface FieldVisitRecord {
  id: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  supplyType: "127v_mono" | "127_220v_bi" | "220_380v_tri";
  complaint: string;
  complaintNotes: string;
  room: string;
  points: import("./lib/fieldAnalysis").MeasurementPointInput[];
  photos: FieldVisitPhoto[];
  overallSeverity: "pendente" | "ok" | "atencao" | "critico";
  rootCauses: string[];
  recommendedActions: string[];
  safetyAlerts: string[];
  createdAt: string;
}
