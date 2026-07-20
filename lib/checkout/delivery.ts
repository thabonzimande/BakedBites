/**
 * Delivery fee resolution from env + area tiers (Pietermaritzburg).
 * Server is the source of truth; client may preview only.
 */

const PMB_AREAS: readonly string[] = [
  "Scottsville",
  "Hayfields",
  "Montrose",
  "CBD",
  "Northdale",
];

const GREATER_PMB_AREAS: readonly string[] = ["Hilton", "Howick", "Wartburg"];

export const CUSTOM_AREA_KEY = "custom";

export function isDeliveryEnabled(): boolean {
  const raw = process.env.DELIVERY_ENABLED;
  if (raw === undefined || raw.length === 0) {
    return true;
  }
  return raw === "true" || raw === "1";
}

export function getDefaultDeliveryFeeCents(): number {
  const raw = process.env.DELIVERY_FEE_CENTS;
  if (!raw || raw.length === 0) {
    return 5000;
  }
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new Error("DELIVERY_FEE_CENTS must be a non-negative integer");
  }
  return parsed;
}

export function computeDeliveryFeeCents(params: {
  fulfillmentType: "collection" | "delivery";
  deliveryArea: string | null;
}): number {
  if (params.fulfillmentType === "collection") {
    return 0;
  }
  if (!isDeliveryEnabled()) {
    throw new Error("Delivery is currently disabled");
  }
  const area = params.deliveryArea ?? "";
  if (area === CUSTOM_AREA_KEY) {
    return 10000;
  }
  if (PMB_AREAS.includes(area)) {
    return getDefaultDeliveryFeeCents();
  }
  if (GREATER_PMB_AREAS.includes(area)) {
    return 8000;
  }
  return getDefaultDeliveryFeeCents();
}

export function getPmbAreas(): readonly string[] {
  return PMB_AREAS;
}

export function getGreaterPmbAreas(): readonly string[] {
  return GREATER_PMB_AREAS;
}
