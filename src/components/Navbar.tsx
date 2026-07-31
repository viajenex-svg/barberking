"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Calendar, Settings, Home, UserRound } from "lucide-react";
import GoogleLoginButton from "./GoogleLoginButton";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Início", icon: Home },
    { href: "/servicos", label: "Serviços" },
    { href: "/agendamento", label: "Agendar" },
    { href: "/login", label: "Entrar", icon: UserRound },
    { href: "/admin", label: "Admin", icon: Settings },
    { href: "/admin/configuracoes", label: "Config" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass shadow-lg border-b border-dark-200/50 dark:border-dark-700/50"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group"
          >
            {/* Logo da empresa */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo BarberKing"
              width={44}
              height={44}
              className="w-11 h-11 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15 bg-dark-900 shadow-lg shadow-barber-500/25 group-hover:shadow-barber-500/40 group-hover:scale-105 transition-all duration-300"
            />
            <div className="flex flex-col">
              <span className="text-lg font-display font-bold text-dark-900 dark:text-white leading-tight">
                Barber<span className="text-barber-500">King</span>
              </span>
              <span className="text-[10px] text-dark-400 dark:text-dark-500 font-medium uppercase tracking-widest">
                Barbearia Premium
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 rounded-xl text-sm font-medium text-dark-600 dark:text-dark-400 
                         hover:text-barber-600 dark:hover:text-barber-400 hover:bg-barber-50 dark:hover:bg-barber-950/30
                         transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
            <div className="ml-2">
              <GoogleLoginButton compact />
            </div>
            <Link
              href="/agendamento"
              className="ml-2 btn-primary !py-2.5 !px-5 !text-sm flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Agendar Agora
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
            aria-label="Menu"
          >
            {isOpen ? (
              <X className="w-6 h-6 text-dark-700 dark:text-dark-300" />
            ) : (
              <Menu className="w-6 h-6 text-dark-700 dark:text-dark-300" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden transition-all duration-300 overflow-hidden ${
            isOpen ? "max-h-[70vh] overflow-y-auto opacity-100 pb-6" : "max-h-0 opacity-0"
          }`}
        >
          <div className="flex flex-col gap-1 pt-2 border-t border-dark-200/50 dark:border-dark-700/50">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-dark-600 dark:text-dark-400
                         hover:text-barber-600 dark:hover:text-barber-400 hover:bg-barber-50 dark:hover:bg-barber-950/30
                         transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/agendamento"
              onClick={() => setIsOpen(false)}
              className="mt-2 btn-primary text-center"
            >
              <Calendar className="w-4 h-4 inline mr-2" />
              Agendar Agora
            </Link>
            <div className="mt-3 border-t border-dark-200/50 dark:border-dark-700/50 pt-4 flex justify-center">
              <GoogleLoginButton />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
