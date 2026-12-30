import type { Metadata } from "next";
import { BrandPage } from "../../../../features/public/brand";

export const metadata: Metadata = { title: "Fusio for brands and local businesses", description: "Run paid or barter creator campaigns for your business." };

export default function Brand() { return <BrandPage />; }
