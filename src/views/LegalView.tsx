import { ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface LegalViewProps {
  type: 'terms' | 'privacy';
  onBack: () => void;
}

export function LegalView({ type, onBack }: LegalViewProps) {
  const content = {
    terms: {
      title: "Terms & Conditions",
      subtitle: "Effective as of April 2026",
      sections: [
        { title: "1. Acceptance of Terms", body: "By accessing Jolie, you agree to be bound by these Terms of Service. If you do not agree, you may not use the platform." },
        { title: "2. Content Ownership", body: "Guides retain ownership of their original narratives. However, by publishing on Jolie, you grant us a license to distribute and display your content." },
        { title: "3. User Conduct", body: "Discriminatory, hateful, or harassing content is strictly prohibited. Jolie reserves the right to suspend accounts immediately." }
      ]
    },
    privacy: {
      title: "Privacy Policy",
      subtitle: "How we protect your narrative.",
      sections: [
        { title: "1. Data Collection", body: "We collect minimal data: profile info, location (only when capturing stories), and usage patterns to improve curation." },
        { title: "2. Third Parties", body: "We never sell your data. We use Gemini AI for narrative extraction, which processes content according to enterprise security standards." },
        { title: "3. Your Rights", body: "You can export or delete your entire story archive at any time from the account settings." }
      ]
    }
  };

  const active = content[type];

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      <header className="px-6 py-8 flex items-center justify-between sticky top-0 bg-[#FDFBF7]/80 backdrop-blur-md z-20">
        <button onClick={onBack} className="w-10 h-10 rounded-full border border-amber-100 flex items-center justify-center text-amber-900 bg-white">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-serif italic text-2xl text-amber-900">{active.title}</h1>
        <div className="w-10" />
      </header>

      <main className="px-margin-screen max-w-2xl mx-auto py-10 space-y-12">
        <header>
          <p className="font-label-caps text-primary text-[10px] tracking-widest uppercase mb-2">Legal Documentation</p>
          <h2 className="font-display-md text-amber-900 text-4xl">{active.subtitle}</h2>
        </header>

        <div className="space-y-10">
          {active.sections.map((section, i) => (
            <motion.section 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="space-y-4"
            >
              <h3 className="font-headline-sm text-amber-900 text-xl italic">{section.title}</h3>
              <p className="font-body-md text-on-surface-variant leading-relaxed opacity-80">{section.body}</p>
            </motion.section>
          ))}
        </div>

        <section className="bg-amber-50 p-8 rounded-[44px] border border-amber-100">
           <p className="font-body-md text-amber-900/60 text-sm leading-relaxed italic">
             Questions regarding our legal framework? Reach out to our curator support team at legal@jolie.travel
           </p>
        </section>
      </main>
    </div>
  );
}
