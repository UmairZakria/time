"use client";

import { useEffect, useState } from "react";
import { Location } from "@/app/utils/locations";

interface Props {
  location: Location;
}

export default function SmallCityCard({ location }: Props) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const t = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(new Date());
      setTime(t);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [location.timezone]);

  return (
    <div className="rounded-2xl bg-zinc-800 text-white p-6 h-full flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="text-sm text-gray-300">{location.state}</div>
        <div className="text-xs text-gray-400">UTC</div>
      </div>
      <div className="mt-4 text-3xl font-semibold tracking-tight">{time}</div>
    </div>
  );
}
