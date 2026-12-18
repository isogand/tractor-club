import type { ReactNode } from "react";
import { ProfileNav } from "@/src/components/profile/profile-nav";

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ProfileNav />
      {children}
    </>
  );
}
