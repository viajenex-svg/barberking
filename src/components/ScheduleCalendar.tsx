"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

interface Props {
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export default function ScheduleCalendar({ selectedDate, onSelectDate }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    return { startDay, totalDays, year, month };
  }, [currentMonth]);

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];

  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const prevMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));

  const nextMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  const isDateDisabled = (day: number) => {
    const date = new Date(daysInMonth.year, daysInMonth.month, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Disable past dates
    if (date < today) return true;
    // Disable Sundays
    if (date.getDay() === 0) return true;
    return false;
  };

  const formatDateStr = (day: number) => {
    const month = String(daysInMonth.month + 1).padStart(2, "0");
    const dayStr = String(day).padStart(2, "0");
    return `${daysInMonth.year}-${month}-${dayStr}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-barber-500" />
          <h3 className="font-display font-semibold text-dark-900 dark:text-white">
            Selecione a Data
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-dark-600 dark:text-dark-400" />
          </button>
          <span className="text-sm font-medium text-dark-700 dark:text-dark-300 min-w-[140px] text-center">
            {monthNames[daysInMonth.month]} {daysInMonth.year}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-dark-600 dark:text-dark-400" />
          </button>
        </div>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((name) => (
          <div
            key={name}
            className="text-center text-xs font-medium text-dark-400 dark:text-dark-500 py-2"
          >
            {name}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for start day */}
        {Array.from({ length: daysInMonth.startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth.totalDays }).map((_, i) => {
          const day = i + 1;
          const dateStr = formatDateStr(day);
          const disabled = isDateDisabled(day);
          const isSelected = selectedDate === dateStr;
          const isToday =
            `${daysInMonth.year}-${String(daysInMonth.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}` ===
            `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

          return (
            <button
              key={day}
              onClick={() => !disabled && onSelectDate(dateStr)}
              disabled={disabled}
              className={`
                relative w-full aspect-square rounded-xl text-sm font-medium transition-all duration-200
                ${disabled
                  ? "text-dark-300 dark:text-dark-700 cursor-not-allowed line-through"
                  : isSelected
                    ? "bg-barber-500 text-white shadow-lg shadow-barber-500/25 scale-105"
                    : isToday
                      ? "bg-barber-50 dark:bg-barber-950/30 text-barber-700 dark:text-barber-300 border border-barber-200 dark:border-barber-800"
                      : "text-dark-700 dark:text-dark-300 hover:bg-barber-50 dark:hover:bg-barber-950/30 hover:text-barber-700 dark:hover:text-barber-300"
                }
              `}
            >
              <span className="relative z-10">{day}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
