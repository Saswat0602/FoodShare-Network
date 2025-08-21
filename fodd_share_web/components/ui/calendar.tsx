"use client"

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface CalendarProps {
  className?: string;
  selected?: Date;
  onSelect?: (date: Date) => void;
  mode?: "single" | "range";
  initialFocus?: boolean;
  [key: string]: any;
}

function Calendar({ 
  className, 
  selected, 
  onSelect, 
  mode = "single",
  ...props 
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: Array<{
      date: Date;
      isCurrentMonth: boolean;
      day: number;
    }> = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevMonthDay = new Date(year, month, 0 - (startingDayOfWeek - 1 - i));
      days.push({
        date: prevMonthDay,
        isCurrentMonth: false,
        day: prevMonthDay.getDate()
      });
    }
    
    // Add days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
        day: day
      });
    }
    
    // Add days from next month to complete the grid
    const remainingCells = 42 - days.length; // 6 rows × 7 days
    for (let day = 1; day <= remainingCells; day++) {
      const nextMonthDay = new Date(year, month + 1, day);
      days.push({
        date: nextMonthDay,
        isCurrentMonth: false,
        day: day
      });
    }
    
    return days;
  };
  
  const days = getDaysInMonth(currentMonth);
  
  const navigateMonth = (direction: number) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };
  
  const handleDayClick = (dayData: { date: Date; isCurrentMonth: boolean; day: number }) => {
    if (onSelect && dayData.isCurrentMonth) {
      onSelect(dayData.date);
    }
  };
  
  const isSelected = (date: Date) => {
    if (!selected) return false;
    return date.toDateString() === selected.toDateString();
  };
  
  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className={cn("p-3 w-full max-w-sm mx-auto", className)}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex justify-center items-center relative">
          <button
            type="button"
            onClick={() => navigateMonth(-1)}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 absolute left-1"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <div className="text-sm font-medium">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </div>
          
          <button
            type="button"
            onClick={() => navigateMonth(1)}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 absolute right-1"
            )}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        
        {/* Calendar Grid */}
        <div className="w-full">
          {/* Day Headers */}
          <div className="grid grid-cols-7 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-muted-foreground text-center text-xs font-normal p-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-0">
            {days.slice(0, 42).map((dayData, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleDayClick(dayData)}
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-9 w-9 p-0 font-normal text-sm",
                  "hover:bg-accent hover:text-accent-foreground",
                  !dayData.isCurrentMonth && "text-muted-foreground opacity-50",
                  isSelected(dayData.date) && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground rounded-md font-semibold",
                  isToday(dayData.date) && !isSelected(dayData.date) && "bg-accent text-accent-foreground"
                )}
              >
                {dayData.day}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Calendar.displayName = "Calendar"

export { Calendar }
