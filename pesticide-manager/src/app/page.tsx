import fs from "node:fs";
import path from "node:path";
import { LandingScreen } from "@/components/landing/LandingScreen";

const FALLBACK_HERO_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrBOg82FyN85Rog2UOEksKS5l7TpS25_XoWJklzHV9RtqjNdXG66GSBwYwy4uaahNnwHLEam_j9vkFVex_nCui-zzCPDlXpy4Fxwq8aESopJpAl-Ep06vHsnkeE8klaKipEGUVbI5wH-NpqRad-WL3EOkuQl6HYVPuzhAwANss32mBwHyTU_wMf9BkWUNqTHZy-ZJRc1vahyRZKW4LQh3-EuamiPyVrvhMI4xLyGOobcDR7AOeYgiYAbuR0Szg";

export default function LandingPage() {
  const localHeroPath = path.join(
    process.cwd(),
    "public",
    "images",
    "landing-hero.jpg"
  );
  const heroImageSrc = fs.existsSync(localHeroPath)
    ? "/images/landing-hero.jpg"
    : FALLBACK_HERO_URL;

  return <LandingScreen heroImageSrc={heroImageSrc} />;
}
