import { Resend } from "resend";
import { adminClaimEmail, familyClaimEmail, type ClaimEmailData } from "./emailTemplates";

type Recipient = { email: string; name: string; role: "admin" | "family" };
type ClaimResult = ClaimEmailData & { was_update: boolean; recipients: Recipient[] };

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cmchristmas.com";
const FROM = process.env.EMAIL_FROM ?? "Christmas List <list@cmchristmas.com>";

export function buildClaimEmails(r: ClaimResult) {
  return r.recipients.map((to) => ({
    to: to.email,
    ...(to.role === "admin" ? adminClaimEmail(to.name, SITE) : familyClaimEmail(r, to.name, SITE)),
  }));
}

export async function sendClaimEmails(r: ClaimResult) {
  const emails = buildClaimEmails(r);
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("[email preview] RESEND_API_KEY not set; would send:", emails.map((e) => `${e.to}: ${e.subject}`));
    return { sent: 0, preview: true };
  }
  if (emails.length === 0) return { sent: 0, preview: false };
  const resend = new Resend(key);
  // One email per recipient so nobody sees anyone else's address.
  const { error } = await resend.batch.send(emails.map((e) => ({ from: FROM, ...e })));
  if (error) console.error("Resend error", error);
  return { sent: error ? 0 : emails.length, preview: false };
}
