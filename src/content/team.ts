import type { Localized } from "@/i18n/config";

export type TeamProfile = {
  name: string;
  role: Localized;
  photo?: string;
};
