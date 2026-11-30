// Saare social platforms ek jagah. Naya platform: yahan ek line + DB mein ek column.
export const PLATFORMS = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourhandle" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/yourname" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourprofile" },
  { key: "threads", label: "Threads", placeholder: "https://threads.net/@yourhandle" },
  { key: "snapchat", label: "Snapchat", placeholder: "https://snapchat.com/add/yourhandle" },
  { key: "saylani", label: "Saylani IT Alumni", placeholder: "https://alumni.saylaniit.com/your-profile" },
];

export type Social = { key: string; label: string; href: string };

export function getSocials(profile: any, only?: string[]): Social[] {
  return PLATFORMS.filter((s) => profile?.[s.key] && (!only || only.includes(s.key)))
    .map((s) => ({ key: s.key, label: s.label, href: profile[s.key] as string }));
}
