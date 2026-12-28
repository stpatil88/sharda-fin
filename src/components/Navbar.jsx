import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { Menu, X, Phone } from 'lucide-react';
import { CONTACT } from '../utils/constants';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Learn Trading', href: '/learn-trading' },
    { name: 'Demat Account', href: '/demat-account' },
    { name: 'Market News', href: '/market-news' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white shadow-lg' : 'bg-white/90 backdrop-blur'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 flex-shrink-0">
            <span className="bg-[#022445] rounded-lg px-1.5 py-1">
              <Image src="/logo-mark.png" alt="" width={117} height={44} priority className="h-6 sm:h-10 w-auto" />
            </span>
            <span className="text-base sm:text-lg font-bold text-gray-900 whitespace-nowrap">
              Sharada Financial
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex flex-1 items-center justify-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                className={`px-2.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  pathname === item.href
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden xl:flex items-center gap-2 flex-shrink-0">
            <Link
              href={CONTACT.PHONE_HREF}
              aria-label={`Call ${CONTACT.PHONE_DISPLAY}`}
              title={CONTACT.PHONE_DISPLAY}
              className="p-2 rounded-lg text-gray-600 hover:text-primary-600 hover:bg-gray-100 transition-colors duration-200"
            >
              <Phone className="w-5 h-5" />
            </Link>
            <button
              onClick={() => window.open('https://angel-one.onelink.me/Wjgr/3mc0nam3', '_blank')}
              className="btn-primary text-sm whitespace-nowrap"
            >
              Open Demat Account
            </button>
          </div>

          <div className="flex items-center gap-1 xl:ml-2">
            <ThemeToggle />
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
              className="xl:hidden p-2 rounded-lg text-gray-600 hover:text-primary-600 hover:bg-gray-100 transition-colors duration-200"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="xl:hidden bg-white border-t border-gray-200 shadow-lg">
            <div className="px-4 py-4 space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block text-gray-700 hover:text-primary-600 font-medium py-2 transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-200 space-y-3">
                <Link
                  href={CONTACT.PHONE_HREF}
                  className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Phone className="w-4 h-4" />
                  <span>{CONTACT.PHONE_DISPLAY}</span>
                </Link>
                <button
                  onClick={() => {
                    window.open('https://angel-one.onelink.me/Wjgr/3mc0nam3', '_blank');
                    setIsMenuOpen(false);
                  }}
                  className="btn-primary w-full text-center"
                >
                  Open Demat Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
