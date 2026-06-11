import type { Metadata } from "next";
import { NewKundaliForm } from "@/components/kundali/NewKundaliForm";

export const metadata: Metadata = {
  title: "New Kundali — Kundali AI",
};

export default function NewKundaliPage() {
  return (
    <div className="mx-auto max-w-xl">
      <NewKundaliForm />
    </div>
  );
}
