# Innovation Hub Dashboard

A digital command centre for tracking innovation initiatives, startup engagements, pilots, stakeholders, and programme momentum across an enterprise innovation ecosystem.

## Purpose

The dashboard is designed to replace fragmented trackers with a structured operating view of the innovation pipeline—from early opportunity discovery and startup evaluation through business alignment, pilots, outcomes, and scale-up decisions.

## Intended Capabilities

- Track innovation opportunities and active initiatives
- Monitor startup discovery, evaluation, and engagement stages
- Surface programme KPIs and portfolio health
- Record business and technology stakeholders
- Follow pilot milestones, risks, and decisions
- Create leadership-ready portfolio views

## Repository Structure

This project uses a TypeScript workspace/monorepo structure managed with `pnpm`. Shared libraries and application artifacts can be built and type-checked from the repository root.

## Prerequisites

- Node.js 20 or later
- pnpm

## Getting Started

```bash
git clone https://github.com/NikilKrish/innovation-hub-dashboard.git
cd innovation-hub-dashboard
pnpm install
pnpm run typecheck
pnpm run build
```

## Commands

```bash
pnpm run typecheck  # Type-check shared libraries and artifacts
pnpm run build      # Type-check and build workspace packages
```

## Product Context

The dashboard supports an operating model in which innovation teams must balance idea intake, startup scouting, stakeholder alignment, pilot execution, and measurable business outcomes. It is intended to make ownership, stage progression, and decision readiness visible at portfolio level.

## Production Considerations

An enterprise deployment should include role-based access, auditable status changes, source-system integrations, secure document handling, data-retention policies, and clearly defined KPI governance.

## Author

Built by [Nikil Krishnan](https://github.com/NikilKrish).
