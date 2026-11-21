import type { JournalSpread } from "@/components/ui/journal-spread-carousel";

/*
  Satu Surga journal — one spread per folder in the "Laporan" Drive folder
  (01 Ramadhan 2021 … 07 Ramadhan 2025). Photos come from each folder's
  documentation, its report PDF, or the matching "Katalog RK" photo.
  Followed by one paper page for each of the other organizations.
*/

const img = (name: string) => `/assets/img/satu-surga/${name}.webp`;

export const journalSpreads: JournalSpread[] = [
  {
    id: "ramadhan-2021",
    label: "Ramadhan 2021",
    image: img("2021-bg"),
    imagePosition: "50% 42%",
    alt: "Handing over a donation package at Yayasan Gotong Royong",
    prints: [
      { src: img("2021-b"), x: 71, y: 8, w: 21, rotate: 6, caption: "dawn rounds" },
      { src: img("2021-c"), x: 74, y: 52, w: 19, rotate: -4, tape: true },
    ],
    notes: [
      {
        x: 5,
        y: 66,
        w: 32,
        rotate: -2,
        title: "Ramadhan 2021",
        body: "Where it started: a few friends and a Sedekah Subuh.",
      },
    ],
  },
  {
    id: "sepatu-surga",
    label: "Sepatu Surga",
    image: img("sepatu-bg"),
    alt: "Donated shoes and parcels laid out before distribution",
    prints: [
      { src: img("sepatu-a"), x: 6, y: 52, w: 20, rotate: -5, caption: "nasi box" },
      { src: img("sepatu-b"), x: 73, y: 50, w: 20, rotate: 6, tape: true },
    ],
    notes: [
      { x: 6, y: 6, w: 44, style: "ink", title: "Sepatu Surga", body: "Shoes and parcels, packed by hand." },
    ],
  },
  {
    id: "ramadhan-2022",
    label: "Ramadhan 2022",
    image: img("2022-bg"),
    alt: "Volunteers and children gathered for a group photo",
    prints: [
      { src: img("2022-a"), x: 72, y: 7, w: 21, rotate: 5, caption: "Atap Langit" },
      { src: img("2022-b"), x: 74, y: 54, w: 19, rotate: -4, tape: true },
    ],
    notes: [
      { x: 5, y: 66, w: 30, rotate: -3, title: "Ramadhan 2022", body: "Second Ramadhan together." },
    ],
  },
  {
    id: "rajab-2023",
    label: "Rajab 2023",
    image: img("rajab-bg"),
    alt: "Satu Surga volunteers during the Rajab 2023 visit",
    notes: [
      { x: 5, y: 6, w: 40, style: "ink", title: "Rajab 2023", body: "Not only in Ramadhan." },
    ],
  },
  {
    id: "ramadhan-2023",
    label: "Ramadhan 2023",
    image: img("2023-bg"),
    alt: "Satu Surga with Rumah Kepemimpinan",
    prints: [
      { src: img("2023-a"), x: 6, y: 50, w: 21, rotate: -6, caption: "x Rumah Kepemimpinan" },
      { src: img("2023-b"), x: 75, y: 48, w: 19, rotate: 5, tape: true },
    ],
    notes: [
      { x: 30, y: 5, w: 42, style: "ink", title: "Ramadhan 2023", body: "Together with Rumah Kepemimpinan." },
    ],
  },
  {
    id: "ramadhan-2024",
    label: "Ramadhan 2024",
    image: img("2024-bg"),
    alt: "Volunteers at Bina Siwi",
    prints: [
      { src: img("2024-a"), x: 72, y: 7, w: 21, rotate: 6, caption: "PA Bima Bhakti" },
      { src: img("2024-b"), x: 74, y: 53, w: 19, rotate: -5, tape: true, caption: "x IKPMJ" },
    ],
    notes: [
      { x: 5, y: 68, w: 28, rotate: -3, title: "Ramadhan 2024", body: "Bina Siwi, Bima Bhakti and IKPMJ." },
    ],
  },
  {
    id: "ramadhan-2025",
    label: "Ramadhan 2025",
    image: img("2025-bg"),
    alt: "Satu Surga volunteers in Ramadhan 2025",
    prints: [
      { src: img("2025-a"), x: 6, y: 9, w: 22, rotate: -5, caption: "on the road" },
      { src: img("2025-b"), x: 74, y: 52, w: 19, rotate: 6, tape: true },
    ],
    notes: [
      { x: 60, y: 6, w: 32, rotate: 2, title: "Ramadhan 2025", body: "Seventh Ramadhan together." },
    ],
  },
  {
    id: "kmteti",
    label: "KMTETI",
    paper: "#ece6f8",
    prints: [
      { src: img("kmteti-2021"), x: 6, y: 8, w: 30, rotate: -4, caption: "2021 · Bendahara 1", aspect: "1 / 1" },
      { src: img("kmteti-2022"), x: 60, y: 14, w: 30, rotate: 4, caption: "2022 · Bendahara Umum", aspect: "1 / 1" },
    ],
    notes: [
      { x: 36, y: 66, w: 28, rotate: -2, title: "KMTETI", body: "Treasurer, two cabinets in a row." },
    ],
  },
  {
    id: "find-it",
    label: "FIND IT",
    image: img("findit-bg"),
    imagePosition: "50% 55%",
    alt: "FIND IT committee in front of the DTETI building at UGM",
    notes: [
      { x: 64, y: 70, w: 30, rotate: 2, title: "FIND IT 2021", body: "Public Relations and Publication." },
    ],
  },
];
