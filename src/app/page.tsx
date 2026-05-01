import Link from "next/link";
import {
  BookOpen,
  Trophy,
  Users,
  Briefcase,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  GraduationCap
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-[#1E293B]">
      
      {/* ── HEADER NAVIGATION ── */}
      <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-[#1E40AF] flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1E293B] leading-tight">ISTA</p>
              <p className="text-[10px] text-[#475569] font-medium leading-tight">Kasba Tadla</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#475569] hover:text-[#1E40AF] transition-colors"
            >
              Se Connecter
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-bold rounded-lg shadow-sm transition-all"
            >
              S&apos;inscrire
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section 
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #EEF2FF 0%, #DBEAFE 40%, #BFDBFE 70%, #93C5FD 100%)" }}
      >
        <style>{`
          .crescent-moon {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            box-shadow: -20px 10px 0 #BFDBFE;
            opacity: 0.6;
          }
          .shooting-star {
            width: 60px;
            height: 2px;
            background: #ffffff;
            opacity: 0.4;
            transform: rotate(-45deg);
          }
        `}</style>

        {/* Floating Diamonds Left */}
        <div className="absolute top-20 -left-10 w-48 h-48 bg-[#93C5FD] opacity-25 rotate-45 rounded-3xl" />
        <div className="absolute top-32 left-10 w-40 h-40 bg-[#93C5FD] opacity-25 rotate-45 rounded-3xl" />
        
        {/* Floating Diamonds Right */}
        <div className="absolute top-40 -right-10 w-56 h-56 bg-[#93C5FD] opacity-25 rotate-45 rounded-3xl" />
        <div className="absolute top-10 right-20 w-32 h-32 bg-[#93C5FD] opacity-25 rotate-45 rounded-3xl" />

        {/* Watermarks */}
        <div className="absolute bottom-32 left-10 flex flex-col items-start select-none pointer-events-none opacity-15 text-[#60A5FA]">
          <span className="font-black text-[3rem] leading-none tracking-tight">OFPPT</span>
          <span className="font-bold text-lg mt-1 tracking-wide">La Voie de l&apos;Avenir</span>
        </div>
        <div className="absolute top-40 right-10 flex flex-col items-end select-none pointer-events-none opacity-15 text-[#60A5FA] text-right">
          <span className="font-black text-[3rem] leading-none tracking-tight">OFPPT</span>
          <span className="font-bold text-lg mt-1 tracking-wide">La Voie de l&apos;Avenir</span>
        </div>

        {/* Crescent Moon */}
        <div className="absolute top-16 right-[15%] crescent-moon" />

        {/* Shooting Stars */}
        <div className="absolute top-24 left-[30%] shooting-star" />
        <div className="absolute top-32 right-[40%] shooting-star" />

        {/* Scattered Stars/Dots */}
        <div className="absolute top-32 left-1/4 w-2 h-2 bg-white rounded-full opacity-70" />
        <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-[#60A5FA] rounded-full opacity-70" />
        <div className="absolute top-20 right-1/4 w-2 h-2 bg-[#60A5FA] rounded-full opacity-70" />
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-white rounded-full opacity-70" />
        <div className="absolute bottom-40 left-20 w-2 h-2 bg-white rounded-full opacity-70" />
        <div className="absolute bottom-32 right-[30%] w-2 h-2 bg-[#60A5FA] rounded-full opacity-70" />
        <div className="absolute top-48 right-[10%] w-1 h-1 bg-white rounded-full opacity-70" />
        <div className="absolute bottom-1/2 left-[10%] w-2 h-2 bg-[#60A5FA] rounded-full opacity-70" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-48 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold uppercase tracking-wider mb-8 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            PLATEFORME CAMPUS — ISTA KASBA TADLA
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black text-[#1E293B] mb-6 tracking-tight leading-tight max-w-4xl">
            L&apos;Excellence Académique <br />
            <span className="text-[#1D4ED8]">à Portée de Main.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-[#64748B] max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            Un espace numérique unifié conçu pour les stagiaires de l&apos;ISTA Kasba Tadla. 
            Accédez à vos ressources, découvrez des opportunités et participez à la vie du campus.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/register"
              className="flex items-center justify-center px-8 h-12 bg-[#1D4ED8] text-white hover:bg-[#1e40af] text-base font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all w-full sm:w-auto"
            >
              Créer mon espace <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center px-8 h-12 bg-white border border-[#E2E8F0] text-[#1E293B] hover:bg-[#F8FAFC] text-base font-bold rounded-xl shadow-sm transition-all w-full sm:w-auto"
            >
              Espace Stagiaire
            </Link>
          </div>
        </div>
        
        {/* Wave at Bottom */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-0">
          <svg className="relative block w-full h-[60px] md:h-[100px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,121.32,201.3,115.3,242.41,111.9,282.72,83.9,321.39,56.44Z" fill="#ffffff" />
          </svg>
        </div>
      </section>

      {/* ── STATS SECTION ── */}
      <section className="py-12 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x-0 md:divide-x divide-[#E2E8F0] text-center">
            {[
              { value: "1 500+", label: "Stagiaires Actifs", icon: Users },
              { value: "800+", label: "Ressources de Cours", icon: BookOpen },
              { value: "120+", label: "Opportunités Pro", icon: Briefcase },
              { value: "100%", label: "Accès Sécurisé", icon: ShieldCheck },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] flex items-center justify-center mb-3">
                  <Icon className="h-6 w-6 text-[#2563EB]" />
                </div>
                <h3 className="text-3xl font-black text-[#1E293B]">{value}</h3>
                <p className="text-sm font-semibold text-[#64748B] mt-1 uppercase tracking-wide">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1E293B] mb-4">
              Des outils modernes pour votre réussite.
            </h2>
            <p className="text-[#64748B] text-lg font-medium">
              Une interface unifiée regroupant cours, événements et classements, pensée pour faciliter votre quotidien au sein de l&apos;institut.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<BookOpen className="h-6 w-6 text-[#1E40AF]" />}
              title="Ressources Numériques"
              description="Accédez à tous vos cours, TP, et examens des années précédentes classés par filière et toujours disponibles."
            />
            <FeatureCard
              icon={<Briefcase className="h-6 w-6 text-[#1E40AF]" />}
              title="Opportunités & Stages"
              description="Ne manquez aucune offre de stage ou d&apos;emploi grâce à notre tableau d&apos;opportunités mis à jour régulièrement."
            />
            <FeatureCard
              icon={<Trophy className="h-6 w-6 text-[#1E40AF]" />}
              title="Classement & Engagement"
              description="Partagez des ressources pour gagner des crédits et montez dans le classement des étudiants les plus actifs."
            />
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ── */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1E40AF] rounded-3xl p-10 md:p-14 text-center relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-[#2563EB] rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-[#1E3A8A] rounded-full blur-3xl opacity-50" />
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Prêt à intégrer votre espace ?
              </h2>
              <p className="text-[#DBEAFE] text-lg mb-8 max-w-2xl mx-auto font-medium">
                L&apos;inscription est réservée aux stagiaires et formateurs de l&apos;ISTA Kasba Tadla. Rejoignez votre promotion dès aujourd&apos;hui.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-8 h-14 bg-white text-[#1E40AF] hover:bg-[#F8FAFC] text-base font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
              >
                Créer un compte <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0F172A] pt-16 pb-8 border-t border-[#1E293B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[#1E40AF] flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-base font-bold text-white leading-tight">ISTA Hub</p>
                <p className="text-xs text-[#94A3B8] font-medium leading-tight">Kasba Tadla — OFPPT</p>
              </div>
            </div>
            
            <div className="flex gap-6 text-sm font-medium text-[#94A3B8]">
              <Link href="/login" className="hover:text-white transition-colors">Connexion</Link>
              <Link href="/register" className="hover:text-white transition-colors">Inscription</Link>
              <a href="#" className="hover:text-white transition-colors">Support</a>
            </div>
          </div>
          
          <div className="mt-10 pt-8 border-t border-[#1E293B] text-center">
            <p className="text-sm text-[#64748B]">
              © {new Date().getFullYear()} Plateforme Numérique ISTA Kasba Tadla. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white p-8 rounded-2xl border border-[#E2E8F0] hover:border-[#BFDBFE] hover:shadow-md transition-all duration-200">
      <div className="h-14 w-14 rounded-xl bg-[#EFF6FF] flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-[#1E293B] mb-3">{title}</h3>
      <p className="text-[#64748B] leading-relaxed font-medium">
        {description}
      </p>
    </div>
  );
}
