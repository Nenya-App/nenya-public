import { ArrowLeft, Sparkles, Palette, MessageSquare, Shield, Building2, FileText, Users, Network, Play, Heart, Scroll, Eye, Crown, User, MessageCircle, Mail, Wind, Globe, Hammer, BookOpen } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';
import nenyaLogo from '../../../assets/nenya-logo.webp';
import { AppFooter } from '../AppFooter';
import { REVIEWER_APPLY_ON } from '../../../lib/reviewerApplyFlag';

interface AboutMenuProps {
  onBack: () => void;
  onRestartDemo?: () => void;
  onNavigateToSection: (section: string) => void;
}

/** The About page's sections, in order, and which entries each holds. */
export const ABOUT_SECTIONS: { key: string; title: string; blurb: string; ids: string[] }[] = [
  { key: 'nenya', title: 'About Nenya', blurb: 'What Nenya is, where the name comes from, and who makes it.', ids: ['mellonamin', 'name-philosophy', 'reading-tolkien', 'about-founder', 'structure', 'support-us', 'contact-us'] },
  { key: 'how', title: 'How It Works', blurb: 'The practice itself: breathing, the six lenses, color, needs and the approach behind them.', ids: ['breathing-tool', 'six-gateways', 'power-of-color', 'pantheon-of-needs', 'nvc-method'] },
  { key: 'ideas', title: 'Ideas Behind It', blurb: 'The research and thinking that shaped the design.', ids: ['bio-social-design', 'evolved-leader'] },
  { key: 'coach', title: 'The Coach and What Is Planned', blurb: 'The optional AI coach demo, how it is checked, and what we hope to build next.', ids: ['about-coach', 'ai-explained', 'reviewer-code', 'how-checks-work', 'ai-safety-notice', 'coach-region', 'venice-chat', 'witnessed', 'pii-scrubbing', 'partner-practice'] },
  { key: 'trust', title: 'Privacy, Safety and Where We Stand', blurb: 'What we collect, what we promise, and the lines we will not cross.', ids: ['privacy-promise', 'where-we-stand', 'terms'] },
  { key: 'smithy', title: 'The Smithy', blurb: 'Make your own, on your own device.', ids: ['smithy'] },
];

export default function AboutMenu({ onBack, onRestartDemo, onNavigateToSection }: AboutMenuProps) {
  const menuItems = [
    {
      id: 'mellonamin',
      title: 'Welcome: You May Rest Here',
      description: 'The philosophy and practice behind Nenya',
      icon: Scroll,
    },
    {
      id: 'about-founder',
      title: 'About the Designer',
      description: 'Estëlle\'s journey from lived experience to necessary alchemy',
      icon: User,
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      description: 'Get in touch for inquiries, partnerships, and support',
      icon: Mail,
    },
    {
      id: 'evolved-leader',
      title: 'Evolved Leadership',
      description: 'Our view of shared leadership, and what research says about it and its limits',
      icon: Users,
    },
    {
      id: 'bio-social-design',
      title: 'Connection, Spending and the Planet',
      description: 'Our idea about connection, spending and the planet, with the research behind it, and what it does not show',
      icon: Network,
    },
    {
      id: 'name-philosophy',
      title: 'Our Name & Philosophy',
      description: 'Where the name "Nenya" comes from, and the question we took from it',
      icon: Sparkles,
    },
    {
      id: 'reading-tolkien',
      title: 'Reading Tolkien',
      description: 'Books, articles, forums and podcasts made by people, for learning more about Tolkien and his world',
      icon: BookOpen,
    },
    {
      id: 'power-of-color',
      title: 'Color and Feeling',
      description: 'What research says about color and feeling, and other ways to say a feeling',
      icon: Palette,
    },
    {
      id: 'six-gateways',
      title: 'The Six Lenses',
      description: 'Six ways in to a feeling, beyond color',
      icon: Eye,
    },
    {
      id: 'breathing-tool',
      title: 'About the Breathing Tool',
      description: 'The resonance breathing technique behind the pulsing logo',
      icon: Wind,
    },
    {
      id: 'pantheon-of-needs',
      title: 'The Pantheon of Needs',
      description: 'Sixteen archetypes of need, each with its own colors',
      icon: Crown,
    },
    {
      id: 'nvc-method',
      title: 'Our Approach',
      description: 'Nonviolent Communication, our added layer, and what research says',
      icon: MessageSquare,
    },
    {
      id: 'privacy-promise',
      title: 'Our Privacy Promise',
      description: 'Rejecting surveillance capitalism',
      icon: Shield,
    },
    {
      id: 'pii-scrubbing',
      title: 'PII Scrubbing Tutorial',
      description: 'A scripted walkthrough of our privacy design (a basic version runs in the coach demo)',
      icon: Shield,
    },
    {
      id: 'venice-chat',
      title: 'The Early Venice Character (Retired)',
      description: 'An early prototype on Venice AI\'s platform. Retired; no longer maintained or recommended.',
      icon: MessageCircle,
    },
    {
      id: 'where-we-stand',
      title: 'Where We Stand',
      description: 'What we say about genocide, apartheid, occupation and colonization, and what we will not do',
      icon: Scroll,
    },
    {
      id: 'about-coach',
      title: 'About the Coach',
      description: 'What the coach is, what it is built on, how its guidance was made, what is sent, and how to ask for something to be removed',
      icon: MessageCircle,
    },
    {
      id: 'how-checks-work',
      title: 'How the Checks Work',
      description: 'What the coach checks, what each check can and cannot do, how well they work, and where they fall short',
      icon: Shield,
    },
    {
      id: 'ai-explained',
      title: 'What AI Is, and How the Coach Uses It',
      description: 'What an AI is, how the coach uses one, who can read what you type, and who the coach is for',
      icon: Shield,
    },
    {
      id: 'reviewer-code',
      title: 'Ask for a Reviewer Code',
      description: 'Read and react to the coach: the reviewer agreement and a form to ask for a code',
      icon: MessageSquare,
    },
    {
      id: 'ai-safety-notice',
      title: 'Artificial Intelligence Safety Notice',
      description: 'How the coach handles suicide and self-harm, what it cannot do, and where to reach a person now',
      icon: Shield,
    },
    {
      id: 'coach-region',
      title: 'Where the Coach Is Open',
      description: 'Why the coach is open in the United States only for now, and what an IP address is',
      icon: Globe,
    },
    {
      id: 'witnessed',
      title: 'Witnessed Conversations',
      description: 'Conversations with the coach that people chose to share, without their names',
      icon: Eye,
    },
    {
      id: 'partner-practice',
      title: 'Partner Practice (Planned)',
      description: 'Dyadic Cells: two-person practice we hope to build, with a scripted preview',
      icon: Users,
    },
    {
      id: 'structure',
      title: 'Our Structure',
      description: 'Mission-locked for the public good',
      icon: Building2,
    },
    {
      id: 'support-us',
      title: 'Support Us',
      description: 'Support free, non-extractive contemplative technology — fiscally sponsored by Fractured Atlas',
      icon: Heart,
    },
    {
      id: 'smithy',
      title: 'The Smithy',
      description: 'Make your own, on your own device',
      icon: Hammer,
    },
    {
      id: 'terms',
      title: 'Terms of Use & Privacy Policy',
      description: 'Our agreement and exactly what we do and don\'t collect',
      icon: FileText,
    },
  ];

  // The page is grouped into sections; every entry above belongs to exactly one (tests/about-sections.test.mts checks this).
  const sections = ABOUT_SECTIONS.map((sec) => ({ ...sec, items: sec.ids.filter((id) => id !== 'reviewer-code' || REVIEWER_APPLY_ON).map((id) => menuItems.find((m) => m.id === id)!) }));

  return (
    <div className="flex size-full flex-col bg-background relative">
      {/* Watermark Logo Background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.015] z-0"
        style={{
          backgroundImage: `url(${nenyaLogo})`,
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '50%',
        }}
      />
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 md:px-6 py-3 md:py-4 relative z-10 flex-wrap gap-2">
        <div className="flex items-center gap-2 md:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="shrink-0"
          >
            <ArrowLeft className="size-5" />
          </Button>
          <h1 className="text-base md:text-2xl">About Nenya</h1>
        </div>
        <div className="flex items-center gap-2">
          {onRestartDemo && (
            <Button
              variant="outline"
              onClick={onRestartDemo}
              className="gap-2 border-nenya-accent-primary/40 hover:border-nenya-accent-warm hover:bg-nenya-accent-warm/10 hover:text-nenya-gold-text dark:hover:text-nenya-accent-warm text-sm md:text-base"
              size="sm"
            >
              <Play className="size-3 md:size-4" />
              <span className="hidden sm:inline">Start Demo</span>
              <span className="sm:hidden">Demo</span>
            </Button>
          )}
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-auto p-6 relative z-10 scroll-container">
        <nav aria-label="Sections of this page" className="mx-auto mb-8 flex max-w-3xl flex-wrap justify-center gap-2">
          {sections.map((sec) => (
            <a key={sec.key} href={`#about-${sec.key}`} onClick={(e) => { e.preventDefault(); document.getElementById(`about-${sec.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
              className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
              {sec.title}
            </a>
          ))}
        </nav>
        <div className="mx-auto max-w-3xl space-y-12">
          {sections.map((sec) => (
            <section key={sec.key} id={`about-${sec.key}`} aria-labelledby={`about-${sec.key}-title`} className="scroll-mt-4">
              <h2 id={`about-${sec.key}-title`} className="text-xl md:text-2xl">{sec.title}</h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">{sec.blurb}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Card
                      key={item.id}
                      className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md"
                      onClick={() => onNavigateToSection(item.id)}
                    >
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                          <Icon className="size-5 text-primary shrink-0" />
                          <span>{item.title}</span>
                        </CardTitle>
                        <CardDescription className="pt-2">
                          {item.description}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <AppFooter />
      </div>
    </div>
  );
}