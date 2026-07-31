"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Scissors, Calendar, Star, MapPin, ChevronRight, Quote, Sparkles, Shield, Zap } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import { services, barbers } from "@/lib/store";

export default function Home() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = sectionRef.current?.querySelectorAll(".animate-on-scroll");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef}>
      <HeroSection />

      {/* Serviços em Destaque */}
      <section className="py-24 bg-white dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-on-scroll">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-50 dark:bg-barber-950/30 border border-barber-200 dark:border-barber-800/50 text-sm font-medium text-barber-700 dark:text-barber-300 mb-4">
              <Sparkles className="w-4 h-4" />
              Nossos Serviços
            </span>
            <h2 className="section-title mb-4">Excelência em Cada Corte</h2>
            <p className="section-subtitle">
              Do clássico ao contemporâneo, oferecemos uma gama completa de serviços para o homem moderno.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.slice(0, 6).map((service, index) => (
              <div
                key={service.id}
                className="card-hover overflow-hidden group animate-on-scroll"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-white border border-white/10">
                      {service.category}
                    </span>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <h3 className="font-display font-semibold text-lg text-dark-900 dark:text-white">
                    {service.name}
                  </h3>
                  <p className="text-sm text-dark-500 dark:text-dark-400 line-clamp-2">
                    {service.description}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-dark-100 dark:border-dark-800">
                    <span className="text-sm text-dark-500 dark:text-dark-400">
                      {service.duration} min
                    </span>
                    <span className="text-xl font-display font-bold text-barber-600 dark:text-barber-400">
                      R$ {service.price.toFixed(2).replace(".", ",")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12 animate-on-scroll">
            <Link href="/servicos" className="btn-secondary inline-flex items-center gap-2">
              Ver Todos os Serviços
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Barbeiros */}
      <section className="py-24 bg-dark-50 dark:bg-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-on-scroll">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-50 dark:bg-barber-950/30 border border-barber-200 dark:border-barber-800/50 text-sm font-medium text-barber-700 dark:text-barber-300 mb-4">
              <Star className="w-4 h-4 fill-barber-500" />
              Nossa Equipe
            </span>
            <h2 className="section-title mb-4">Conheça Nossos Barbeiros</h2>
            <p className="section-subtitle">
              Profissionais experientes e apaixonados pelo que fazem, prontos para transformar seu visual.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {barbers.map((barber, index) => (
              <div
                key={barber.id}
                className="card-hover overflow-hidden group animate-on-scroll"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="relative h-72 overflow-hidden">
                  <img
                    src={barber.photo}
                    alt={barber.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-semibold text-white">{barber.rating}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-display font-bold text-lg text-white">
                      {barber.name}
                    </h3>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {barber.specialties.slice(0, 2).map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/10 text-white/80 border border-white/10"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-dark-500 dark:text-dark-400 line-clamp-2 leading-relaxed">
                    {barber.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="py-24 bg-white dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-on-scroll">
            <h2 className="section-title mb-4">Por que escolher a BarberKing?</h2>
            <p className="section-subtitle">
              Mais que uma barbearia, uma experiência completa de cuidado e estilo.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Profissionais Expert",
                desc: "Equipe certificada com anos de experiência e atualização constante nas tendências.",
              },
              {
                icon: Sparkles,
                title: "Produtos Premium",
                desc: "Linha exclusiva de produtos importados para cuidados capilares e barba.",
              },
              {
                icon: MapPin,
                title: "Localização Privilegiada",
                desc: "Ambiente climatizado e confortável no coração de São Paulo, com fácil acesso.",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="card-hover p-8 text-center animate-on-scroll"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-barber-500/25">
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-display font-semibold text-xl text-dark-900 dark:text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-dark-500 dark:text-dark-400 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-24 bg-dark-50 dark:bg-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-on-scroll">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-50 dark:bg-barber-950/30 border border-barber-200 dark:border-barber-800/50 text-sm font-medium text-barber-700 dark:text-barber-300 mb-4">
              <Quote className="w-4 h-4" />
              Depoimentos
            </span>
            <h2 className="section-title mb-4">O que nossos clientes dizem</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Rafael Mendes",
                text: "Melhor barbearia de São Paulo! O Ricardo é um gênio com degrades. Saí de lá me sentindo um novo homem.",
                rating: 5,
              },
              {
                name: "Gabriel Torres",
                text: "Ambiente incrível, atendimento nota 10 e o corte ficou perfeito. Virei cliente fiel com certeza!",
                rating: 5,
              },
              {
                name: "Lucas Pereira",
                text: "Fiz o combo premium e foi a melhor experiência que já tive em uma barbearia. Produtos de altíssima qualidade.",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <div
                key={testimonial.name}
                className="card p-8 animate-on-scroll"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-500 fill-yellow-500"
                    />
                  ))}
                </div>
                <Quote className="w-8 h-8 text-barber-500/30 mb-3" />
                <p className="text-dark-600 dark:text-dark-300 text-sm leading-relaxed mb-6 italic">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-dark-100 dark:border-dark-800">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center text-white font-semibold text-sm">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-dark-900 dark:text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-dark-400">Cliente VIP</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-barber-600 via-barber-700 to-amber-800" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-on-scroll">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Pronto para Transformar seu Visual?
            </h2>
            <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
              Agende seu horário agora e venha conhecer a experiência premium da BarberKing.
              Seu estilo merece o melhor.
            </p>
            <Link
              href="/agendamento"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-barber-700 font-bold text-lg rounded-2xl 
                       hover:bg-barber-50 transition-all duration-300 hover:shadow-2xl hover:scale-105 active:scale-[0.98]"
            >
              <Calendar className="w-6 h-6" />
              Agendar Agora
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
