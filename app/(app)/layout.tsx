import type { ReactNode } from "react";
import { guard } from "@/lib/access/guard";
import { Sidebar } from "@/components/layout/Sidebar";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await guard();

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
