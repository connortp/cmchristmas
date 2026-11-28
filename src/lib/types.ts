export type Section = "both" | "madeline" | "connor";

export type Item = {
  id: string;
  section: Section;
  title: string;
  details: string | null;
  price_text: string | null;
  price_cents: number | null;
  quantity: number;
  sort_order: number;
};

export type Claim = {
  item_id: string;
  quantity: number;
  claimer_name: string;
  is_mine: boolean;
};

export type Me = {
  id: string;
  name: string;
  role: "admin" | "family";
  email: string;
} | null;

export type Viewer =
  | { kind: "guest" }
  | { kind: "uninvited"; email: string; suggestedName?: string }
  | { kind: "family"; me: NonNullable<Me> }
  | { kind: "admin"; me: NonNullable<Me> };

export const SECTIONS: { key: Section; title: string; note?: string }[] = [
  { key: "both", title: "For Connor & Madeline" },
  {
    key: "madeline",
    title: "For Madeline",
    note: "Really just anything that makes you think of me, but if you're stuck, here are some simple ideas :)",
  },
  { key: "connor", title: "For Connor" },
];
