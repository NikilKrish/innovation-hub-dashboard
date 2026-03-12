import { Router, type IRouter } from "express";
import { loadUseCases } from "../lib/excel-parser.js";

const router: IRouter = Router();

router.get("/use-cases", async (req, res): Promise<void> => {
  const useCases = loadUseCases();

  const { domain, status, businessUnit, category, search } = req.query;

  let filtered = useCases;

  if (typeof domain === "string" && domain) {
    filtered = filtered.filter(
      (u) =>
        u.domainType &&
        u.domainType.toLowerCase() === domain.toLowerCase()
    );
  }

  if (typeof status === "string" && status) {
    filtered = filtered.filter(
      (u) =>
        u.pocStatus &&
        u.pocStatus.toLowerCase() === status.toLowerCase()
    );
  }

  if (typeof businessUnit === "string" && businessUnit) {
    filtered = filtered.filter(
      (u) =>
        u.businessUnit &&
        u.businessUnit.toLowerCase().includes(businessUnit.toLowerCase())
    );
  }

  if (typeof category === "string" && category) {
    filtered = filtered.filter(
      (u) =>
        u.projectCategory &&
        u.projectCategory.toLowerCase() === category.toLowerCase()
    );
  }

  if (typeof search === "string" && search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (u) =>
        u.useCase.toLowerCase().includes(q) ||
        (u.description && u.description.toLowerCase().includes(q)) ||
        (u.domainType && u.domainType.toLowerCase().includes(q)) ||
        (u.vendorPartner && u.vendorPartner.toLowerCase().includes(q))
    );
  }

  res.json(filtered);
});

router.get("/use-cases/meta", async (_req, res): Promise<void> => {
  const useCases = loadUseCases();

  const domainSet = new Set<string>();
  const statusSet = new Set<string>();
  const buSet = new Set<string>();
  const catSet = new Set<string>();

  for (const u of useCases) {
    if (u.domainType) domainSet.add(u.domainType);
    if (u.pocStatus) statusSet.add(u.pocStatus);
    if (u.businessUnit) buSet.add(u.businessUnit);
    if (u.projectCategory) catSet.add(u.projectCategory);
  }

  res.json({
    domainTypes: Array.from(domainSet).sort(),
    statuses: Array.from(statusSet).sort(),
    businessUnits: Array.from(buSet).sort(),
    projectCategories: Array.from(catSet).sort(),
    totalCount: useCases.length,
  });
});

export default router;
