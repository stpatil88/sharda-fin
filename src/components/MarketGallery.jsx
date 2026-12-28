import Image from 'next/image';

// Free-to-use photos from unsplash.com
const PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1745270917233-65e776a47547',
    alt: 'Green and red candlestick chart climbing on a dark screen',
    title: 'Track the market',
    text: 'Live prices, charts and indicators in one place.',
  },
  {
    src: 'https://images.unsplash.com/photo-1707761918029-1295034aa31e',
    alt: 'Calculator on a desk beside printed and on-screen financial charts',
    title: 'Invest for growth',
    text: 'Plan SIPs and mutual funds for long-term goals.',
  },
  {
    src: 'https://images.unsplash.com/photo-1645226880663-81561dcab0ae',
    alt: 'Hand holding a phone in front of a large blue stock chart',
    title: 'Trade from anywhere',
    text: 'Open a Demat account and start online.',
  },
];

export default function MarketGallery() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
        {PHOTOS.map((photo) => (
          <figure key={photo.src} className="relative h-64 lg:h-80 rounded-xl overflow-hidden shadow-lg group">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              quality={90}
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-5 pt-16 bg-gradient-to-t from-black/85 to-transparent text-white">
              <h3 className="text-xl font-semibold">{photo.title}</h3>
              <p className="text-sm">{photo.text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
