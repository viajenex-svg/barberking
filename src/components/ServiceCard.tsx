"use client";

import { Clock } from "lucide-react";
import type { Service } from "@/types";

interface Props {
  service: Service;
  onSelect: (service: Service) => void;
  isSelected?: boolean;
}

export default function ServiceCard({ service, onSelect, isSelected }: Props) {
  return (
    <div
      onClick={() => onSelect(service)}
      className={`card-hover cursor-pointer overflow-hidden group ${
        isSelected
          ? "ring-2 ring-barber-500 shadow-lg shadow-barber-500/10"
          : ""
      }`}
    >
      {/* Image */}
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

      {/* Content */}
      <div className="p-5 space-y-3">
        <h3 className="font-display font-semibold text-lg text-dark-900 dark:text-white group-hover:text-barber-600 dark:group-hover:text-barber-400 transition-colors">
          {service.name}
        </h3>

        <p className="text-sm text-dark-500 dark:text-dark-400 line-clamp-2">
          {service.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-dark-100 dark:border-dark-800">
          <div className="flex items-center gap-2 text-sm text-dark-500 dark:text-dark-400">
            <Clock className="w-4 h-4 text-barber-500" />
            <span>{service.duration} min</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-dark-400 dark:text-dark-500">R$</span>
            <span className="text-xl font-display font-bold text-barber-600 dark:text-barber-400">
              {service.price.toFixed(2).replace(".", ",")}
            </span>
          </div>
        </div>

        {isSelected && (
          <div className="absolute inset-0 ring-2 ring-barber-500 rounded-3xl pointer-events-none" />
        )}
      </div>      </div>
    );
  }
