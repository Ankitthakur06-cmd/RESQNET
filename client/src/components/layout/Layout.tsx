import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  withSidebar?: boolean;
  children: ReactNode;
}

/** Shared app shell. `withSidebar` is off for public pages, on for the citizen app. */
export function Layout({ withSidebar = false, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        {withSidebar && <Sidebar />}
        <main className="flex-1 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
