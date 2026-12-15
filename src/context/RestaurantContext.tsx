'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { RestaurantSettings } from '../types/api';
import { settingsService } from '../services/settings.service';

interface RestaurantContextType {
  settings: RestaurantSettings | null;
  isLoading: boolean;
  isStoreOpen: boolean;
  isTableReservationOpen: boolean;
  isClosedToday: boolean;
  isScheduledClosureActive: boolean;
  scheduledClosureDate: string;
  scheduledClosureReason: string;
  closureBannerMessage: string;
  isDateClosed: (dateStr?: string) => boolean;
  refreshSettings: () => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

function getTodayIsoInTimezone(timeZone = 'Asia/Kolkata'): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await settingsService.getSettings();
      setSettings(data);
    } catch {
      // keep existing settings on transient failure
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshSettings();
      }
    };

    window.addEventListener('focus', refreshSettings);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const intervalId = window.setInterval(refreshSettings, 30000);

    return () => {
      window.removeEventListener('focus', refreshSettings);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
  }, [refreshSettings]);

  const scheduledClosureEnabled = Boolean(settings?.scheduledClosureEnabled);
  const scheduledClosureDate = (settings?.scheduledClosureDate || '').trim();
  const scheduledClosureReason = (settings?.scheduledClosureReason || '').trim();
  const todayIso = getTodayIsoInTimezone(settings?.timezone || 'Asia/Kolkata');

  const isClosedToday = Boolean(
    scheduledClosureEnabled && scheduledClosureDate && scheduledClosureDate === todayIso
  );
  const isScheduledClosureActive = Boolean(
    scheduledClosureEnabled && scheduledClosureDate && scheduledClosureDate >= todayIso
  );

  const isStoreOpen = settings?.orderAcceptanceEnabled !== false && !isClosedToday;
  const isTableReservationOpen = settings?.tableReservationEnabled !== false && !isClosedToday;

  const isDateClosed = useCallback(
    (dateStr?: string) => {
      if (isClosedToday) return true;
      if (!scheduledClosureEnabled || !scheduledClosureDate || !dateStr) return false;
      return dateStr.trim() === scheduledClosureDate;
    },
    [isClosedToday, scheduledClosureEnabled, scheduledClosureDate]
  );

  const closureBannerMessage = isClosedToday
    ? scheduledClosureReason
      ? `Today the restaurant is closed (${scheduledClosureReason}).`
      : 'Today the restaurant is closed.'
    : isScheduledClosureActive
    ? scheduledClosureReason
      ? `Scheduled closure on ${scheduledClosureDate} (${scheduledClosureReason}).`
      : `Notice: The restaurant will be closed on ${scheduledClosureDate}.`
    : '';

  return (
    <RestaurantContext.Provider
      value={{
        settings,
        isLoading,
        isStoreOpen,
        isTableReservationOpen,
        isClosedToday,
        isScheduledClosureActive,
        scheduledClosureDate,
        scheduledClosureReason,
        closureBannerMessage,
        isDateClosed,
        refreshSettings,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
};
