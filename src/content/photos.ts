import type { Localized } from "@/i18n/config";

/**
 * Photos from Wikimedia Commons (free licences: CC0 / CC BY / CC BY-SA).
 * Images are loaded from Commons via Special:FilePath, which serves a resized copy.
 *
 * To use your own photo instead: put it in /public/images/ and set `src` to
 * "/images/your-file.jpg" (and update `credit`).
 *
 * Before launch: open each `page` link and copy the author and licence into
 * `credit`. CC BY and CC BY-SA require naming the author and the licence.
 */
export type Photo = {
  /** Commons file name, or a local path starting with "/" */
  src: string;
  alt: Localized;
  /** Shown on the photo credits page */
  credit: string;
  /** Where the licence and author can be checked */
  page?: string;
  /** CSS object-position, to keep the subject in frame when cropped */
  position?: string;
};

const commons = (file: string) => ({
  src: file,
  page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
});

export const photos: Record<string, Photo> = {
  hero: {
    ...commons("Santri_Nusantara.jpg"),
    alt: {
      en: "Students at an Indonesian pesantren reading the Qur’an together",
      id: "Santri di sebuah pesantren di Indonesia membaca Al-Qur’an bersama",
    },
    credit: "M.Ghiyats, Wikimedia Commons",
    position: "50% 45%",
  },
  about: {
    ...commons("Istiqlal_Mosque_Jakarta_prayer_hall_interior_view_01.jpg"),
    alt: {
      en: "The main prayer hall of Istiqlal Mosque, Jakarta",
      id: "Ruang salat utama Masjid Istiqlal, Jakarta",
    },
    credit: "Aisha Tanduk, Wikimedia Commons, CC BY-SA 4.0",
  },
  hero1: {
    src: "/images/hero-slider-1.webp",
    alt: {
      en: "The Nomina team gathered in its library",
      id: "Tim Nomina berkumpul di perpustakaannya",
    },
    credit: "Provided by Nomina",
  },
  hero2: {
    src: "/images/hero-slider-2.webp",
    alt: {
      en: "A discussion taking place in the Nomina library",
      id: "Diskusi berlangsung di perpustakaan Nomina",
    },
    credit: "Provided by Nomina",
  },
  hero3: {
    src: "/images/hero-slider-3.webp",
    alt: {
      en: "A small group meeting in the Nomina library",
      id: "Kelompok kecil berdiskusi di perpustakaan Nomina",
    },
    credit: "Provided by Nomina",
  },
  theme1: {
    ...commons("Masjid_Menara_Kudus.jpg"),
    alt: {
      en: "Menara Kudus Mosque in Central Java, with its Majapahit-style brick minaret",
      id: "Masjid Menara Kudus di Jawa Tengah dengan menara bata bergaya Majapahit",
    },
    credit: "PL09Puryono, Wikimedia Commons, CC0",
  },
  theme2: {
    ...commons("Pendidikan_Santri_Indonesia.jpg"),
    alt: {
      en: "Students at a pesantren in West Lombok learning to write Arabic script",
      id: "Santri di sebuah pesantren di Lombok Barat belajar menulis huruf Arab",
    },
    credit: "Focusfeel, Wikimedia Commons",
  },
  theme3: {
    ...commons("Jakarta_Cathedral_view_from_Istiqlal_Mosque.jpg"),
    alt: {
      en: "Jakarta Cathedral seen from Istiqlal Mosque, which stands across the street",
      id: "Gereja Katedral Jakarta dilihat dari Masjid Istiqlal yang berdiri di seberangnya",
    },
    credit: "Wikimedia Commons",
    position: "50% 35%",
  },
  theme4: {
    ...commons("Jatiluwih_UNESCO_rice_terraces.jpg"),
    alt: {
      en: "The Jatiluwih rice terraces in Bali, managed by the traditional subak system",
      id: "Sawah berundak Jatiluwih di Bali yang dikelola dengan sistem subak",
    },
    credit: "Imacim, Wikimedia Commons, CC BY-SA 4.0",
  },
  theme5: {
    ...commons("Women_in_KRB.JPG"),
    alt: {
      en: "Muslim Sundanese women at the Bogor Botanical Gardens",
      id: "Perempuan Muslim Sunda di Kebun Raya Bogor",
    },
    credit: "Wikimedia Commons",
  },
  theme6: {
    ...commons("Cellphone_(Unsplash).jpg"),
    alt: {
      en: "A hand holding a smartphone",
      id: "Tangan memegang telepon pintar",
    },
    credit: "Unsplash, via Wikimedia Commons",
  },
  discussion: {
    ...commons("Pemateri_Seminar_Sedang_Memaparkan_Materi.jpg"),
    src: "/images/event-discussion.jpg",
    alt: {
      en: "A speaker presenting at a seminar",
      id: "Pemateri sedang memaparkan materi dalam seminar",
    },
    credit: "Petrussoeganda, Wikimedia Commons, CC BY-SA 4.0",
  },
  academy: {
    ...commons("Taklim_di_Pesantren_01.jpg"),
    src: "/images/event-academy.jpg",
    position: "72% 45%",
    alt: {
      en: "A class in session at a pesantren in Jambi",
      id: "Kegiatan belajar (taklim) di sebuah pesantren di Jambi",
    },
    credit: "Muhamad Izzul Fiqih, Wikimedia Commons",
  },
  "field-visit": {
    src: "/images/main-hero-2.jpg",
    alt: {
      en: "Researchers and community members in a civic dialogue at Nomina's library",
      id: "Peneliti dan anggota komunitas berdialog di perpustakaan Nomina",
    },
    credit: "Provided by Nomina",
  },
};

export type PhotoKey = keyof typeof photos;

/** Resolve a photo to a URL the browser can load. */
export function photoUrl(photo: Photo, width = 1600): string {
  if (photo.src.startsWith("/") || photo.src.startsWith("http")) return photo.src;
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(photo.src)}?width=${width}`;
}

/** The three photos in the home page slider, in order. */
export const heroSlides: Photo[] = [photos.hero1, photos.hero2, photos.hero3];

export const themePhoto: Record<number, Photo> = {
  1: photos.theme1,
  2: photos.theme2,
  3: photos.theme3,
  4: photos.theme4,
  5: photos.theme5,
  6: photos.theme6,
};
