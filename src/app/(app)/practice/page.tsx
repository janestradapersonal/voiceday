import { redirect } from "next/navigation";

/** The day now lives on the Learn path (theory → speak → vocabulary). */
export default function PracticePage() {
  redirect("/learn#next");
}
