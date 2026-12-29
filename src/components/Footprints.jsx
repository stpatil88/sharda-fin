import { MapPin } from 'lucide-react';
import { CONTACT } from '../utils/constants';

// Kopargaon (19.88 N, 74.48 E) as a position on public/world-map.svg,
// which spans longitude -180..180 and latitude 84 down to -56
const PIN = { left: '70.69%', top: '45.8%' };

export default function Footprints() {
  return (
    <section className="py-20 bg-primary-900 text-white" aria-labelledby="footprints-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="footprints-title" className="text-3xl md:text-4xl font-bold text-center mb-12">
          Our Footprints
        </h2>

        <div className="relative mb-24 sm:mb-12">
          {/* Plain img: a local vector file needs no image optimisation */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/world-map.svg" alt="World map with our office marked in Kopargaon, India" width="1000" height="388" className="w-full h-auto" loading="lazy" />
          <div className="absolute" style={PIN}>
            <MapPin className="absolute -translate-x-1/2 -translate-y-full w-7 h-7 sm:w-10 sm:h-10 fill-accent text-primary-900" aria-hidden="true" />
            <a
              href={CONTACT.MAP_HREF}
              target="_blank"
              rel="noreferrer"
              className="absolute top-2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-4 py-2 text-center shadow-xl text-primary-900"
            >
              <span className="block text-sm sm:text-base font-semibold">Sharada Financial</span>
              <span className="block text-xs sm:text-sm">Kopargaon, Maharashtra</span>
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-10 border-t border-white/15 pt-10">
          <div>
            <h3 className="text-xl font-semibold mb-3">Head Office</h3>
            <address className="not-italic leading-relaxed text-gray-300">
              {CONTACT.ADDRESS_LINES.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </address>
          </div>
          <div className="md:text-right">
            <h3 className="text-xl font-semibold mb-3">Support</h3>
            <p className="leading-relaxed text-gray-300">
              <a href={`mailto:${CONTACT.EMAIL}`} className="block break-all hover:text-accent">{CONTACT.EMAIL}</a>
              <a href={CONTACT.PHONE_HREF} className="block hover:text-accent">{CONTACT.PHONE_DISPLAY}</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
