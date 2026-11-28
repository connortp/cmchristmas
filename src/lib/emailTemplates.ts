// Email templates. Table-based with inline styles so they render in Gmail, Apple Mail and Outlook,
// and on phones. Colors match the site.

const C = {
  bg: "#f3ede2",
  card: "#fffdf9",
  line: "#e8e1d4",
  pine: "#1c3a2a",
  pine2: "#24503a",
  pineSoft: "#e3ece5",
  berry: "#a3243b",
  gold: "#c9a24a",
  goldSoft: "#f8f1de",
  ink: "#1f2420",
  muted: "#6b716c",
  cream: "#fbf7f0",
};
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** "Hi Aunt Sue," or "Hi there," when we don't know a name yet (pre-listed emails). */
export function greeting(name: string | null | undefined) {
  const n = (name ?? "").trim();
  return `Hi ${n ? esc(n) : "there"},`;
}

export function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 4px"><tr><td style="border-radius:12px;background:${C.pine}">
  <a href="${href}" style="display:inline-block;padding:15px 28px;font-family:${SANS};font-size:16px;font-weight:600;color:${C.cream};text-decoration:none;border-radius:12px">${label}</a>
</td></tr></table>`;
}

export function shell(opts: {
  preheader: string;
  eyebrow: string;
  heading: string;
  body: string;
  footer?: string;
  siteUrl: string;
  unsubscribeUrl?: string;
}) {
  const { preheader, eyebrow, heading, body, siteUrl, unsubscribeUrl } = opts;
  const unsub = unsubscribeUrl
    ? ` &middot; <a href="${unsubscribeUrl}" style="color:${C.muted};text-decoration:underline">Stop these emails</a>`
    : "";
  const footer =
    (opts.footer ??
      `You're getting this because you're on Connor &amp; Madeline's family Christmas list.<br>
     <a href="${siteUrl}" style="color:${C.muted};text-decoration:underline">cmchristmas.com</a>`) + unsub;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<title>${heading}</title>
<style>
  @media (max-width:600px){ .px{padding-left:22px!important;padding-right:22px!important} .h1{font-size:26px!important} .code{font-size:34px!important;letter-spacing:8px!important} }
</style></head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg}">${preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg}">
<tr><td align="center" style="padding:32px 12px 40px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
    <!-- ribbon -->
    <tr><td style="height:6px;line-height:6px;font-size:0;border-radius:20px 20px 0 0;background:${C.berry};background-image:linear-gradient(90deg,${C.berry} 0 33%,${C.gold} 33% 66%,${C.pine2} 66% 100%)">&nbsp;</td></tr>
    <!-- header -->
    <tr><td class="px" style="background:${C.pine};padding:30px 40px 30px;text-align:left">
      <div style="font-family:${SANS};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.gold};font-weight:600">&#127876;&nbsp; ${eyebrow}</div>
      <div style="font-family:${SERIF};font-size:20px;color:${C.cream};margin-top:8px">Connor &amp; Madeline's Christmas List</div>
    </td></tr>
    <!-- body -->
    <tr><td class="px" style="background:${C.card};padding:38px 40px 34px;border-left:1px solid ${C.line};border-right:1px solid ${C.line}">
      <h1 class="h1" style="margin:0 0 14px;font-family:${SERIF};font-weight:normal;font-size:30px;line-height:1.2;color:${C.pine}">${heading}</h1>
      <div style="font-family:${SANS};font-size:16px;line-height:1.6;color:#454b46">${body}</div>
    </td></tr>
    <!-- footer -->
    <tr><td class="px" style="background:${C.cream};padding:22px 40px;border:1px solid ${C.line};border-top:0;border-radius:0 0 20px 20px;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};text-align:center">
      <div style="font-size:16px;letter-spacing:6px;margin-bottom:6px">&#10052; &#127873; &#10052;</div>
      ${footer}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

export type ClaimEmailData = {
  item_title: string;
  item_details: string | null;
  item_price: string | null;
  section: "both" | "madeline" | "connor";
  claimer_name: string;
  quantity: number;
  item_quantity: number;
  claimed_count: number;
  total_count: number;
};

const forWhom = { both: "Connor &amp; Madeline", madeline: "Madeline", connor: "Connor" };

export function familyClaimEmail(d: ClaimEmailData, toName: string, siteUrl: string, unsubscribeUrl?: string) {
  const qty = d.item_quantity > 1 ? `${d.quantity} of ${d.item_quantity}` : null;
  const left = d.total_count - d.claimed_count;
  const card = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 6px;border:1px solid ${C.line};border-radius:16px;background:#ffffff">
    <tr><td style="height:5px;line-height:5px;font-size:0;border-radius:16px 16px 0 0;background:${C.berry};background-image:repeating-linear-gradient(-45deg,${C.berry} 0 8px,#861b30 8px 16px)">&nbsp;</td></tr>
    <tr><td style="padding:20px 22px 22px">
      <div style="font-family:${SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.berry};font-weight:700">Claimed by ${esc(d.claimer_name)}</div>
      <div style="font-family:${SERIF};font-size:22px;line-height:1.3;color:${C.ink};margin-top:8px">${esc(d.item_title)}</div>
      ${d.item_details ? `<div style="font-family:${SANS};font-size:14px;color:${C.muted};margin-top:6px">${esc(d.item_details)}</div>` : ""}
      <div style="margin-top:14px;font-family:${SANS};font-size:13px">
        <span style="display:inline-block;background:${C.pineSoft};color:${C.pine};border-radius:999px;padding:4px 11px;margin:0 6px 6px 0">For ${forWhom[d.section]}</span>
        ${d.item_price ? `<span style="display:inline-block;background:${C.goldSoft};color:#7a5d16;border-radius:999px;padding:4px 11px;margin:0 6px 6px 0;font-weight:600">${esc(d.item_price)}</span>` : ""}
        ${qty ? `<span style="display:inline-block;background:${C.cream};color:${C.ink};border-radius:999px;padding:4px 11px;margin:0 6px 6px 0">${qty}</span>` : ""}
      </div>
    </td></tr></table>`;
  const subject = `🎁 ${d.claimer_name} is getting ${d.item_title}`;
  const html = shell({
    siteUrl,
    preheader: `Cross it off: ${d.claimer_name} has it covered. ${left} gifts still open.`,
    eyebrow: "Gift claimed",
    heading: "Cross this one off!",
    unsubscribeUrl,
    body: `${greeting(toName)}<br><b style="color:${C.ink}">${esc(d.claimer_name)}</b> just claimed a gift from the list, so you can skip this one.
      ${card}
      <p style="margin:18px 0 0">That's <b style="color:${C.ink}">${d.claimed_count} of ${d.total_count}</b> gifts spoken for, with <b style="color:${C.ink}">${left}</b> still up for grabs.</p>
      ${button(siteUrl, "See what's still open")}
      <p style="margin:22px 0 0;padding:14px 16px;background:${C.goldSoft};border-radius:12px;font-size:14px;color:#5e4812">&#129323; <b>Shh!</b> Connor &amp; Madeline can't see who's getting what, so please keep it a surprise.</p>`,
  });
  const text = `${d.claimer_name} just claimed "${d.item_title}" from Connor & Madeline's list, so you can cross it off.
${d.claimed_count} of ${d.total_count} gifts are spoken for. See what's still open: ${siteUrl}
Shh! Keep it a surprise.${unsubscribeUrl ? `\n\nStop these emails: ${unsubscribeUrl}` : ""}`;
  return { subject, html, text };
}

export function adminClaimEmail(toName: string, siteUrl: string, unsubscribeUrl?: string) {
  const subject = "🤫 Someone just claimed a gift from your list";
  const html = shell({
    siteUrl,
    preheader: "Our lips are sealed. That's all we can say!",
    eyebrow: "Psst",
    heading: "Someone's been shopping",
    unsubscribeUrl,
    body: `${greeting(toName)}<br>Someone in the family just claimed a gift from your list.
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px"><tr>
        <td align="center" style="padding:30px 20px;border:2px dashed ${C.gold};border-radius:18px;background:${C.goldSoft}">
          <div style="font-size:46px;line-height:1">&#127873;</div>
          <div style="font-family:${SERIF};font-size:22px;color:${C.pine};margin-top:12px">What is it?</div>
          <div style="font-family:${SANS};font-size:14px;color:#5e4812;margin-top:6px">Wouldn't you like to know. No peeking until Christmas!</div>
        </td></tr></table>
      ${button(siteUrl, "Open the list")}`,
    footer: `You're getting this because you're an admin of the list. We'll never tell you what was claimed.<br>
      <a href="${siteUrl}" style="color:${C.muted};text-decoration:underline">cmchristmas.com</a>`,
  });
  const text = `Someone in the family just claimed a gift from your list. No peeking until Christmas! ${siteUrl}`;
  return { subject, html, text };
}

/**
 * Supabase auth email body, used for BOTH the "Magic Link" and "Confirm signup" templates
 * (new people get Confirm signup, returning people get Magic Link). Body-only HTML with inline
 * styles, using Supabase's Go template variables. Link first, code as a backup.
 */
export function supabaseSignInTemplate() {
  const link = "{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email";
  return `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg}">Tap to sign in to Connor &amp; Madeline's Christmas list.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg}">
<tr><td align="center" style="padding:32px 12px 40px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
    <tr><td style="height:6px;line-height:6px;font-size:0;border-radius:20px 20px 0 0;background:${C.gold}">&nbsp;</td></tr>
    <tr><td style="background:${C.pine};padding:30px 32px;text-align:left">
      <div style="font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.gold};font-weight:600">&#127876;&nbsp; Sign in</div>
      <div style="font-family:Georgia,serif;font-size:20px;color:${C.cream};margin-top:8px">Connor &amp; Madeline's Christmas List</div>
    </td></tr>
    <tr><td style="background:${C.card};padding:36px 32px 32px;border-left:1px solid ${C.line};border-right:1px solid ${C.line}">
      <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.2;color:${C.pine}">You're one tap away</h1>
      <div style="font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#454b46">Tap the button to sign in and see the list. No password needed.
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px"><tr><td style="border-radius:12px;background:${C.pine}">
        <a href="${link}" style="display:inline-block;padding:16px 32px;font-family:Helvetica,Arial,sans-serif;font-size:17px;font-weight:600;color:${C.cream};text-decoration:none;border-radius:12px">Sign in to the list &#127873;</a>
      </td></tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0"><tr>
        <td style="padding:16px 18px;border:1px dashed ${C.gold};border-radius:14px;background:${C.goldSoft};font-size:14px;color:#5e4812">
          Signing in on a different device? Use this code instead:
          <div style="font-family:Menlo,Consolas,monospace;font-size:26px;font-weight:700;letter-spacing:6px;color:${C.pine};margin-top:6px;-webkit-user-select:all;user-select:all">{{ .Token }}</div>
        </td></tr></table>
      <p style="margin:22px 0 0;font-size:13px;color:${C.muted}">This link works for one hour. If you didn't ask to sign in, you can ignore this email.</p></div>
    </td></tr>
    <tr><td style="background:${C.cream};padding:22px 32px;border:1px solid ${C.line};border-top:0;border-radius:0 0 20px 20px;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:${C.muted};text-align:center">
      <div style="font-size:16px;letter-spacing:6px;margin-bottom:6px">&#10052; &#127873; &#10052;</div>
      Connor &amp; Madeline's family Christmas list &middot; cmchristmas.com
    </td></tr>
  </table>
</td></tr></table>`;
}
