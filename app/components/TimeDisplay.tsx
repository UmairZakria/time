'use client';

import { useState, useEffect } from 'react';
import { Location } from '@/app/utils/locations';

interface TimeDisplayProps {
  location: Location;
}

export default function TimeDisplay({ location }: TimeDisplayProps) {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: location.timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });

      const dateFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: location.timezone,
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      setTime(formatter.format(new Date()));
      setDate(dateFormatter.format(new Date()));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [location.timezone]);

  return (
    <div className="text-center space-y-2">
      <h2 className="text-2xl font-bold text-white">
        {location.state}, {location.country}
      </h2>
      <p className="text-5xl font-bold text-[#2EAFFF]">{time}</p>
      <p className="text-lg text-gray-400">{date}</p>
    </div>
  );
}
