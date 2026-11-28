import { Resend } from "resend";

type Recipient = { email: string; name: string; role: "admin" | "family" };
type ClaimResult = {
  item_title: string;
  claimer_name: string;
  quantity: number;
  item_quantity: number;
  was_update: boolean;
  recipients: Recipient[];
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cmchristmas.com";
const FROM = process.env.EMAIL_FROM ?? "Christmas List <list@cmchristmas.com>";

function shell(heading: string, body: string, cta = "Open the list") {
  return `<!doctype html><html><body style="margin:0;background:#fbf7f0;font-family:Georgia,serif;color:#1f2420">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf9;border:1px solid #e8e1d4;border-radius:20px;overflow:hidden">
    <tr><td style="background:#1c3a2a;color:#fbf7f0;padding:22px 28px;font-size:14px;letter-spacing:2px;text-transform:uppercase">🎄 C&amp;M Christmas List</td></tr>
    <tr><td style="padding:28px">
      <h1 style="margin:0 0 12px;font-size:24px;font-weight:600;color:#1c3a2a">${heading}</h1>
      <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#4a504b">${body}</div>
      <p style="margin:28px 0 0"><a href="${SITE}" style="background:#1c3a2a;color:#fbf7f0;text-decoration:none;padding:12px 20px;border-radius:12px;font-family:Arial,sans-serif;font-size:15px">${cta}</a></p>
    </td></tr>
  </table></td></tr></table></body></html>`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function buildClaimEmails(r: ClaimResult) {
  const what = r.item_quantity > 1 ? `${r.quantity} × ${r.item_title}` : r.item_title;
  return r.recipients.map((to) =>
    to.role === "admin"
      ? {
          to: to.email,
          subject: "🎁 Someone just claimed a gift from your list",
          html: shell(
            "A gift was just claimed!",
            `Hi ${esc(to.name)}, someone in the family just claimed something from your list.<br><br>No peeking. That's all we're allowed to say. 🤫`,
            "See the list",
          ),
          text: `Someone just claimed a gift from your list. No peeking! ${SITE}`,
        }
      : {
          to: to.email,
          subject: `🎁 ${r.claimer_name} is getting ${r.item_title}`,
          html: shell(
            `${esc(r.claimer_name)} is getting this one`,
            `Heads up, ${esc(to.name)}: <b>${esc(r.claimer_name)}</b> just claimed <b>${esc(what)}</b> from Connor &amp; Madeline's list, so you can cross it off.<br><br>Please don't mention it to Connor or Madeline!`,
          ),
          text: `${r.claimer_name} just claimed ${what} from Connor & Madeline's list. ${SITE}`,
        },
  );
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
  // Batch send: one email per recipient so nobody sees anyone else's address.
  const { error } = await resend.batch.send(emails.map((e) => ({ from: FROM, ...e })));
  if (error) console.error("Resend error", error);
  return { sent: error ? 0 : emails.length, preview: false };
}
