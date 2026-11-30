export type SocialKey = "facebook" | "tiktok" | "instagram" | "threads" | "youtube" | "email";

const email = "hello@nomina.example"; // TODO: replace with the real address

/**
 * Site-wide settings. Replace the placeholder contact details before launch.
 */
export const site = {
  name: "Nomina",
  tagline: "Knowledge for All",
  brandName: "Nomina - Knowledge for All",
  url: "https://nominastudies.vercel.app",
  email,
  city: "Jakarta, Indonesia", // TODO: confirm
  /**
   * Shown as icons in the header (in this order) and as links in the footer.
   * PLACEHOLDER LINKS — replace each href with Nomina's real profile.
   */
  social: [
    { key: "facebook", label: "Facebook", href: "https://www.facebook.com/" },
    { key: "tiktok", label: "TikTok", href: "https://www.tiktok.com/" },
    { key: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
    { key: "threads", label: "Threads", href: "https://www.threads.net/" },
    { key: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
    { key: "email", label: "Email", href: `mailto:${email}` },
  ] as { key: SocialKey; label: string; href: string }[],
};

/** Social profiles without the email entry (for lists that show email separately). */
export const socialProfiles = site.social.filter((s) => s.key !== "email");
