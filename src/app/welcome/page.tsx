import { redirect } from "next/navigation";
import { getViewer } from "@/lib/viewer";
import WelcomeForm from "./WelcomeForm";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const { viewer } = await getViewer();
  if (viewer.kind === "guest") redirect("/login");
  if (viewer.kind !== "uninvited") redirect("/");
  return <WelcomeForm email={viewer.email} suggestedName={viewer.suggestedName ?? ""} />;
}
