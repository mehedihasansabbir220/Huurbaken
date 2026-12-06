import { BeaconRays } from './BeaconRays';
import { Container } from './Container';

type Props = { eyebrow?: string; title: string; lead?: string; children?: React.ReactNode };

/** Sand page header for inner pages: eyebrow, the page's only h1, lead (design system §4, §7). */
export function PageHero({ eyebrow, title, lead, children }: Props) {
  return (
    <section data-section="page-hero" className="relative overflow-hidden bg-sand-50 py-12 md:py-16 lg:py-20">
      <BeaconRays className="absolute -top-24 -right-24 hidden w-[30rem] opacity-25 md:block" />
      <Container className="relative">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 max-w-[20ch] text-h1">{title}</h1>
        {lead && <p className="mt-5 max-w-[55ch] text-lead text-stone-500">{lead}</p>}
        {children}
      </Container>
    </section>
  );
}
