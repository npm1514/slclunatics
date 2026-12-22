export const roles = ["artist", "vendor", "volunteer"] as const;
export type Role = (typeof roles)[number];

export type RoleInfo = {
  title: string;
  summary: string;
  intro: string;
  image: string;
  imageAlt: string;
  interests?: { label: string; options: string[] };
  link?: { label: string; hint: string };
  about: { label: string; hint: string; required: boolean };
};

export const roleInfo: Record<Role, RoleInfo> = {
  artist: {
    title: "Artists",
    summary: "Perform, play, paint, or design the room everyone walks into.",
    intro:
      "Musicians, poets, fire-breathers, painters, puppeteers: if your art invites wonder or connection, there is a place for you. First-timers are as welcome as veterans.",
    image: "/images/ringmaster.jpg",
    imageAlt: "A performer in striped cravat and face paint framed by a glowing hoop",
    interests: {
      label: "What kind of artist are you?",
      options: ["Performer", "Live musician", "Set and atmosphere design", "Art vendor", "Other"],
    },
    link: { label: "Link to your work", hint: "Portfolio, Instagram, SoundCloud or a shared folder" },
    about: { label: "Describe your art", hint: "For example: aerialist, live DJ, physical comedy", required: true },
  },
  vendor: {
    title: "Vendors",
    summary: "Set up a table in the Moon Market and sell what you make.",
    intro:
      "Every world needs a marketplace. We look for local makers and merchants: art prints, jewelry, candles, tarot, food, vintage, anything that rewards curiosity.",
    image: "/images/tarot.jpg",
    imageAlt: "A fortune teller in a feathered top hat holding a fan of cards",
    link: { label: "Link to your shop", hint: "Website, Etsy or Instagram" },
    about: {
      label: "Describe what you sell",
      hint: "For example: art prints, palm readings, handmade jewelry",
      required: true,
    },
  },
  volunteer: {
    title: "Volunteers",
    summary: "Help run the night and earn tickets to your favorite event.",
    intro:
      "Welcome guests, build sets, run lights, help strike at the end. No experience needed, and you can trade your time for event tickets.",
    image: "/images/crew.jpg",
    imageAlt: "The SLC Lunatics crew in costume at an outdoor party",
    interests: {
      label: "Where would you like to help?",
      options: ["Guest services", "Event coordination", "Technical assistance", "Custodial", "Other"],
    },
    about: {
      label: "Any special skills?",
      hint: "For example: sound, lighting, project management, bartending",
      required: false,
    },
  },
};

export function isRole(value: unknown): value is Role {
  return roles.includes(value as Role);
}

// Deliberately loose: the real test of an address is whether mail arrives.
export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export type Application = {
  role: Role;
  name: string;
  email: string;
  phone: string;
  link: string;
  interests: string[];
  about: string;
};

export type FieldErrors = Partial<Record<"name" | "email" | "link" | "about", string>>;

const text = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "").trim().slice(0, max);

export function parseApplication(role: Role, form: FormData) {
  const info = roleInfo[role];
  const values: Application = {
    role,
    name: text(form, "name", 120).replace(/\s+/g, " "),
    email: text(form, "email", 300),
    phone: text(form, "phone", 40),
    link: info.link ? text(form, "link", 500) : "",
    interests: form
      .getAll("interests")
      .map(String)
      .filter((value) => info.interests?.options.includes(value)),
    about: text(form, "about", 3000),
  };
  // People paste "instagram.com/me" without the scheme.
  if (values.link && !/^https?:\/\//i.test(values.link)) values.link = `https://${values.link}`;

  const errors: FieldErrors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!isEmail(values.email)) errors.email = "Enter an email address like name@example.com.";
  if (values.link && !URL.canParse(values.link)) errors.link = "Enter a web address like example.com/you.";
  if (info.about.required && !values.about) errors.about = "Tell us a little, even one line.";

  return { values, errors, valid: Object.keys(errors).length === 0 };
}

export function applicationEmail(a: Application) {
  const lines = [
    `Name: ${a.name}`,
    `Email: ${a.email}`,
    a.phone && `Phone: ${a.phone}`,
    a.link && `Link: ${a.link}`,
    a.interests.length > 0 && `Interests: ${a.interests.join(", ")}`,
    a.about && `\n${roleInfo[a.role].about.label}\n${a.about}`,
  ];
  return {
    subject: `New ${a.role} signup: ${a.name}`,
    text: lines.filter(Boolean).join("\n"),
  };
}
