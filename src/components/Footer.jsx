import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { CONTACT } from '../utils/constants';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'About Us', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Demat Account', href: '/demat-account' },
    { name: 'Market News', href: '/market-news' },
    { name: 'Contact', href: '/contact' },
  ];

  const services = [
    { name: 'Demat Account', href: '/services#demat' },
    { name: 'Mutual Funds', href: '/services#mutual-funds' },
    { name: 'Insurance', href: '/services#insurance' },
    { name: 'Loans', href: '/services#loans' },
  ];

  return (
    <footer className="bg-primary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Company Info */}
          <div className="space-y-6">
            <Image
              src="/logo.png"
              alt="Sharada Financial - Empowering Your Financial Journey"
              width={600}
              height={358}
              sizes="300px"
              className="w-full max-w-[300px] h-auto rounded-xl"
            />
            <p className="text-gray-400 leading-relaxed">
              Empowering Smart Investments & Financial Awareness. Your trusted partner 
              for comprehensive financial services and market insights.
            </p>
            <div className="space-y-3">
              <a href={CONTACT.PHONE_HREF} className="flex items-center space-x-3 text-gray-400 hover:text-white">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{CONTACT.PHONE_DISPLAY}</span>
              </a>
              <a href={`mailto:${CONTACT.EMAIL}`} className="flex items-center space-x-3 text-gray-400 hover:text-white">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="break-all">{CONTACT.EMAIL}</span>
              </a>
              <div className="flex items-center space-x-3 text-gray-400">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <a href={CONTACT.MAP_HREF} target="_blank" rel="noreferrer" className="hover:text-white">
                  {CONTACT.ADDRESS_LINES.join(', ')}
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Our Services</h3>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.name}>
                  <Link
                    href={service.href}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="border-t border-primary-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm">
              © {currentYear} Sharada Financial Services. All rights reserved.
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-gray-400">
              <span>SEBI Registration No: INZ000161534</span>
              <span>•</span>
              <span>NSE Code: AP0397341801</span>
              <span>•</span>
              <span>MCX Code: MCX/AP/160734</span>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-primary-800 rounded-lg">
            <div className="flex items-start space-x-3">
              <ExternalLink className="w-5 h-5 text-secondary-300 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-gray-300">
                <p className="font-medium text-secondary-300 mb-1">Important Disclaimer</p>
                <p>
                  Investment in securities market is subject to market risks. Please read all scheme 
                  related documents carefully before investing. Past performance is not indicative of 
                  future results. Please consult your financial advisor before making any investment decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
