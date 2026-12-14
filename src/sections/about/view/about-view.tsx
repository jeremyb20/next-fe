'use client';

import { useTranslation } from '@/hooks/use-translation';

import AboutUs from '../about-us';
import AboutHero from '../about-hero';
// import AboutTeam from '../about-team';
// import AboutVision from '../about-vision';
// import AboutTestimonials from '../about-testimonials';

// ----------------------------------------------------------------------

export default function AboutView() {
  const { mounted } = useTranslation();

  return (
    <>
      {mounted && (
        <>
          <AboutHero />
          <AboutUs />
        </>
      )}

      {/* <AboutWhat /> */}

      {/* <AboutVision />

      <AboutTeam />

      <AboutTestimonials /> */}
    </>
  );
}
