"use client";

import Link from "next/link";
import styles from "./home.module.css";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeDigits } from "@/lib/i18n";

const DOSHAS = {
  en: [
    {
      key: "vata",
      name: "Vata",
      english: "Air & Ether",
      glyph: "V",
      color: "#0284c7",
      soft: "#e0f2fe",
      line: "The mover. Breath, nerve impulses and every quick shift of mind.",
      signs: "Light frame · dry skin · quick, creative mind",
    },
    {
      key: "pitta",
      name: "Pitta",
      english: "Fire & Water",
      glyph: "P",
      color: "#d97706",
      soft: "#fef3c7",
      line: "The transformer. Digestion, metabolism and sharp, decisive intellect.",
      signs: "Warm body · strong hunger · focused, driven mind",
    },
    {
      key: "kapha",
      name: "Kapha",
      english: "Earth & Water",
      glyph: "K",
      color: "#0d9488",
      soft: "#ccfbf1",
      line: "The builder. Tissue, immunity and the steadiness that holds everything together.",
      signs: "Solid frame · calm temperament · deep, lasting memory",
    },
  ],
  ne: [
    {
      key: "vata",
      name: "वात",
      english: "वायु र आकाश",
      glyph: "व",
      color: "#0284c7",
      soft: "#e0f2fe",
      line: "गतिशील शक्ति। श्वास, स्नायु प्रणालीको सन्देश र मनको हरेक छिटो परिवर्तन।",
      signs: "हल्का शरीर · सुख्खा छाला · छिटो र सिर्जनशील मन",
    },
    {
      key: "pitta",
      name: "पित्त",
      english: "अग्नि र जल",
      glyph: "प",
      color: "#d97706",
      soft: "#fef3c7",
      line: "रूपान्तरणकारी शक्ति। पाचन, चयापचय र तीक्ष्ण, निर्णायक बुद्धि।",
      signs: "तातो शरीर · तीव्र भोक · एकाग्र र लक्ष्यमुखी मन",
    },
    {
      key: "kapha",
      name: "कफ",
      english: "पृथ्वी र जल",
      glyph: "क",
      color: "#0d9488",
      soft: "#ccfbf1",
      line: "निर्माणकारी शक्ति। शरीरका तन्तु, रोगप्रतिरोधक क्षमता र सबै कुरालाई एकसाथ जोडिराख्ने स्थिरता।",
      signs: "बलियो शरीर · शान्त स्वभाव · गहिरो र लामो समय टिक्ने सम्झना",
    },
  ],
} as const;

const STEPS = {
  en: [
    {
      n: "01",
      title: "Prakriti Pariksha",
      body: "A 30-question assessment of your lifelong body and mind — taken online, or reviewed in clinic.",
    },
    {
      n: "02",
      title: "Nadi Pariksha",
      body: "Your pulse read in person: constitution confirmed, current Vikriti (imbalance) identified.",
    },
    {
      n: "03",
      title: "Personalised plan",
      body: "Food, daily rhythm, herbal support and cleansing practices matched to your constitution and season.",
    },
    {
      n: "04",
      title: "Guided follow-up",
      body: "Regular check-ins to track how your body responds, adjust the plan and keep balance steady.",
    },
  ],
  ne: [
    {
      n: "01",
      title: "प्रकृति परीक्षण",
      body: "जन्मजात शरीर र मनको ३० प्रश्नको मूल्याङ्कन — अनलाइन, वा क्लिनिकमा समीक्षा गराएर।",
    },
    {
      n: "02",
      title: "नाडी परीक्षण",
      body: "क्लिनिकमा प्रत्यक्ष नाडी परीक्षणद्वारा प्रकृति पुष्टि गरी हालको विकृति (असन्तुलन) पहिचान गरिन्छ।",
    },
    {
      n: "03",
      title: "व्यक्तिगत योजना",
      body: "तपाईंको प्रकृति र ऋतुअनुसार आहार, दिनचर्या, जडीबुटी सहयोग र शुद्धिकरण अभ्यास।",
    },
    {
      n: "04",
      title: "निर्देशित अनुगमन",
      body: "शरीरले कसरी प्रतिक्रिया दिँदैछ भन्ने नियमित पुनरावलोकन गरी योजनामा समायोजन गरिन्छ र सन्तुलन कायम राखिन्छ।",
    },
  ],
} as const;

const COPY = {
  en: {
    eyebrowHero: "Ayurveda · Prakriti · Nadi Pariksha",
    heroBefore: "Your ",
    heroEm: "constitution",
    heroAfter: " is where every true cure begins.",
    heroLede:
      "Two people with the same diagnosis can need opposite treatment. Ayurveda begins with Prakriti — the fixed blend of Vata, Pitta and Kapha you were born with — and builds food, routine and herbal care around it.",
    ctaPrimary: "Take the Prakriti Pariksha",
    ctaGhost: "Book a consultation",
    trust: ["30 questions · about 6 minutes", "Rooted in Charaka & Vagbhata", "No sign-up required"],
    orbitCaption: "your nature",
    chips: ["Vata · Air", "Pitta · Fire", "Kapha · Earth"],
    philosophyEyebrow: "The three doshas",
    philosophyTitle: "Everything in you is a blend of three forces.",
    philosophyLede:
      "Most people are a combination of two, sometimes one dominates, and rarely all three sit in balance. Knowing your blend tells you what keeps you well — and what quietly tips you out.",
    approachEyebrow: "Our approach",
    approachTitle: "From self-knowledge to a plan you can live with.",
    ctaKicker: "Free · 6 minutes",
    ctaTitle: "Curious where your constitution leans?",
    ctaBody:
      "Take the Prakriti Pariksha and get a personalised report: your dosha percentages, your natural strengths, early warning signs, and a diet and routine blueprint.",
    ctaButton: "Start the Prakriti Pariksha",
  },
  ne: {
    eyebrowHero: "आयुर्वेद · प्रकृति · नाडी परीक्षण",
    heroBefore: "तपाईंको ",
    heroEm: "प्रकृति",
    heroAfter: " नै हरेक वास्तविक उपचारको सुरुवात हो।",
    heroLede:
      "एउटै रोगको निदान भएका दुई व्यक्तिलाई ठीक विपरीत उपचार आवश्यक पर्न सक्छ। आयुर्वेदको सुरुवात प्रकृति — तपाईं जन्मँदै ल्याएको वात, पित्त र कफको निश्चित मिश्रण — बाट हुन्छ, र त्यसैअनुसार आहार, दिनचर्या र जडीबुटीमा आधारित उपचार तयार पारिन्छ।",
    ctaPrimary: "प्रकृति परीक्षण सुरु गर्नुहोस्",
    ctaGhost: "परामर्श बुक गर्नुहोस्",
    trust: ["३० प्रश्न · करिब ६ मिनेट", "चरक र वाग्भटमा आधारित", "साइनअप आवश्यक छैन"],
    orbitCaption: "तपाईंको स्वभाव",
    chips: ["वात · वायु", "पित्त · अग्नि", "कफ · पृथ्वी"],
    philosophyEyebrow: "तीन दोष",
    philosophyTitle: "तपाईंभित्रको सबै कुरा तीन शक्तिको मिश्रण हो।",
    philosophyLede:
      "अधिकांश मानिसमा दुई दोषको संयोजन हुन्छ, कहिलेकाहीँ एउटै प्रबल हुन्छ, र तीनवटै सन्तुलनमा हुनु दुर्लभ हो। आफ्नो मिश्रण जान्दा केले स्वस्थ राख्छ र केले चुपचाप असन्तुलन ल्याउँछ भन्ने प्रस्ट हुन्छ।",
    approachEyebrow: "हाम्रो पद्धति",
    approachTitle: "आत्मज्ञानदेखि दैनिक जीवनमा अँगाल्न सकिने योजनासम्म।",
    ctaKicker: "निःशुल्क · ६ मिनेट",
    ctaTitle: "तपाईंको प्रकृति कुन दिशामा झुकेको छ, जान्न उत्सुक हुनुहुन्छ?",
    ctaBody:
      "प्रकृति परीक्षण गर्नुहोस् र व्यक्तिगत प्रतिवेदन पाउनुहोस्: तपाईंको दोष प्रतिशत, जन्मजात शक्ति, प्रारम्भिक चेतावनी संकेत, र आहार र दिनचर्याको खाका।",
    ctaButton: "प्रकृति परीक्षण सुरु गर्नुहोस्",
  },
} as const;

/** Decorative geometric lotus rings — drawn at 10% royal blue behind the hero. */
function LotusRings() {
  return (
    <svg className={styles.lotusSvg} viewBox="0 0 480 480" fill="none" aria-hidden="true" focusable="false">
      <circle cx="240" cy="240" r="228" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="240" cy="240" r="186" stroke="currentColor" strokeWidth="1" />
      <circle cx="240" cy="240" r="112" stroke="currentColor" strokeWidth="1" />
      {[0, 45, 90, 135].map((angle) => (
        <ellipse
          key={`outer-${angle}`}
          cx="240"
          cy="240"
          rx="62"
          ry="184"
          stroke="currentColor"
          strokeWidth="1"
          transform={`rotate(${angle} 240 240)`}
        />
      ))}
      {[22.5, 67.5, 112.5, 157.5].map((angle) => (
        <ellipse
          key={`inner-${angle}`}
          cx="240"
          cy="240"
          rx="34"
          ry="128"
          stroke="currentColor"
          strokeWidth="1"
          transform={`rotate(${angle} 240 240)`}
        />
      ))}
      <circle cx="240" cy="240" r="6" fill="currentColor" />
    </svg>
  );
}

export default function HomePage() {
  const { lang } = useLanguage();
  const copy = COPY[lang];
  const doshas = DOSHAS[lang];
  const steps = STEPS[lang];

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroBackdrop} aria-hidden="true">
          <span className={styles.lotusRight}>
            <LotusRings />
          </span>
          <span className={styles.lotusLeft}>
            <LotusRings />
          </span>
        </div>

        <div className={`shell ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <span className="eyebrow">{copy.eyebrowHero}</span>
            <h1 className={styles.heroTitle}>
              {copy.heroBefore}
              <em>{copy.heroEm}</em>
              {copy.heroAfter}
            </h1>
            <p className={styles.heroLede}>{copy.heroLede}</p>
            <div className={styles.heroActions}>
              <Link href="/prakriti-test" className="btn btnPrimary">
                {copy.ctaPrimary}
              </Link>
              <Link href="/book-appointment" className="btn btnGhost">
                {copy.ctaGhost}
              </Link>
            </div>
            <ul className={styles.trustList}>
              {copy.trust.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.orbit}>
              <div className={styles.orbitRing} />
              <div className={styles.orbitDonut}>
                <div className={styles.orbitHole}>
                  <span className={styles.orbitSanskrit} lang="sa">
                    प्रकृति
                  </span>
                  <span className={styles.orbitCaption}>{copy.orbitCaption}</span>
                </div>
              </div>
              <span className={`${styles.orbitChip} ${styles.chipVata}`}>{copy.chips[0]}</span>
              <span className={`${styles.orbitChip} ${styles.chipPitta}`}>{copy.chips[1]}</span>
              <span className={`${styles.orbitChip} ${styles.chipKapha}`}>{copy.chips[2]}</span>
            </div>
          </div>
        </div>
      </section>

      <section id="philosophy" className={styles.section}>
        <div className="shell">
          <div className={styles.sectionHead}>
            <span className="eyebrow">{copy.philosophyEyebrow}</span>
            <h2 className={styles.sectionTitle}>{copy.philosophyTitle}</h2>
            <p className={styles.sectionLede}>{copy.philosophyLede}</p>
          </div>

          <div className={styles.doshaGrid}>
            {doshas.map((d) => (
              <article key={d.key} className={styles.doshaCard}>
                <span className={styles.doshaBar} style={{ background: d.color }} />
                <div className={styles.doshaTop}>
                  <span className={styles.doshaGlyph} style={{ background: d.soft, color: d.color }}>
                    {d.glyph}
                  </span>
                  <div>
                    <h3 className={styles.doshaName}>{d.name}</h3>
                    <span className={styles.doshaEnglish}>{d.english}</span>
                  </div>
                </div>
                <p className={styles.doshaBody}>{d.line}</p>
                <p className={styles.doshaSigns}>{d.signs}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="approach" className={`${styles.section} ${styles.approach}`}>
        <div className="shell">
          <div className={styles.sectionHead}>
            <span className="eyebrow">{copy.approachEyebrow}</span>
            <h2 className={styles.sectionTitle}>{copy.approachTitle}</h2>
          </div>

          <ol className={styles.stepGrid}>
            {steps.map((s) => (
              <li key={s.n} className={styles.step}>
                <span className={styles.stepNum}>{localizeDigits(s.n, lang)}</span>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                <p className={styles.stepBody}>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.ctaBand}>
        <div className="shell">
          <div className={styles.ctaCard}>
            <div className={styles.ctaText}>
              <span className={styles.ctaKicker}>{copy.ctaKicker}</span>
              <h2 className={styles.ctaTitle}>{copy.ctaTitle}</h2>
              <p className={styles.ctaBody}>{copy.ctaBody}</p>
            </div>
            <Link href="/prakriti-test" className={`btn btnPrimary ${styles.ctaBtn}`}>
              {copy.ctaButton}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
