import { redirect } from "next/navigation";

/** Progress was replaced by My notes (the streak lives on Home). */
export default function ProgressPage() {
  redirect("/notes");
}
