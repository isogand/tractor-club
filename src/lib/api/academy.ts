import "server-only";
import { listDocs } from "@/src/lib/content/docs";
import type { RegistrationSlot } from "@/src/types/academy";

export async function getAcademyPhotos(): Promise<string[]> {
  return listDocs<{ src: string }>("academy-photos").map((p) => p.src);
}
export async function getRegistrationSlots(): Promise<RegistrationSlot[]> {
  return listDocs<RegistrationSlot>("academy-slots");
}
