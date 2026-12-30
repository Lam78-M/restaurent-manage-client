"use client";

import SavorNavbar from "./savor-classic/Navbar";
import SavorFooter from "./savor-classic/Footer";
import SavorMenuView from "./savor-classic/MenuView";
import SavorFloatingCart from "./savor-classic/FloatingCart";
import { PizzaNavbar, PizzaFooter } from "./pizza-modern/Layout";
import { PizzaHomePageContainer, PizzaMenuView } from "./pizza-modern/MenuView";
import { JuiceNavbar, JuiceFooter } from "./juice-fresh/Layout";
import { JuiceHomePageContainer, JuiceMenuView } from "./juice-fresh/MenuView";
import type { TemplateKey } from "@/lib/types";
import type { TemplateComponentSet } from "./types";

const TEMPLATE_REGISTRY: Record<TemplateKey, TemplateComponentSet> = {
  "savor-classic": {
    Navbar: SavorNavbar,
    Footer: SavorFooter,
    HomePage: SavorMenuView, // Preserves SAVOR's exact existing homepage (menu directly!)
    MenuPage: SavorMenuView,
    FloatingCart: SavorFloatingCart,
  },
  "pizza-modern": {
    Navbar: PizzaNavbar,
    Footer: PizzaFooter,
    HomePage: PizzaHomePageContainer,
    MenuPage: PizzaMenuView,
    FloatingCart: SavorFloatingCart,
  },
  "juice-fresh": {
    Navbar: JuiceNavbar,
    Footer: JuiceFooter,
    HomePage: JuiceHomePageContainer,
    MenuPage: JuiceMenuView,
    FloatingCart: SavorFloatingCart,
  },
};

export function getTemplate(templateKey?: TemplateKey): TemplateComponentSet {
  if (templateKey && templateKey in TEMPLATE_REGISTRY) {
    return TEMPLATE_REGISTRY[templateKey];
  }
  return TEMPLATE_REGISTRY["savor-classic"];
}
