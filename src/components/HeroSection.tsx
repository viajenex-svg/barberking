"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Scissors, Calendar, ChevronRight, Star, Shield, Zap } from "lucide-react";

export default function HeroSection() {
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
    <section ref={sectionRef} className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-barber-900/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-900/10 via-transparent to-transparent" />

      {/* Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-40">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="animate-on-scroll">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-500/10 border border-barber-500/20 mb-6">
                <Star className="w-4 h-4 text-barber-500 fill-barber-500" />
                <span className="text-sm font-medium text-barber-400">
                  Excelência em Barbearia desde 2015
                </span>
              </div>
            </div>

            <div className="animate-on-scroll" style={{ transitionDelay: "100ms" }}>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-[1.1]">
                Onde o Estilo
                <br />
                <span className="bg-gradient-to-r from-barber-400 via-amber-400 to-barber-500 text-transparent bg-clip-text">
                  Encontra a Tradição
                </span>
              </h1>
            </div>

            <div className="animate-on-scroll" style={{ transitionDelay: "200ms" }}>
              <p className="text-lg md:text-xl text-dark-400 leading-relaxed max-w-lg">
                Experiência premium em cuidados masculinos. Cortes modernos, barbas impecáveis e o melhor da barbearia clássica em um só lugar.
              </p>
            </div>

            <div className="animate-on-scroll flex flex-col sm:flex-row gap-4" style={{ transitionDelay: "300ms" }}>
              <Link href="/agendamento" className="btn-primary text-lg flex items-center justify-center gap-2 group">
                <Calendar className="w-5 h-5" />
                Agende seu Horário
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/servicos" className="btn-secondary text-lg flex items-center justify-center">
                Ver Serviços
              </Link>
            </div>

            {/* Stats */}
            <div className="animate-on-scroll grid grid-cols-3 gap-8 pt-8" style={{ transitionDelay: "400ms" }}>
              {[
                { number: "10+", label: "Anos de Experiência", icon: Shield },
                { number: "15K+", label: "Clientes Atendidos", icon: Zap },
                { number: "4.9", label: "Avaliação Média", icon: Star },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="flex justify-center mb-2">
                    <stat.icon className="w-5 h-5 text-barber-500" />
                  </div>
                  <div className="text-2xl md:text-3xl font-display font-bold text-white">
                    {stat.number}
                  </div>
                  <div className="text-xs text-dark-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Image */}
          <div className="hidden lg:block animate-on-scroll" style={{ transitionDelay: "200ms" }}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-barber-500/20 to-amber-500/20 rounded-3xl blur-3xl" />
              <div className="relative rounded-3xl overflow-hidden border border-white/5">
                <img
                  src="https://images.unsplash.com/photo-1585747861115-7f2b89a6c183?w=800&h=1000&fit=crop"
                  alt="Barbearia Premium"
                  fetchPriority="high"
                  className="w-full h-[600px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent" />
              </div>

              {/* Floating Cards */}
              <div className="absolute -bottom-4 -left-4 glass rounded-2xl p-4 shadow-2xl border border-dark-700/50 animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Ambiente Premium</div>
                    <div className="text-xs text-dark-400">Climatizado e confortável</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
