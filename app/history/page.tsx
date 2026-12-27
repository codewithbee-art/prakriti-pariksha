import type { Metadata } from "next";
import HistoryView from "./HistoryView";

export const metadata: Metadata = {
  title: "Doctor History",
  description: "Private in-clinic Prakriti Pariksha assessment history.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HistoryPage() {
  return <HistoryView />;
}
