import { redirect } from "next/navigation";

// The dashboard is where staff start each day; the root has nothing else to show.
export default function Home() {
  redirect("/dashboard");
}
