"use client";

import { Clock, AlertCircle } from "lucide-react";
import type { TimeSlot } from "@/types";

interface Props {
  slots: TimeSlot[];
  selectedTime: string | null;
  onSelectTime: (time: string) => void;
  loading?: boolean;
}

export default function TimeSlotPicker({
  slots,
  selectedTime,
  onSelectTime,
  loading,
}: Props) {
  // Group slots by period
  const morning = slots.filter(
    (s) => parseInt(s.time) >= 8 && parseInt(s.time) < 12
  );
  const afternoon = slots.filter(
    (s) => parseInt(s.time) >= 12 && parseInt(s.time) < 18
  );

  const renderSlots = (periodSlots: TimeSlot[], label: string) => {
    if (periodSlots.length === 0) return null;
    return (
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-dark-500 dark:text-dark-400">
          {label}
        </h4>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {periodSlots.map((slot) => {
            const isSelected = selectedTime === slot.time;
            return (
              <button
                key={slot.time}
                onClick={() => slot.available && onSelectTime(slot.time)}
                disabled={!slot.available}
                className={`
                  relative py-3 px-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${
                    !slot.available
                      ? "bg-dark-50 dark:bg-dark-800/50 text-dark-300 dark:text-dark-600 cursor-not-allowed line-through"
                      : isSelected
                        ? "bg-barber-500 text-white shadow-lg shadow-barber-500/25 scale-105"
                        : "bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-700 dark:text-dark-300 hover:border-barber-500 hover:text-barber-700 dark:hover:text-barber-300 hover:bg-barber-50 dark:hover:bg-barber-950/30"
                  }
                `}
              >
                {slot.time}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-barber-500" />
          <h3 className="font-display font-semibold text-dark-900 dark:text-white">
            Horários Disponíveis
          </h3>
        </div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-3">
              <div className="h-4 w-24 bg-dark-200 dark:bg-dark-700 rounded animate-pulse" />
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((j) => (
                  <div
                    key={j}
                    className="h-11 bg-dark-100 dark:bg-dark-800 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!slots.length) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-barber-500" />
          <h3 className="font-display font-semibold text-dark-900 dark:text-white">
            Horários Disponíveis
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <AlertCircle className="w-12 h-12 text-dark-300 dark:text-dark-600 mb-3" />
          <p className="text-dark-500 dark:text-dark-400 text-sm">
            Selecione uma data e um barbeiro para ver os horários disponíveis.
          </p>
        </div>
      </div>
    );
  }

  const availableCount = slots.filter((s) => s.available).length;

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-barber-500" />
          <h3 className="font-display font-semibold text-dark-900 dark:text-white">
            Horários Disponíveis
          </h3>
        </div>
        <span className="text-xs text-dark-500 dark:text-dark-400 bg-dark-100 dark:bg-dark-800 px-3 py-1 rounded-full">
          {availableCount} disponíveis
        </span>
      </div>

      <div className="space-y-6">
        {renderSlots(morning, "Manhã")}
        {renderSlots(afternoon, "Tarde")}
      </div>
    </div>
  );
}
