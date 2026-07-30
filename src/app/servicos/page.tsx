"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Calendar, ChevronRight, Clock, Sparkles } from "lucide-react";
import { services } from "@/lib/store";

const categories = [
  { id: "todos", label: "Todos" },
  { id: "cortes", label: "Cortes" },
  { id: "barba", label: "Barba" },
  { id: "combos", label: "Combos" },
  { id: "tratamentos", label: "Tratamentos" },
  { id: "extras", label: "Extras" },
];

export default function ServicosPage() {
  const [activeCategory, setActiveCategory] = useState("todos");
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

  const filteredServices =
    activeCategory === "todos"
      ? services
      : services.filter((s) => s.category === activeCategory);

  return (
    <div ref={sectionRef} className="pt-28 pb-20">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center animate-on-scroll">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-50 dark:bg-barber-950/30 border border-barber-200 dark:border-barber-800/50 text-sm font-medium text-barber-700 dark:text-barber-300 mb-4">
            <Sparkles className="w-4 h-4" />
            Nossos Serviços
          </span>
          <h1 className="section-title mb-4">Tabela de Preços</h1>
          <p className="section-subtitle">
            Do clássico ao contemporâneo, oferecemos uma gama completa de serviços para o homem moderno.
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 animate-on-scroll">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeCategory === cat.id
                  ? "bg-barber-500 text-white shadow-lg shadow-barber-500/25"
                  : "bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-600 dark:text-dark-400 hover:border-barber-500 hover:text-barber-600 dark:hover:text-barber-400"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service, index) => (
            <div
              key={service.id}
              className="card-hover overflow-hidden group animate-on-scroll"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-md text-white border border-white/10">
                    {service.category}
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <h3 className="font-display font-semibold text-xl text-dark-900 dark:text-white group-hover:text-barber-600 dark:group-hover:text-barber-400 transition-colors">
                  {service.name}
                </h3>
                <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">
                  {service.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-dark-100 dark:border-dark-800">
                  <div className="flex items-center gap-2 text-sm text-dark-500 dark:text-dark-400">
                    <Clock className="w-4 h-4 text-barber-500" />
                    <span>{service.duration} minutos</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-dark-400 dark:text-dark-500">a partir de</span>
                    <div className="text-2xl font-display font-bold text-barber-600 dark:text-barber-400">
                      R$ {service.price.toFixed(2).replace(".", ",")}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center mt-16 animate-on-scroll">
        <Link href="/agendamento" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
          <Calendar className="w-5 h-5" />
          Agendar Horário
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
