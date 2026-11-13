"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa6";
import {
  Utensils,
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Our Menu", href: "/menu" },
  { name: "My Orders", href: "/customers-order" },
  { name: "Manager Dashboard", href: "/restaurant-dashboard/manager/overview" },
];

const socialLinks = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "https://www.instagram.com/",
  },
  {
    name: "Facebook",
    icon: FaFacebookF,
    href: "https://www.facebook.com/",
  },
  {
    name: "YouTube",
    icon: FaYoutube,
    href: "https://www.youtube.com/",
  },
];

export default function Footer() {
  const pathname = usePathname();
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  // Hide footer on dashboard pages
  if (pathname && (pathname.startsWith("/restaurant-dashboard") || pathname.startsWith("/dashboard"))) {
    return null;
  }

  return (
    <footer className="bg-brand-primary text-surface-cream">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Section */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gold text-brand-primary">
                <Utensils size={21} />
              </div>
              <span className="text-xl font-bold tracking-[0.15em]">
                SAVOR<span className="text-accent-gold">.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-brand-secondary">
              Experience the perfect blend of taste, quality and hospitality. Every meal is made with love.
            </p>

            {/* Social Media Icons */}
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    title={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-muted text-accent-gold transition-all duration-300 hover:-translate-y-1 hover:border-accent-gold hover:bg-accent-gold hover:text-brand-primary"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-sm font-semibold tracking-widest text-accent-gold">
              QUICK LINKS
            </h3>
            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-brand-secondary transition-colors duration-200 hover:text-accent-gold"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="mb-6 text-sm font-semibold tracking-widest text-accent-gold">
              OPENING HOURS
            </h3>
            <div className="space-y-4 text-sm text-brand-secondary">
              <div className="flex flex-col gap-1">
                <span>Monday - Friday</span>
                <span className="text-surface-cream">10 AM - 10 PM</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Saturday</span>
                <span className="text-surface-cream">10 AM - 11 PM</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Sunday</span>
                <span className="text-surface-cream">11 AM - 10 PM</span>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div>
            <h3 className="mb-6 text-sm font-semibold tracking-widest text-accent-gold">
              GET IN TOUCH
            </h3>
            <div className="space-y-5 text-sm text-brand-secondary">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-accent-gold" />
                <span>House 14, Road 7, Banani, Dhaka</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-accent-gold" />
                <a href="tel:+8801700000000" className="transition-colors hover:text-accent-gold">
                  +880 1700-000000
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-accent-gold" />
                <a href="mailto:hello@savor.restaurant" className="break-all transition-colors hover:text-accent-gold">
                  hello@savor.restaurant
                </a>
              </div>
            </div>

            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent-gold transition-all duration-300 hover:gap-3"
            >
              Discover Our Menu
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-brand-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center sm:px-8 md:flex-row lg:px-10">
          <p className="text-xs text-brand-secondary">
            © {currentYear} SAVOR. All rights reserved.
          </p>
          <p className="text-xs text-brand-secondary">
            QR Digital Dining & Table Management System.
          </p>
        </div>
      </div>
    </footer>
  );
}
