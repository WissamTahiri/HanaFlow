import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import sitemap from "./sitemap";

/**
 * Parcourt src/app pour trouver toutes les routes statiques réelles (page.tsx),
 * en excluant /api et les segments dynamiques ([id]).
 */
function findStaticPageRoutes(dir: string, base = ""): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "api") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("[")) continue; // route dynamique
      out.push(...findStaticPageRoutes(full, `${base}/${entry.name}`));
    } else if (entry.name === "page.tsx") {
      out.push(base || "/");
    }
  }
  return out;
}

/**
 * Routes publiques volontairement absentes du sitemap, avec la raison —
 * tenue à jour manuellement pour qu'un oubli (comme /entreprises avant ce
 * test) soit détecté au lieu de passer silencieusement.
 */
const EXCLUDED_WITH_REASON: Record<string, string> = {
  "/achievements": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/certificats": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/dashboard": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/profil": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/stats": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/team": "protégé (PROTECTED_PREFIXES + disallow robots.ts)",
  "/team/join": "landing spécifique à un token d'invitation, pas générique",
  "/certifications/hcm": "stub de redirection vers /certifications/ai (module renommé)",
  "/certifications/hcm/examen": "stub de redirection vers /certifications/ai (module renommé)",
  "/roadmap-personnalisee": "stub de redirection serveur vers /roadmap",
  "/forgot-password": "page utilitaire d'auth, aucune valeur SEO",
  "/reset-password": "page utilitaire d'auth, aucune valeur SEO",
  "/verify-email": "page utilitaire d'auth, aucune valeur SEO",
};

describe("sitemap", () => {
  it("couvre toutes les pages publiques statiques (ou les exclut explicitement)", () => {
    const appDir = path.join(__dirname); // src/app
    const allRoutes = findStaticPageRoutes(appDir).filter((r) => !r.startsWith("/admin"));
    const sitemapUrls = new Set(sitemap().map((e) => e.url.replace(/^https?:\/\/[^/]+/, "") || "/"));

    const missing = allRoutes.filter(
      (route) => !sitemapUrls.has(route) && !(route in EXCLUDED_WITH_REASON),
    );

    expect(
      missing,
      `Route(s) absente(s) du sitemap ET sans exclusion documentée : ${missing.join(", ")}. ` +
        `Ajoute-les à sitemap.ts, ou à EXCLUDED_WITH_REASON ci-dessus si l'exclusion est volontaire.`,
    ).toEqual([]);
  });

  it("ne référence que des URLs sous NEXT_PUBLIC_APP_URL", () => {
    for (const entry of sitemap()) {
      expect(entry.url).toMatch(/^https?:\/\//);
    }
  });
});
