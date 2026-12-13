# Vendored: Bklit UI charts

Source: https://github.com/bklit/bklit-ui (`packages/ui/src/charts`), MIT licensed, copyright (c) 2026 uixmat. See LICENSE.

Copied here (the way Bklit's shadcn registry does it) are only the files the admin Analytics dashboard needs:
AreaChart, BarChart, Grid, the axes and the liquid-glass ChartTooltip.

Local changes, kept to a minimum:
- `import { cn } from "@/lib/utils"` now points at `lib/cn.ts` (this project has no `@/lib/utils`).
- Three `as` casts (grid-lines.tsx, loading-sweep.tsx) to satisfy this project's installed `@types/d3-*` versions.

Nothing else here is edited. To update, re-copy from the Bklit repo and redo those changes.
Tailwind generates classes for this folder only: see src/styles/tailwind-scoped.css.
