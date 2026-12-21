import { Photo } from "@/components/ui/Photo";
import { heroPhoto } from "@/lib/images";
import { site } from "@/data/site";
import { BookSlotButton, WhatsAppButton } from "@/components/ui/Button";
import { ArrowDown } from "@/components/ui/Icons";

/**
 * Static, light hero: one bright photograph, one headline, one action.
 * (No scroll story — it paints immediately and costs a single image request.)
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex flex-col overflow-hidden bg-paper text-ink md:min-h-[100svh]">
      {/* Desktop: the photo fills the hero behind the type. Phones: it becomes a framed card under the buttons (see below). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(100deg,rgb(243_244_239/0.92)_0%,rgb(243_244_239/0.7)_38%,rgb(243_244_239/0)_70%)] md:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-40 bg-gradient-to-t from-ink/25 to-transparent md:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem] bg-[radial-gradient(70%_70%_at_20%_0%,rgb(91_209_123/0.14),transparent)] md:hidden" />

      <div className="container-bs flex flex-1 flex-col justify-start pt-[calc(var(--header-h)+2.5rem)] md:justify-center md:pb-28 md:pt-[var(--header-h)]">
        <p className="eyebrow flex items-center gap-3 text-ink/65">
          <span className="h-[7px] w-[7px] rounded-full bg-green" aria-hidden />
          Digital growth agency · Worldwide
        </p>
        <h1 id="hero-title" className="font-display-tight mt-6 max-w-[11ch] text-[clamp(3.4rem,9.5vw,9rem)] font-semibold">
          {site.name}
          <span className="mt-3 block font-serif text-[0.46em] font-normal italic leading-[1.05] tracking-[-0.01em] text-green-deep">
            {site.tagline}.
          </span>
        </h1>
        <p className="mt-8 max-w-md text-lg leading-relaxed text-ink/70">
          Websites, search, social and ads — built as one system that turns attention into enquiries, and enquiries into growth.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <BookSlotButton variant="dark" size="lg" className="w-full sm:w-auto">
            Book Slot
          </BookSlotButton>
          <WhatsAppButton size="lg" className="w-full sm:w-auto">
            Start Growing
          </WhatsAppButton>
        </div>
      </div>

      <div className="container-bs relative mt-10 pb-24 md:absolute md:inset-0 md:-z-20 md:m-0 md:max-w-none md:p-0">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(13,42,23,0.45)] md:aspect-auto md:h-full md:rounded-none md:shadow-none">
          <Photo
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            fill
            priority
            quality={85}
            sizes="(max-width: 767px) 92vw, 100vw"
            className="object-cover"
            style={{ objectPosition: heroPhoto.position }}
          />
        </div>
      </div>

      <a href="#services" aria-label="Scroll to services" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-ink/50 transition-colors hover:text-ink md:block">
        <ArrowDown size={20} />
      </a>
    </section>
  );
}
