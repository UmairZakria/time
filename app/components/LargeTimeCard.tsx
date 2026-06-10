"use client";

import { useEffect, useState } from "react";
import { Location } from "@/app/utils/locations";

interface Props {
  location: Location;
}

export default function LargeTimeCard({ location }: Props) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const update = () => {
      const t = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(new Date());

      const d = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(new Date());

      setTime(t);
      setDate(d);
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [location.timezone]);

  return (
    <div className="rounded-3xl bg-black text-white p-12 h-full flex flex-col justify-center shadow-2xl">
      <div className="text-left">
        <div className="text-7xl md:text-[9rem] font-extrabold leading-none tracking-tight">{time.split(":")[0]}{time.includes(':') ? ':' + time.split(':')[1] + ':' + time.split(':')[2] : ''}</div>
        <div className="mt-4 text-xl text-gray-300">{date}</div>
        <div className="mt-6 text-3xl font-medium">{location.state}, {location.country}</div>
      </div>
    </div>
  );
}
