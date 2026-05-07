import { ChevronLeft, HelpCircle, MessageSquare, BookOpen, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../components/Button';

interface SupportViewProps {
  onBack: () => void;
}

export function SupportView({ onBack }: SupportViewProps) {
  const faqs = [
    { q: "How do I create my first story?", a: "Go to the 'Capture' tab during your tour. Take photos and notes; Jolie will weave them into a narrative automatically." },
    { q: "Is Jolie available offline?", a: "Yes, you can capture stories while offline. They will sync to the cloud once you regain connection." },
    { q: "Can I book a guide directly?", a: "Currenty, you can contact guides through their profiles. Full integrated booking is coming soon." }
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      <header className="px-6 py-8 flex items-center justify-between sticky top-0 bg-[#FDFBF7]/80 backdrop-blur-md z-20">
        <button onClick={onBack} className="w-10 h-10 rounded-full border border-amber-100 flex items-center justify-center text-amber-900 bg-white shadow-sm">
          <ChevronLeft size={20} />
        </button>
        <h1 className="font-serif italic text-2xl text-amber-900">Support</h1>
        <div className="w-10" />
      </header>

      <main className="px-margin-screen max-w-2xl mx-auto py-10 space-y-12">
        <section className="text-center space-y-4">
           <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
              <HelpCircle size={40} />
           </div>
           <h2 className="font-display-md text-3xl text-amber-900">How can we help?</h2>
           <p className="text-on-surface-variant italic font-serif">Curating the perfect support experience.</p>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
           <ContactCard icon={<MessageSquare size={20} />} title="Live Chat" desc="Average 5m response" />
           <ContactCard icon={<Mail size={20} />} title="Email Curators" desc="support@jolie.travel" />
        </div>

        <section className="space-y-6">
           <h3 className="font-label-caps text-on-surface-variant text-[10px] tracking-[0.2em] uppercase opacity-60">Common Questions</h3>
           <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white p-8 rounded-[32px] border border-amber-50 shadow-sm space-y-3">
                   <h4 className="font-bold text-amber-900 text-lg flex items-center gap-3">
                      <BookOpen size={16} className="text-primary" />
                      {faq.q}
                   </h4>
                   <p className="text-on-surface-variant text-sm leading-relaxed opacity-70">{faq.a}</p>
                </div>
              ))}
           </div>
        </section>

        <section className="bg-amber-900 text-white p-10 rounded-[44px] shadow-2xl relative overflow-hidden">
           <div className="relative z-10 space-y-4">
              <h3 className="font-serif italic text-2xl italic">Still Need Assistance?</h3>
              <p className="text-sm text-white/70 max-w-xs leading-relaxed">Our concierge team is available 24/7 for high-touch curation support.</p>
              <Button size="lg" className="bg-white text-amber-900 px-8 border-none mt-4 font-bold tracking-widest text-[10px]">CONTACT CONCIERGE</Button>
           </div>
           <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
        </section>
      </main>
    </div>
  );
}

function ContactCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-amber-100 hover:border-primary/30 transition-all cursor-pointer group">
       <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-900 group-hover:bg-primary group-hover:text-white transition-colors mb-4">
          {icon}
       </div>
       <h4 className="font-bold text-amber-900">{title}</h4>
       <p className="text-xs text-on-surface-variant/60 mt-1">{desc}</p>
    </div>
  );
}
