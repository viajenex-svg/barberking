import Link from "next/link";
import { MapPin, Mail, Send, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-dark-950 border-t border-dark-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              {/* Logo da empresa */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Logo BarberKing"
                width={44}
                height={44}
                className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/15 bg-dark-900"
              />
              <div>
                <span className="text-lg font-display font-bold text-white">
                  Barber<span className="text-barber-500">King</span>
                </span>
              </div>
            </Link>
            <p className="text-dark-400 text-sm leading-relaxed">
              Tradição e estilo desde 2015. Sua experiência premium em cuidados masculinos.
            </p>
          </div>

          {/* Horários */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Horários</h4>
            <div className="space-y-2 text-sm text-dark-400">
              <div className="flex justify-between">
                <span>Seg - Sex</span>
                <span className="text-dark-300">08:00 - 19:00</span>
              </div>
              <div className="flex justify-between">
                <span>Sábado</span>
                <span className="text-dark-300">08:00 - 17:00</span>
              </div>
              <div className="flex justify-between">
                <span>Domingo</span>
                <span className="text-barber-500 font-medium">Fechado</span>
              </div>
            </div>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Contato</h4>
            <div className="space-y-3 text-sm text-dark-400">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-barber-500 shrink-0" />
                <span>Rua Augusta, 1500 - Consolação, São Paulo - SP</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-barber-500 shrink-0" />
                <span>contato@barberking.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Send className="w-4 h-4 text-barber-500 shrink-0" />
                <a
                  href="https://t.me/barberking"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-barber-500 transition-colors"
                >
                  t.me/barberking
                </a>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Fique por dentro</h4>
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-4 h-4 text-barber-500 shrink-0" />
              <span className="text-sm text-dark-400">Agende online em segundos</span>
            </div>
            <div className="mt-4">
              <Link
                href="/agendamento"
                className="btn-primary text-sm inline-flex items-center gap-2"
              >
                Agende seu Horário
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-dark-800/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-dark-500 text-sm">
            © 2024 BarberKing. Todos os direitos reservados.
          </p>
          <div className="flex gap-6 text-sm text-dark-500">
            <Link href="#" className="hover:text-dark-300 transition-colors">
              Termos de Uso
            </Link>
            <Link href="#" className="hover:text-dark-300 transition-colors">
              Política de Privacidade
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
