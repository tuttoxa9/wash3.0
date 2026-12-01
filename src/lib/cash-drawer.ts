import type { DailyReport } from "./types";
import type { OkleykaShift } from "./types/okleyka";

function getCashDrawerTotals({
  startCash,
  servicesCash,
  modifications,
  payouts,
  transferredToSafe = 0,
  actualCash,
}: {
  startCash: number;
  servicesCash: number;
  modifications?: { amount: number; method?: string }[];
  payouts?: Record<string, number>;
  transferredToSafe?: number;
  actualCash?: number | null;
}) {
  const cashModifications = (modifications ?? []).filter(({ method }) => !method || method === "cash");
  const incoming = cashModifications.reduce((sum, { amount }) => amount > 0 ? sum + amount : sum, 0);
  const outgoing = cashModifications.reduce((sum, { amount }) => amount < 0 ? sum + amount : sum, 0);
  const totalCashMods = incoming + outgoing;
  const totalPayouts = Object.values(payouts ?? {}).reduce((sum, amount) => sum + amount, 0);
  const expectedGrossCash = startCash + servicesCash + totalCashMods;
  const isCashClosed = actualCash !== undefined;
  const reconciledCash = actualCash ?? 0;
  const difference = isCashClosed ? reconciledCash - expectedGrossCash : 0;

  return {
    startCash,
    servicesCash,
    totalCashMods,
    totalPayouts,
    transferredToSafe,
    expectedGrossCash,
    difference,
    hasDifference: Math.abs(difference) > 0.01,
    isCashClosed,
    currentPhysicalCash: (isCashClosed ? reconciledCash : expectedGrossCash) - totalPayouts - transferredToSafe,
  };
}

export function getWashCashDrawer(report: DailyReport) {
  return getCashDrawerTotals({
    startCash: report.cashState?.startOfDayCash || 0,
    servicesCash: report.totalCash || 0,
    modifications: report.cashModifications,
    payouts: report.cashState?.salaryPayouts,
    transferredToSafe: report.cashState?.transferredToSafe || 0,
    actualCash: report.cashState?.actualEndOfDayCash,
  });
}

export function getOkleykaCashDrawer(shift: OkleykaShift, servicesCash: number) {
  return getCashDrawerTotals({
    startCash: shift.startOfDayCash || 0,
    servicesCash: servicesCash || 0,
    modifications: shift.cashModifications,
    payouts: shift.salaryPayouts,
    actualCash: shift.isOpen ? undefined : (shift.actualEndCash ?? 0),
  });
}
