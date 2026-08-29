import { useEffect } from "react";
import type { OrganizationBranding } from "@stewardflow/shared";

/**
 * Applies an organization's branding as CSS custom property overrides on
 * the document root, on top of the neutral defaults from
 * @stewardflow/ui/globals.css. This is how "dynamic branding without
 * touching application code" is achieved — no rebuild required per org.
 */
export function useApplyBranding(branding: OrganizationBranding | undefined) {
  useEffect(() => {
    const root = document.documentElement;

    if (branding?.primaryColor) {
      root.style.setProperty("--primary", branding.primaryColor);
    } else {
      root.style.removeProperty("--primary");
    }

    if (branding?.secondaryColor) {
      root.style.setProperty("--secondary", branding.secondaryColor);
    } else {
      root.style.removeProperty("--secondary");
    }

    return () => {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--secondary");
    };
  }, [branding?.primaryColor, branding?.secondaryColor]);
}
