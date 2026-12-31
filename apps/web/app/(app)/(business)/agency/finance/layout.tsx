import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Finance - Fusio", description: "Agency invoices, profit and money due." };

export default function Layout({ children }: { children: ReactNode }) { return children; }
