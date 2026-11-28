import Prose from "@/components/Prose";

export const metadata = { title: "Privacy · C&M Christmas List" };

export default function Privacy() {
  return (
    <Prose title="Privacy policy">
      <p>
        cmchristmas.com is a small, private Christmas list that Connor and Madeline share with their family and friends.
        This page explains what we collect and why.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Your email address, so you can sign in and get notified when a gift is claimed.</li>
        <li>The name you choose to show on the list.</li>
        <li>If you sign in with Google: your name and email from your Google account. Nothing else.</li>
        <li>Which gifts you claim.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To sign you in.</li>
        <li>To show other family members which gifts are taken and who is getting them.</li>
        <li>To email people on the list when a gift is claimed. Connor and Madeline only ever get a generic notice.</li>
      </ul>
      <p>We don&apos;t sell or share your information, show ads, or use it for anything else.</p>
      <h2>Where it&apos;s stored</h2>
      <p>
        Data is stored with Supabase (database and sign-in), the site is hosted on Vercel, and emails are sent through
        Resend.
      </p>
      <h2>Removing your data</h2>
      <p>Ask Connor or Madeline, and we&apos;ll delete your account and claims.</p>
    </Prose>
  );
}
