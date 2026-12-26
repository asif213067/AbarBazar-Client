import type { ListingCondition } from "@/types/marketplace";

export function formatBDT(amount: number): string {
  return `৳ ${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function formatConditionLabel(condition: ListingCondition): string {
  switch (condition) {
    case "like-new":
      return "Like New";
    case "new":
      return "New";
    case "refurbished":
      return "Refurbished";
    case "used":
    default:
      return "Gently Used";
  }
}

export function getConditionBadgeClasses(condition: ListingCondition): string {
  switch (condition) {
    case "like-new":
    case "new":
      return "bg-primary-container text-on-primary-container";
    case "refurbished":
      return "bg-tertiary-container text-tertiary";
    case "used":
    default:
      return "bg-surface-container text-secondary";
  }
}
