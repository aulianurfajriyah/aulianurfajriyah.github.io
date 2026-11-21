"use client";

import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { resume } from "@/data/resume";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ModeToggle } from "@/components/mode-toggle";
import JournalSpreadCarousel from "@/components/ui/journal-spread-carousel";
import { CircularGallery } from "@/components/ui/circular-gallery";
import {
  ContainerAnimated,
  ContainerScroll,
  ContainerStagger,
  ContainerSticky,
  GalleryCol,
  GalleryContainer,
} from "@/components/ui/animated-gallery";
import { journalSpreads } from "@/data/journal";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Globe2,
  Headset,
  Layers,
  Laptop,
  Linkedin,
  Mail,
  MapPin,
  Palette,
  Rocket,
  Smartphone,
  Trees,
} from "lucide-react";
import { StepsPath, type PathStep } from "@/components/ui/cd-steps-path";
import { useTheme } from "next-themes";

const EXPERIENCE_ICONS: Record<string, ReactNode> = {
  Learner: <Smartphone className="size-5" aria-hidden />,
  "Senior IT Engineer": <Globe2 className="size-5" aria-hidden />,
  "Junior IT Engineer": <Layers className="size-5" aria-hidden />,
  "IT Engineer": <Laptop className="size-5" aria-hidden />,
  "WordPress Engineer Intern": <Trees className="size-5" aria-hidden />,
  "Project Manager and CFO": <Rocket className="size-5" aria-hidden />,
  Helpdesk: <Headset className="size-5" aria-hidden />,
  "Creative Team": <Palette className="size-5" aria-hidden />,
};
const NAV = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#awards", label: "Awards" },
  { href: "#contact", label: "Contact" },
];

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

/* ---------- Pieces ---------- */

function Portrait({ alt }: { alt: string }) {
  // Recreates the arch composition from the reference photo,
  // using the transparent cut-out so the colours follow the theme.
  return (
    <div className="relative mx-auto -mb-[7.6%] -mt-[28%] aspect-[1080/1250] w-full max-w-[600px] md:max-w-[min(440px,58svh)]">
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ originY: 1 }}
        className="absolute left-[19.6%] top-[27.4%] h-[66%] w-[47.7%] rounded-t-full bg-violet"
      />
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        style={{ originY: 1 }}
        className="absolute left-[54.6%] top-[47.4%] h-[46%] w-[32.4%] rounded-t-full bg-violet-deep"
      />
      {/* The photo is clipped flat along the arches' bottom edge */}
      <div className="absolute inset-x-0 bottom-[6.6%] top-0 overflow-hidden">
      <motion.img
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        src="/assets/img/aulia-cutout.webp"
        alt={alt}
        width={1200}
        height={1505}
        className="absolute bottom-[-3.5%] left-[15%] w-[60%] select-none"
        draggable={false}
      />
      </div>
    </div>
  );
}

function SectionHead({
  index,
  label,
  title,
  aside,
  className,
}: {
  index: string;
  label: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-6 border-t border-foreground/80 pt-5 md:grid-cols-12 ${
        className ?? "mb-10 md:mb-14"
      }`}
    >
      <p className="eyebrow md:col-span-3">
        <span className="text-pop">{index}</span> / {label}
      </p>
      <h2 className="font-display text-4xl leading-[1.05] md:col-span-6 md:text-5xl">
        {title}
      </h2>
      {aside && (
        <div className="text-sm text-muted-foreground md:col-span-3 md:text-right">
          {aside}
        </div>
      )}
    </div>
  );
}

function DetailSheet({
  trigger,
  eyebrow,
  title,
  subtitle,
  tags,
  body,
  open,
  onOpenChange,
  images,
}: {
  images?: { src: string; alt: string }[];
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  eyebrow: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  body: string;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent
        className={`w-full border-l-border bg-background p-0 ${
          images && images.length > 0 ? "sm:max-w-md xl:max-w-xl" : "sm:max-w-xl"
        }`}
      >
        {/* Large screens: pictures sit in the dimmed space to the left of the drawer */}
        {images && images.length > 0 && (
          <ProjectGallery images={images} onClose={() => onOpenChange?.(false)} />
        )}
        <div className="h-full overflow-y-auto p-6">
        <SheetHeader className="mb-8 space-y-4 pt-6 text-left">
          <p className="eyebrow">{eyebrow}</p>
          <SheetTitle className="font-display text-4xl font-normal leading-tight">
            {title}
          </SheetTitle>
          {subtitle && (
            <SheetDescription className="text-base text-muted-foreground">
              {subtitle}
            </SheetDescription>
          )}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </SheetHeader>
        {/* Smaller screens: no room beside the drawer, so pictures stay inside it */}
        {images && images.length > 0 && (
          <div className="mb-8 grid gap-3 min-[900px]:hidden">
            {images.map((im) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={im.src}
                src={im.src}
                alt={im.alt}
                loading="lazy"
                className="w-full rounded-xl border border-border bg-muted object-cover"
              />
            ))}
          </div>
        )}
        <div className="whitespace-pre-line text-[15px] leading-relaxed text-foreground/85">
          {body}
        </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Project pictures on a draggable 3D ring in the dimmed area beside the drawer (screens 900px and wider). */
function ProjectGallery({
  images,
  onClose,
}: {
  images: { src: string; alt: string }[];
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-y-0 right-full hidden w-[calc(100vw-100%)] p-6 min-[900px]:block">
      <CircularGallery
        items={images.map((im) => ({ ...im, caption: im.alt }))}
        onBackgroundClick={onClose}
      />
    </div>
  );
}

type Project = (typeof resume.projects)[number];

function ProjectCard({
  project,
  index,
  onOpen,
  tile = false,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
  tile?: boolean;
}) {
  const cover = "images" in project ? project.images?.[0] : undefined;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group pointer-events-auto relative block w-full overflow-hidden rounded-xl border border-border bg-card text-left shadow transition-colors hover:border-violet/60 ${
        tile ? "aspect-[16/10] [@media(max-height:700px)]:aspect-[2/1]" : "min-h-[220px]"
      }`}
    >
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-[0.16] transition-opacity duration-500 group-hover:opacity-30 dark:opacity-25"
        />
      )}
      <div
        className={`relative flex h-full flex-col justify-between ${
          tile ? "gap-1 p-3 lg:p-4 xl:p-5" : "gap-6 p-5 lg:p-7"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <span className={`font-mono text-muted-foreground ${tile ? "text-[10px] lg:text-[11px]" : "text-xs"}`}>
            {String(index + 1).padStart(2, "0")} — {project.period}
          </span>
          <span className={`flex shrink-0 ${tile ? "h-7 w-7" : "h-9 w-9"} items-center justify-center rounded-full border border-border bg-background/70 transition-colors group-hover:border-violet group-hover:bg-violet group-hover:text-primary-foreground`}>
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <div>
          <h3
            className={`font-display leading-tight ${
              tile ? "line-clamp-2 text-base lg:text-lg xl:text-2xl [@media(max-height:700px)]:line-clamp-1 [@media(max-height:700px)]:text-base" : "text-2xl lg:text-[2rem]"
            }`}
          >
            {project.name}
          </h3>
          <p className={`mt-1 truncate text-violet dark:text-primary ${tile ? "text-xs lg:text-sm" : "text-sm"}`}>
            {project.role}
          </p>
          {project.tags && (
            <div className={`mt-3 flex-wrap gap-1.5 ${tile ? "hidden xl:flex" : "flex"}`}>
              {project.tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-secondary/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-secondary-foreground/80"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

/* ---------- Page ---------- */

export default function Home() {
  const {
    personal,
    education,
    experience,
    projects,
    skills,
    achievements,
    organizations,
  } = resume;

  const { scrollYProgress, scrollY } = useScroll();
  const [isMd, setIsMd] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setIsMd(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  // Extra upward travel for the hero (parallax): up to 260px over the first 430px of scroll.
  const heroY = useTransform(scrollY, (v) => (isMd ? -Math.min(Math.max(v, 0), 430) * 0.6 : 0));
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const wins = achievements.filter((a) =>
    a.title.toLowerCase().includes("1st")
  ).length;

  const { resolvedTheme } = useTheme();

  const [openRole, setOpenRole] = useState<number | null>(null);
  const [openProject, setOpenProject] = useState<number | null>(null);
  const journeyRoles = [...experience].reverse();
  const journey: PathStep[] = journeyRoles.map((e) => ({
    id: e.company + e.period,
    title: e.company,
    subtitle: e.role,
    icon: EXPERIENCE_ICONS[e.role],
    year: e.period.match(/\d{4}/)?.[0],
    period: e.period.replace(" - ", " – "),
  }));

  const stats = [
    { value: String(wins), label: "First-place wins, national & international" },
    { value: String(experience.length), label: "Roles across teams & startups" },
    { value: String(projects.length), label: "Featured product builds" },
  ];

  return (
    <main className="relative min-h-screen overflow-x-clip">
      <motion.div
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-pop"
        style={{ scaleX }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">
            Aulia<span className="text-pop">.</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm md:flex">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button
              asChild
              size="sm"
              className="hidden rounded-full px-4 sm:inline-flex"
            >
              <a href={`mailto:${personal.email}`}>Say hello</a>
            </Button>
            <ModeToggle />
          </div>
        </div>
      </header>

      {/* Hero: on tablet and up it scrolls away faster than the page, uncovering the Selected work title */}
      <motion.div style={{ y: heroY }} className="relative z-10 bg-background">
      <section className="container mx-auto grid items-center gap-8 px-5 pb-10 pt-10 md:grid-cols-12 md:pb-14 md:pt-12">
        <ContainerStagger className="md:col-span-7 lg:col-span-6">
          <h1 className="sr-only">{personal.name}</h1>
          <ContainerAnimated aria-hidden="true">
            <p className="font-display text-[clamp(2.25rem,min(5vw,9svh),4.25rem)] leading-[1]">
              <em className="font-light text-violet-deep dark:text-primary">Aulia</em> Nur
            </p>
          </ContainerAnimated>
          <ContainerAnimated aria-hidden="true">
            <p className="font-display text-[clamp(2.25rem,min(5vw,9svh),4.25rem)] leading-[1]">
              Fajriyah
            </p>
          </ContainerAnimated>
          <ContainerAnimated className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg [@media(max-height:700px)]:md:mt-4 [@media(max-height:700px)]:md:text-base">
            I&apos;m a software developer building for the web, iOS, and macOS,
            from city-scale digital twins and WebGIS platforms to SwiftUI apps
            people carry every day.
          </ContainerAnimated>
          <ContainerAnimated className="mt-8 flex flex-wrap items-center gap-3 [@media(max-height:700px)]:md:mt-5">
            <Button asChild size="lg" className="h-11 rounded-full px-6">
              <a href="#experience">
                See my experience <ArrowRight className="ml-1 h-4 w-4" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-full border-foreground/20 bg-transparent"
            >
              <a
                href={`https://linkedin.com/in/${personal.linkedin}`}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-full border-foreground/20 bg-transparent"
            >
              <a
                href={personal.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
            </Button>
          </ContainerAnimated>
        </ContainerStagger>
        <div className="pointer-events-none mt-6 md:col-span-5 md:mt-0 lg:col-span-6">
          <Portrait alt={personal.name} />
        </div>
      </section>
      </motion.div>

      {/* 01 / Selected work: project cards on a 3D wall that flattens as you scroll */}
      <section id="work" className="relative">
        {/* Phones: a heading and a plain list */}
        <div className="container mx-auto px-5 md:hidden">
          <SectionHead
            index="01"
            label="Selected work"
            title="Products, prototypes and competition builds."
            aside="Tap a project to see it in full."
          />
        </div>
        <div className="container mx-auto grid gap-4 px-5 pb-8 md:hidden">
          {projects.map((p, i) => (
            <ProjectCard key={p.name} project={p} index={i} onOpen={() => setOpenProject(i)} />
          ))}
        </div>

        {/* Tablet and up: tilted cards right under the hero, flattening as you scroll */}
        {/* Tablet and up: tilted cards tucked under the hero; the title sits in the space the hero uncovers */}
        <ContainerScroll className="relative z-0 -mt-[220px] hidden h-[260vh] md:block">
          <ContainerSticky className="pointer-events-none flex h-svh flex-col items-center px-5 pb-4 pt-[76px]">
            <div className="pointer-events-auto flex h-[144px] w-full max-w-[min(1280px,calc((100svh-244px)*2.1))] items-end [@media(max-height:700px)]:max-w-[min(1280px,calc((100svh-252px)*2.6))] justify-between gap-6 pb-12">
              <div>
                <p className="eyebrow">
                  <span className="text-pop">01</span> / Selected work
                </p>
                <h2 className="mt-2 font-display text-2xl leading-tight lg:text-3xl">
                  Products, prototypes and competition builds.
                </h2>
              </div>
              <p className="hidden shrink-0 text-sm text-muted-foreground lg:block">
                Tap a project to see it in full.
              </p>
            </div>
            {/* 4 columns x 3 rows, sized from the screen height so every card always fits */}
            <GalleryContainer
              scaleRange={[1, 1]}
              style={{ transformOrigin: "50% 0%" }}
              className="mx-auto h-auto w-full max-w-[min(1280px,calc((100svh-244px)*2.1))] grid-cols-4 [@media(max-height:700px)]:max-w-[min(1280px,calc((100svh-252px)*2.6))]"
            >
              {[0, 1, 2, 3].map((c) => (
                <GalleryCol key={c} yRange={c % 2 ? ["6%", "0%"] : ["0%", "0%"]}>
                  {projects.map((p, i) =>
                    i % 4 === c ? (
                      <ProjectCard
                        key={p.name}
                        project={p}
                        index={i}
                        tile
                        onOpen={() => setOpenProject(i)}
                      />
                    ) : null
                  )}
                </GalleryCol>
              ))}
            </GalleryContainer>
          </ContainerSticky>
        </ContainerScroll>

        {openProject !== null && projects[openProject] && (
          <DetailSheet
            open
            onOpenChange={(o) => !o && setOpenProject(null)}
            eyebrow={`Project ${String(openProject + 1).padStart(2, "0")} · ${projects[openProject].period}`}
            title={projects[openProject].name}
            subtitle={
              "org" in projects[openProject] && projects[openProject].org
                ? `${projects[openProject].role} · ${projects[openProject].org}`
                : projects[openProject].role
            }
            tags={projects[openProject].tags}
            images={(projects[openProject].images ?? []).map((src, k) => ({
              src,
              alt: `${projects[openProject].name}, image ${k + 1}`,
            }))}
            body={projects[openProject].description}
          />
        )}
      </section>

      <div className="container mx-auto space-y-28 px-5 py-24 md:space-y-36 md:py-32">
        {/* About */}
        <motion.section {...reveal} className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow md:col-span-3">
            <span className="text-pop">02</span> / About
          </p>
          <div className="md:col-span-9">
            <p className="font-display text-xl font-light leading-snug sm:text-2xl md:text-[1.8rem] md:leading-[1.35]">
              {personal.bio}
            </p>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-violet" /> {personal.location}
              </span>
              <a
                href={`mailto:${personal.email}`}
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <Mail className="h-4 w-4 text-violet" /> {personal.email}
              </a>
            </div>
            <div className="mt-10 grid divide-y divide-border rounded-2xl border border-border bg-card/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {stats.map((st) => (
                <div key={st.label} className="flex items-baseline gap-4 px-6 py-6">
                  <span className="font-display text-5xl text-violet">{st.value}</span>
                  <span className="max-w-[14rem] text-sm text-muted-foreground">
                    {st.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>


        {/* Experience */}
        <motion.section {...reveal} id="experience">
          <SectionHead
            index="03"
            label="Experience"
            title="Where I've worked and what I've owned."
          />
          <div>
            <StepsPath
              steps={journey}
              defaultStep={journey.length - 1}
              theme={resolvedTheme === "dark" ? "dark" : "light"}
              accentColor="#7846ff"
              showHeader={false}
              loop={false}
              showNext={false}
              hint="Drag the knob or swipe the cards · tap a card for the full story"
              onCardClick={(i) => setOpenRole(i)}
            />
            {openRole !== null && journeyRoles[openRole] && (
              <DetailSheet
                open
                onOpenChange={(o) => !o && setOpenRole(null)}
                eyebrow={journeyRoles[openRole].period}
                title={journeyRoles[openRole].role}
                subtitle={journeyRoles[openRole].company}
                body={journeyRoles[openRole].description}
              />
            )}
          </div>
        </motion.section>

        {/* Education + Skills */}
        <motion.section {...reveal} className="grid gap-6 md:grid-cols-12">
          <div className="rounded-2xl bg-violet-deep p-8 text-[#f3eee6] md:col-span-7 md:p-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f3eee6]/60">
              <span className="text-[#a88bff]">04</span> / Education
            </p>
            {education.map((ed) => (
              <div key={ed.school} className="mt-8">
                <p className="font-mono text-xs text-[#f3eee6]/60">{ed.year}</p>
                <h3 className="mt-2 font-display text-4xl leading-tight md:text-5xl">
                  {ed.school}
                </h3>
                <p className="mt-1 text-lg text-[#f3eee6]/80">{ed.degree}</p>
                {ed.thesis && (
                  <div className="mt-8 border-t border-[#f3eee6]/15 pt-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f3eee6]/60">
                      Thesis
                    </p>
                    <p className="mt-2 leading-relaxed text-[#f3eee6]/85">
                      {ed.thesis}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 md:col-span-5 md:p-10">
            <p className="eyebrow">
              <span className="text-pop">05</span> / Toolkit
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {skills.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-violet hover:text-violet"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* Awards */}
        <motion.section {...reveal} id="awards">
          <SectionHead
            index="06"
            label="Honors"
            title="Awards and recognition."
            aside={`${wins} first-place finishes`}
          />
          <ol className="divide-y divide-border border-b border-border">
            {achievements.map((a) => {
              const first = a.title.toLowerCase().includes("1st");
              return (
                <li key={a.title}>
                  <DetailSheet
                    eyebrow={a.date}
                    title={a.title}
                    body={a.description || "No further details."}
                    trigger={
                      <button className="group grid w-full gap-2 py-6 text-left md:grid-cols-12 md:items-baseline md:gap-6">
                        <span className="font-mono text-xs text-muted-foreground md:col-span-3">
                          {a.date}
                        </span>
                        <span className="text-lg leading-snug transition-colors group-hover:text-violet md:col-span-8 md:text-xl">
                          {a.title}
                        </span>
                        <span className="md:col-span-1 md:text-right">
                          {first && (
                            <span className="inline-block rounded-full bg-pop px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                              1st
                            </span>
                          )}
                        </span>
                      </button>
                    }
                  />
                </li>
              );
            })}
          </ol>
        </motion.section>

        {/* Organizations */}
        <motion.section {...reveal}>
          <SectionHead
            index="07"
            label="Community"
            title="Leadership and volunteering."
            className="mb-0 md:mb-0"
          />
          <JournalSpreadCarousel
            spreads={journalSpreads}
            height="clamp(480px, 68vh, 680px)"
            autoPlay={4200}
            className="mb-10"
          />
          <div className="grid gap-5 md:grid-cols-3">
            {organizations.map((o) => (
              <DetailSheet
                key={o.name}
                eyebrow={o.period}
                title={o.name}
                subtitle={o.role}
                body={o.description}
                trigger={
                  <button className="group flex h-full flex-col rounded-2xl border border-border p-7 text-left transition-colors hover:border-violet/60 hover:bg-card">
                    <span className="font-mono text-xs text-muted-foreground">
                      {o.period}
                    </span>
                    <h3 className="mt-6 font-display text-3xl leading-tight">
                      {o.name}
                    </h3>
                    <p className="mt-2 text-sm text-violet">{o.role}</p>
                    <p className="mt-4 line-clamp-3 flex-grow text-sm leading-relaxed text-muted-foreground">
                      {o.description}
                    </p>
                    <span className="mt-6 flex items-center gap-1 text-sm font-medium">
                      Read more
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                }
              />
            ))}
          </div>
        </motion.section>
      </div>

      {/* Contact / Footer */}
      <footer id="contact" className="bg-[#17151c] text-[#f3eee6] dark:bg-[#0c0b09]">
        <div className="container mx-auto px-5 pb-10 pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f3eee6]/55">
            <span className="text-[#a88bff]">08</span> / Contact
          </p>
          <h2 className="mt-6 max-w-4xl font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.02]">
            Let&apos;s build something{" "}
            <em className="font-light text-[#a88bff]">useful</em> together.
          </h2>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${personal.email}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#f3eee6] px-7 text-sm font-medium text-[#17151c] transition-colors hover:bg-white"
            >
              <Mail className="h-4 w-4" /> {personal.email}
            </a>
            <Link
              href="/feedback"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-[#f3eee6]/25 px-7 text-sm font-medium transition-colors hover:border-[#f3eee6]/60"
            >
              Leave feedback <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-24 flex flex-col justify-between gap-4 border-t border-[#f3eee6]/15 pt-6 text-sm text-[#f3eee6]/55 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {personal.name}
            </p>
            <div className="flex gap-6">
              <a
                href={`https://linkedin.com/in/${personal.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#f3eee6]"
              >
                LinkedIn
              </a>
              <a
                href={`https://instagram.com/${personal.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#f3eee6]"
              >
                Instagram
              </a>
              <a
                href={personal.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#f3eee6]"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
