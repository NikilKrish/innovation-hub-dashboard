import { Router, type IRouter } from "express";
import { loadStartups } from "../lib/excel-parser.js";

const router: IRouter = Router();

router.get("/startups", async (req, res): Promise<void> => {
  const startups = loadStartups();

  const { domain, industry, type, stage, search } = req.query;

  let filtered = startups;

  if (typeof domain === "string" && domain) {
    filtered = filtered.filter((s) =>
      s.domains.some((d) => d.toLowerCase() === domain.toLowerCase())
    );
  }

  if (typeof industry === "string" && industry) {
    filtered = filtered.filter((s) =>
      s.industries.some((ind) => ind.toLowerCase() === industry.toLowerCase())
    );
  }

  if (typeof type === "string" && type) {
    filtered = filtered.filter(
      (s) =>
        s.productOrService &&
        s.productOrService.toLowerCase() === type.toLowerCase()
    );
  }

  if (typeof stage === "string" && stage) {
    filtered = filtered.filter(
      (s) => s.evaluationStage.toLowerCase() === stage.toLowerCase()
    );
  }

  if (typeof search === "string" && search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.overview && s.overview.toLowerCase().includes(q)) ||
        (s.capabilities && s.capabilities.toLowerCase().includes(q)) ||
        s.industries.some((ind) => ind.toLowerCase().includes(q)) ||
        (s.remarks && s.remarks.toLowerCase().includes(q))
    );
  }

  res.json(filtered);
});

router.get("/startups/meta", async (_req, res): Promise<void> => {
  const startups = loadStartups();

  const domainsSet = new Set<string>();
  const industriesSet = new Set<string>();
  const productOrServiceSet = new Set<string>();
  const evaluationSet = new Set<string>();

  for (const s of startups) {
    for (const d of s.domains) {
      domainsSet.add(d);
    }
    for (const ind of s.industries) {
      industriesSet.add(ind);
    }
    if (s.productOrService) productOrServiceSet.add(s.productOrService);
    evaluationSet.add(s.evaluationStage);
  }

  res.json({
    domains: Array.from(domainsSet).sort(),
    industries: Array.from(industriesSet).sort(),
    productOrServiceTypes: Array.from(productOrServiceSet).sort(),
    evaluationStages: Array.from(evaluationSet).sort(),
    totalCount: startups.length,
  });
});

export default router;
