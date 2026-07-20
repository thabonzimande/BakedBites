/**
 * Pure lead-time validation for preferred fulfillment datetime.
 */

export function getMaxLeadTimeHours(
  leadTimes: readonly number[]
): number {
  if (leadTimes.length === 0) {
    return 0;
  }
  return Math.max(...leadTimes);
}

export function isPreferredTimeSatisfyingLeadTime(params: {
  preferredAt: Date;
  now: Date;
  maxLeadTimeHours: number;
}): boolean {
  const minAllowedMs =
    params.now.getTime() + params.maxLeadTimeHours * 60 * 60 * 1000;
  return params.preferredAt.getTime() >= minAllowedMs;
}

export function parsePreferredFulfillmentAt(
  date: string,
  time: string
): Date {
  if (date.length === 0 || time.length === 0) {
    throw new Error("Preferred date and time are required");
  }
  const iso = `${date}T${time}:00`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid preferred fulfillment datetime");
  }
  return parsed;
}
