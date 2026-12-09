"use client";

import Image from "next/image";
import { useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";

type LanguageCode = "en" | "hi" | "mr" | "ta";

interface LandingCopy {
  brandName: string;
  languageLabel: string;
  headline: string;
  imageAlt: string;
  benefitsAriaLabel: string;
  benefits: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  safetyNote: string;
  createAccount: string;
  logIn: string;
}

const landingCopy: Record<LanguageCode, LandingCopy> = {
  en: {
    brandName: "Pesticide Manager",
    languageLabel: "Select language",
    headline: "Spray safely. Stay compliant.",
    imageAlt: "Farmer checking spray safety on a tablet beside green crop rows",
    benefitsAriaLabel: "Key benefits",
    benefits: [
      {
        icon: "calculate",
        title: "Dose calculator",
        description: "Exact mL/ha and tank mix volumes in metric units.",
      },
      {
        icon: "schedule",
        title: "Waiting periods",
        description:
          "Clear harvest and field re-entry lockouts before you spray.",
      },
      {
        icon: "fact_check",
        title: "Audit reports",
        description: "Inspection-ready spray logs and chemical spend in Rs.",
      },
    ],
    safetyNote: "Safety information is always free",
    createAccount: "Create account",
    logIn: "Log in",
  },
  hi: {
    brandName: "Pesticide Manager",
    languageLabel: "भाषा चुनें",
    headline: "सुरक्षित छिड़काव। पूर्ण अनुपालन।",
    imageAlt: "Farmer checking spray safety on a tablet beside green crop rows",
    benefitsAriaLabel: "मुख्य लाभ",
    benefits: [
      {
        icon: "calculate",
        title: "खुराक कैलकुलेटर",
        description: "मीट्रिक इकाइयों में सटीक mL/ha और टैंक मिश्रण मात्रा।",
      },
      {
        icon: "schedule",
        title: "प्रतीक्षा अवधि",
        description:
          "छिड़काव से पहले कटाई (PHI) और खेत में पुनः प्रवेश (REI) समय।",
      },
      {
        icon: "fact_check",
        title: "ऑडिट रिपोर्ट",
        description: "निरीक्षण के लिए तैयार स्प्रे लॉग और रुपये में खर्च।",
      },
    ],
    safetyNote: "सुरक्षा जानकारी हमेशा मुफ़्त है",
    createAccount: "खाता बनाएँ",
    logIn: "लॉग इन करें",
  },
  mr: {
    brandName: "Pesticide Manager",
    languageLabel: "भाषा निवडा",
    headline: "सुरक्षित फवारणी. पूर्ण नियम पालन.",
    imageAlt: "Farmer checking spray safety on a tablet beside green crop rows",
    benefitsAriaLabel: "मुख्य फायदे",
    benefits: [
      {
        icon: "calculate",
        title: "डोस कॅल्क्युलेटर",
        description: "मेट्रिक एककांमध्ये अचूक mL/ha आणि टँक मिश्रण प्रमाण.",
      },
      {
        icon: "schedule",
        title: "प्रतीक्षा कालावधी",
        description:
          "फवारणीपूर्वी काढणी (PHI) आणि शेतात पुनर्प्रवेश (REI) मर्यादा.",
      },
      {
        icon: "fact_check",
        title: "ऑडिट अहवाल",
        description: "तपासणीसाठी तयार फवारणी नोंदी आणि रुपयांमध्ये खर्च.",
      },
    ],
    safetyNote: "सुरक्षा माहिती नेहमीच मोफत आहे",
    createAccount: "खाते तयार करा",
    logIn: "लॉग इन करा",
  },
  ta: {
    brandName: "Pesticide Manager",
    languageLabel: "மொழியைத் தேர்ந்தெடுக்கவும்",
    headline: "பாதுகாப்பாக தெளிக்கவும். விதிகளைப் பின்பற்றவும்.",
    imageAlt: "Farmer checking spray safety on a tablet beside green crop rows",
    benefitsAriaLabel: "முக்கிய நன்மைகள்",
    benefits: [
      {
        icon: "calculate",
        title: "அளவு கணிப்பான்",
        description: "மெட்ரிக் அலகுகளில் துல்லியமான mL/ha மற்றும் டேங்க் அளவுகள்.",
      },
      {
        icon: "schedule",
        title: "காத்திருப்பு காலங்கள்",
        description:
          "தெளிப்பதற்கு முன் அறுவடை மற்றும் வயல் மறுநுழைவு நேரங்கள்.",
      },
      {
        icon: "fact_check",
        title: "தணிக்கை அறிக்கைகள்",
        description: "ஆய்வுக்குத் தயாரான தெளிப்பு பதிவுகள் மற்றும் ரூ. செலவு.",
      },
    ],
    safetyNote: "பாதுகாப்பு தகவல் எப்போதும் இலவசம்",
    createAccount: "கணக்கை உருவாக்கவும்",
    logIn: "உள்நுழையவும்",
  },
};

interface LandingScreenProps {
  heroImageSrc: string;
}

export function LandingScreen({ heroImageSrc }: LandingScreenProps) {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const copy = landingCopy[language];

  return (
    <div className="min-h-screen flex flex-col w-full max-w-xl lg:max-w-5xl mx-auto bg-background">
      {/* Top Header: Logo & Language Selector */}
      <header className="px-page-margin sm:px-gutter-xl pt-gutter-lg pb-gutter-md lg:pt-gutter-xl lg:pb-gutter-lg flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div
            className="w-touch-target h-touch-target rounded-md bg-tint text-on-tint flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <AppIcon name="eco" size="xl" filled />
          </div>
          <span className="font-headline text-title-md text-on-background truncate">
            {copy.brandName}
          </span>
        </div>

        <div className="relative shrink-0">
          <label htmlFor="language-select" className="sr-only">
            {copy.languageLabel}
          </label>
          <select
            id="language-select"
            aria-label={copy.languageLabel}
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="min-h-touch-target pl-gutter-md pr-gutter-xl py-gutter-sm rounded bg-surface text-on-surface border border-outline-variant font-label text-label-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mr">मराठी</option>
            <option value="ta">தமிழ்</option>
          </select>
        </div>
      </header>

      {/* Main Content (No Bottom Navigation) */}
      <main className="flex-1 px-page-margin sm:px-gutter-xl pb-gutter-xl lg:pb-section flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:gap-x-gutter-xl lg:gap-y-gutter-lg lg:content-center">
        {/* Hero Headline & Farm Illustration */}
        <section className="flex flex-col gap-gutter-md lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-background text-balance">
            {copy.headline}
          </h1>

          <figure className="relative h-48 sm:h-64 lg:h-72 rounded-md overflow-hidden border border-outline-variant bg-surface">
            <Image
              src={heroImageSrc}
              alt={copy.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover block"
            />
          </figure>
        </section>

        {/* Three Core Benefits */}
        <section
          aria-label={copy.benefitsAriaLabel}
          className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:self-center"
        >
          <Card
            variant="outlined"
            className="flex flex-col gap-gutter-md lg:p-gutter-xl"
          >
            {copy.benefits.map((benefit, index) => (
              <div key={benefit.icon} className="contents">
                {index > 0 ? (
                  <div className="border-t border-outline-variant" />
                ) : null}
                <div className="flex items-start gap-gutter-md">
                  <div
                    className="w-10 h-10 rounded bg-tint text-on-tint flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <AppIcon name={benefit.icon} size="lg" />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-title text-title-md text-on-surface">
                      {benefit.title}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </section>

        {/* Free Safety Note & Auth Actions */}
        <section className="mt-auto pt-gutter-sm lg:mt-0 lg:pt-0 lg:col-span-7 lg:col-start-1 lg:row-start-2 flex flex-col gap-gutter-md">
          <div className="bg-tint text-on-tint rounded-md px-gutter-md py-gutter-sm flex items-center justify-center gap-gutter-sm">
            <AppIcon
              name="verified_user"
              size="md"
              className="shrink-0"
            />
            <p className="font-label text-label-md">{copy.safetyNote}</p>
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-gutter-sm">
            <LinkButton href="/register" variant="primary" size="lg">
              <span>{copy.createAccount}</span>
            </LinkButton>

            <LinkButton href="/login" variant="secondary" size="lg">
              <span>{copy.logIn}</span>
            </LinkButton>
          </div>
        </section>
      </main>
    </div>
  );
}
