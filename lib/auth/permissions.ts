import type { AdminRole } from "@/lib/types";

export function canManageAdmins(role: AdminRole): boolean {
  return role === "owner";
}

export function canManageDesigns(role: AdminRole): boolean {
  return role === "owner" || role === "assistant";
}

export function canDeleteDesigns(role: AdminRole): boolean {
  return role === "owner";
}

export function canRecordSales(role: AdminRole): boolean {
  return role === "owner" || role === "assistant";
}

export function canAdjustStock(role: AdminRole): boolean {
  return role === "owner" || role === "assistant";
}
