import { mockAcademyPhotos, mockRegistrationSlots } from "@/src/mocks/academy";
import type { RegistrationSlot } from "@/src/types/academy";

/** Mock implementations. Replace the bodies with fetch() calls to the real API; keep the signatures. */
export async function getAcademyPhotos(): Promise<string[]> {
  return mockAcademyPhotos;
}

export async function getRegistrationSlots(): Promise<RegistrationSlot[]> {
  return mockRegistrationSlots;
}
