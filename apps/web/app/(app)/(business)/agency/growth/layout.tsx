import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Growth - Fusio", description: "Brand investment, posts and cost per post." };

export default function Layout({ children }: { children: ReactNode }) { return children; }
