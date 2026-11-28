// Renders email previews to ./email-previews (and the Supabase sign-in template). Run: npx tsx scripts/render-emails.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { adminClaimEmail, familyClaimEmail, supabaseSignInTemplate } from "../src/lib/emailTemplates";

const out = process.argv[2] ?? "email-previews";
mkdirSync(out, { recursive: true });
const site = "https://cmchristmas.com";
const fam = familyClaimEmail(
  { item_title: "Peak Design Mobile Tripod", item_details: "Black. Currently on sale.", item_price: "$63.80 (was $79.95)", section: "connor",
    claimer_name: "Grandma Jo", quantity: 1, item_quantity: 1, claimed_count: 7, total_count: 28 },
  "Aunt Sue", site, site + "/unsubscribe?t=demo");
writeFileSync(`${out}/family-claim.html`, fam.html);
writeFileSync(`${out}/admin-claim.html`, adminClaimEmail("Madeline", site).html);
writeFileSync(`${out}/supabase-magic-link-template.html`, supabaseSignInTemplate());
writeFileSync(`${out}/signin-preview.html`, supabaseSignInTemplate().replaceAll("{{ .Token }}", "482913").replaceAll("{{ .SiteURL }}", site).replaceAll("{{ .TokenHash }}", "x"));
console.log("subjects:", fam.subject, "|", adminClaimEmail("x", site).subject);
