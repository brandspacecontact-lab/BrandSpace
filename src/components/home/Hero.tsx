import { Photo } from "@/components/ui/Photo";
import { heroPhoto } from "@/lib/images";
import { site } from "@/data/site";
import { WhatsAppButton, TextLink } from "@/components/ui/Button";
import { ArrowDown } from "@/components/ui/Icons";

/**
 * Static, light hero: one bright photograph, one headline, one action.
 * (No scroll story — it paints immediately and costs a single image request.)
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-paper text-ink">
      <Photo
        src={heroPhoto.src}
        alt={heroPhoto.alt}
        fill
        priority
        quality={85}
        sizes="100vw"
        className="-z-10 object-cover"
        style={{ objectPosition: heroPhoto.position }}
      />
      {/* Keep the left (type) side airy; let the photograph breathe on the right. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(243_244_239/0.92)_0%,rgb(243_244_239/0.7)_38%,rgb(243_244_239/0)_70%)] max-md:bg-[linear-gradient(180deg,rgb(243_244_239/0.96)_0%,rgb(243_244_239/0.84)_55%,rgb(243_244_239/0)_88%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink/25 to-transparent" />

      <div className="container-bs flex flex-1 flex-col justify-start pb-28 pt-[calc(var(--header-h)+clamp(3rem,12svh,8rem))] md:justify-center md:pt-[var(--header-h)]">
        <p className="eyebrow flex items-center gap-3 text-ink/65">
          <span className="h-[7px] w-[7px] rounded-full bg-green" aria-hidden />
          Digital growth agency · Prayagraj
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
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <WhatsAppButton size="lg">Start Growing</WhatsAppButton>
          <TextLink href="#services" className="text-ink">Explore what we do</TextLink>
        </div>
      </div>

      <a href="#services" aria-label="Scroll to services" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-ink/50 transition-colors hover:text-ink md:block">
        <ArrowDown size={20} />
      </a>
    </section>
  );
}
