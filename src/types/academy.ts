export type RegistrationStatus = "open" | "upcoming" | "closed";

/** One registration window of the academy trials (one age group) */
export interface RegistrationSlot {
  id: string;
  /** e.g. "رده زیر ۱۲ سال" */
  ageGroup: string;
  /** ISO 8601 */
  opensAt: string;
  /** ISO 8601 */
  closesAt: string;
  capacity: number;
  status: RegistrationStatus;
}
