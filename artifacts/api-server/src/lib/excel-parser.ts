import XLSX from "xlsx";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "..", "..", "data");

interface RawStartup {
  id: number;
  name: string;
  tmlPoc: string | null;
  remarks: string | null;
  vendorSpoc: string | null;
  lastContactDate: string | null;
  preEvaluationForm: string | null;
  tataChecklist: string | null;
  deckReceived: string | null;
  useCasesShared: string | null;
  demoDate: string | null;
  evaluationScore: string | null;
  pilotDate: string | null;
  domains: string[];
  overview: string | null;
  productOrService: string | null;
  capabilities: string | null;
  automotiveExperience: string | null;
  industries: string[];
  liveImplementation: string | null;
  scalability: string | null;
  certifications: string | null;
  pocOffered: string | null;
  competitiveAdvantage: string | null;
  automotivePartnerships: string | null;
  contactName: string | null;
  contactMobile: string | null;
  contactEmail: string | null;
  evaluationStage: string;
}

interface RawUseCase {
  id: number;
  domainType: string | null;
  useCase: string;
  description: string | null;
  owner: string | null;
  businessUnit: string | null;
  projectCategory: string | null;
  projectRunBy: string | null;
  pocStatus: string | null;
  revenueImpact: string | null;
  costSavings: string | null;
  experienceImpact: string | null;
  remark: string | null;
  overallImpact: string | null;
  vendorPartner: string | null;
  demoShown: string | null;
}

let startupsCache: RawStartup[] | null = null;
let useCasesCache: RawUseCase[] | null = null;

function str(val: unknown): string | null {
  if (val === null || val === undefined || val === "") return null;
  return String(val).trim();
}

function excelDateToString(val: unknown): string | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") {
    try {
      const date = new Date((val - 25569) * 86400 * 1000);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split("T")[0];
      }
    } catch {
      return String(val);
    }
  }
  return String(val).trim();
}

const domainColumns = [
  "Customer facing",
  "Dealer Facing",
  "Engineering",
  "Finance & Audit",
  "HR",
  "Regulation",
  "Sales & Marketing",
  "Security",
  "Smart factory",
  "Supply chain",
  "Data & IT",
];

function parseIndustries(val: unknown): string[] {
  if (!val) return [];
  const raw = String(val).trim();
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 60);
}

function determineEvaluationStage(row: unknown[]): string {
  if (row[12]) return "Pilot";
  if (row[11]) return "Scored";
  if (row[10]) return "Demo";
  if (row[9]) return "Use Cases Shared";
  if (row[8]) return "Deck Received";
  if (row[7]) return "Checklist";
  if (row[6]) return "Pre-Evaluation";
  return "Initial Contact";
}

export function loadStartups(): RawStartup[] {
  if (startupsCache) return startupsCache;

  const filePath = path.join(dataDir, "startup_master_list.xlsx");
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets["V1"];
  if (!ws) throw new Error("Sheet 'V1' not found in startup master list");

  const rawData: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

  const startups: RawStartup[] = [];
  let idCounter = 1;

  for (let i = 2; i < rawData.length; i++) {
    const row = rawData[i] as unknown[];
    if (!row || row.length < 5) continue;

    const name = str(row[1]);
    if (!name) continue;

    const domains: string[] = [];
    for (let d = 13; d <= 23 && d < row.length; d++) {
      const val = str(row[d]);
      if (val && val.toLowerCase() !== "no" && val !== "0") {
        const domainName = domainColumns[d - 13];
        if (domainName) domains.push(domainName);
      }
    }

    startups.push({
      id: idCounter++,
      name,
      tmlPoc: str(row[2]),
      remarks: str(row[3]),
      vendorSpoc: str(row[4]),
      lastContactDate: excelDateToString(row[5]),
      preEvaluationForm: str(row[6]),
      tataChecklist: str(row[7]),
      deckReceived: str(row[8]),
      useCasesShared: str(row[9]),
      demoDate: excelDateToString(row[10]),
      evaluationScore: str(row[11]),
      pilotDate: excelDateToString(row[12]),
      domains,
      overview: str(row[24]),
      productOrService: str(row[25]),
      capabilities: str(row[26]),
      automotiveExperience: str(row[27]),
      industries: parseIndustries(row[28]),
      liveImplementation: str(row[29]),
      scalability: str(row[31]),
      certifications: str(row[34]),
      pocOffered: str(row[35]),
      competitiveAdvantage: str(row[36]),
      automotivePartnerships: str(row[37]),
      contactName: str(row[38]),
      contactMobile: str(row[39]),
      contactEmail: str(row[40]),
      evaluationStage: determineEvaluationStage(row),
    });
  }

  startupsCache = startups;
  return startups;
}

export function loadUseCases(): RawUseCase[] {
  if (useCasesCache) return useCasesCache;

  const filePath = path.join(dataDir, "use_cases.xlsx");
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets["Use cases"];
  if (!ws) throw new Error("Sheet 'Use cases' not found");

  const rawData: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

  const useCases: RawUseCase[] = [];

  for (let i = 1; i < rawData.length; i++) {
    const row = rawData[i] as unknown[];
    if (!row || row.length < 3) continue;

    const useCase = str(row[2]);
    if (!useCase) continue;

    const sn = row[0];
    const id = typeof sn === "number" ? sn : i;

    useCases.push({
      id,
      domainType: str(row[1]),
      useCase,
      description: str(row[3]),
      owner: str(row[4]),
      businessUnit: str(row[5]),
      projectCategory: str(row[6]),
      projectRunBy: str(row[7]),
      pocStatus: str(row[8]),
      revenueImpact: str(row[9]),
      costSavings: str(row[10]),
      experienceImpact: str(row[11]),
      remark: str(row[12]),
      overallImpact: str(row[13]),
      vendorPartner: str(row[14]),
      demoShown: str(row[15]),
    });
  }

  useCasesCache = useCases;
  return useCases;
}
