import type { Metadata } from "next";
import { CardPage } from "@/components/profile/card-page";

export const metadata: Metadata = { title: "Founder Card" };

export default function Page() {
  return <CardPage />;
}
