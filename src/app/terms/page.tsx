import Prose from "@/components/Prose";

export const metadata = { title: "Terms · C&M Christmas List" };

export default function Terms() {
  return (
    <Prose title="Terms of use">
      <p>
        cmchristmas.com is a personal, non-commercial Christmas list for Connor and Madeline&apos;s family and friends.
        It&apos;s provided as-is and for free.
      </p>
      <ul>
        <li>Please only claim gifts you actually plan to get, and undo a claim if your plans change.</li>
        <li>Store links go to other websites. We aren&apos;t responsible for their prices, stock, or purchases you make there.</li>
        <li>Be kind. We may remove anyone from the list at any time.</li>
      </ul>
      <p>
        See our <a className="text-pine-800 underline" href="/privacy">privacy policy</a> for how your information is used.
      </p>
    </Prose>
  );
}
