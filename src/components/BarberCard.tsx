"use client";

import { Star } from "lucide-react";
import type { Barber } from "@/types";

interface Props {
  barber: Barber;
  onSelect: (barber: Barber) => void;
  isSelected?: boolean;
}

export default function BarberCard({ barber, onSelect, isSelected }: Props) {
  return (
    <div
      onClick={() => onSelect(barber)}
      className={`card-hover cursor-pointer overflow-hidden group ${
        isSelected
          ? "ring-2 ring-barber-500 shadow-lg shadow-barber-500/10"
          : ""
      }`}
    >
      {/* Photo */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={barber.photo}
          alt={barber.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
        
        {/* Rating */}
        <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10">
          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          <span className="text-sm font-semibold text-white">{barber.rating}</span>
        </div>

        {/* Name at bottom */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="font-display font-semibold text-xl text-white">
            {barber.name}
          </h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">
          {barber.bio}
        </p>

        <div className="flex flex-wrap gap-2">
          {barber.specialties.map((specialty) => (
            <span
              key={specialty}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-barber-50 dark:bg-barber-950/30 text-barber-700 dark:text-barber-300 border border-barber-100 dark:border-barber-900/30"
            >
              {specialty}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
