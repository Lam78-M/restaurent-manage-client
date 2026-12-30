"use client";

import Link from "next/link";
import { FaInstagram, FaFacebookF, FaYoutube } from "react-icons/fa6";
import { Utensils, MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { buildTenantPath, buildThemeStyle } from "@/lib/theme";
import type { PublicRestaurantConfig } from "@/lib/types";

export default function SavorFooter({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const year = new Date().getFullYear();
  const basePath = buildTenantPath(restaurant.slug);

  const quickLinks = [
    { name: "Home", href: basePath },
    { name: "Our Menu", href: `${basePath}/menu` },
    { name: "My Orders", href: `${basePath}/my-order` },
    { name: "Manager Dashboard", href: `${basePath}/manager/overview` },
  ];

  const socialItems = [
    { name: "Instagram", icon: FaInstagram, href: restaurant.contact?.socialLinks?.instagram },
    { name: "Facebook", icon: FaFacebookF, href: restaurant.contact?.socialLinks?.facebook },
    { name: "YouTube", icon: FaYoutube, href: restaurant.contact?.socialLinks?.youtube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer
      style={buildThemeStyle(restaurant.theme)}
      className="bg-brand-primary text-surface-cream"
    >
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href={basePath} className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-gold text-brand-primary">
                <Utensils size={21} />
              </div>
              <span className="text-xl font-bold tracking-[0.15em]">
                {restaurant.shortName}
                <span className="text-accent-gold">.</span>
              </span>
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-7 text-brand-secondary">
              {restaurant.footer?.description}
            </p>
            {socialItems.length > 0 && (
              <div className="mt-6 flex items-center gap-3">
                {socialItems.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-muted text-accent-gold transition-all duration-300 hover:-translate-y-1 hover:border-accent-gold hover:bg-accent-gold hover:text-brand-primary"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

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

          <div>
            <h3 className="mb-6 text-sm font-semibold tracking-widest text-accent-gold">
              OPENING HOURS
            </h3>
            <div className="space-y-4 text-sm text-brand-secondary">
              {(restaurant.openingHours || []).map((entry) => (
                <div key={entry.day} className="flex flex-col gap-1">
                  <span>{entry.day}</span>
                  <span className="text-surface-cream">{entry.hours}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-semibold tracking-widest text-accent-gold">
              GET IN TOUCH
            </h3>
            <div className="space-y-5 text-sm text-brand-secondary">
              {restaurant.contact?.address && (
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-accent-gold" />
                  <span>{restaurant.contact.address}</span>
                </div>
              )}
              {restaurant.contact?.phone && (
                <div className="flex items-center gap-3">
                  <Phone size={18} className="shrink-0 text-accent-gold" />
                  <a
                    href={`tel:${restaurant.contact.phone}`}
                    className="transition-colors hover:text-accent-gold"
                  >
                    {restaurant.contact.phone}
                  </a>
                </div>
              )}
              {restaurant.contact?.email && (
                <div className="flex items-center gap-3">
                  <Mail size={18} className="shrink-0 text-accent-gold" />
                  <a
                    href={`mailto:${restaurant.contact.email}`}
                    className="break-all transition-colors hover:text-accent-gold"
                  >
                    {restaurant.contact.email}
                  </a>
                </div>
              )}
            </div>
            <Link
              href={`${basePath}/menu`}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent-gold transition-all duration-300 hover:gap-3"
            >
              Discover Our Menu
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-brand-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center sm:px-8 md:flex-row lg:px-10">
          <p className="text-xs text-brand-secondary">
            © {year} {restaurant.footer?.copyrightName || restaurant.name}. All rights reserved.
          </p>
          <p className="text-xs text-brand-secondary">
            {restaurant.footer?.bottomNote || "QR Digital Dining & Table Management System."}
          </p>
        </div>
      </div>
    </footer>
  );
}
