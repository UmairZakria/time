"use client";

import Link from "next/link";
import { useState } from "react";
import { X, MessageSquare, Send, CheckCircle } from "lucide-react";

export default function Footer() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackText.trim()) {
      setFeedbackSubmitted(true);
      setTimeout(() => {
        setFeedbackOpen(false);
        setFeedbackSubmitted(false);
        setFeedbackText("");
      }, 2000);
    }
  };

  return (
    <footer className="w-full bg-black text-gray-300 border-t border-white/5 py-12 px-6 md:px-12 font-poppins relative z-40">
      {/* Top Banner Link */}
      {/* <div className="w-full flex justify-center mb-10 pb-8 border-b border-white/5">
        <Link 
          href="/map/printable" 
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#2EAFFF] hover:text-[#2EAFFF]/80 hover:scale-102 transition-all"
        >
          <span>↳</span>
          <span>See all printable time zone maps</span>
        </Link>
      </div> */}

      {/* Grid columns */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
        {/* Column 1: Time */}
        <div className="flex flex-col gap-4">
          <h4 className="font-orbitron font-bold text-lg tracking-widest text-[#2EAFFF] uppercase select-none">
            Time
          </h4>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link
              href="/time/current"
              className="hover:text-white transition-colors"
            >
              Your current time
            </Link>
            <Link
              href="/timer/10-minutes"
              className="hover:text-white transition-colors"
            >
              10 minute timer
            </Link>
            <Link
              href="/timer/5-minutes"
              className="hover:text-white transition-colors"
            >
              5 minute timer
            </Link>
            <Link
              href="/time/india"
              className="hover:text-white transition-colors"
            >
              Time in India
            </Link>
            <Link
              href="/world-clock"
              className="hover:text-white transition-colors"
            >
              World Clock
            </Link>
          </div>
        </div>

        {/* Column 2: Time Zones */}
        <div className="flex flex-col gap-4">
          <h4 className="font-orbitron font-bold text-lg tracking-widest text-[#FF7675] uppercase select-none">
            Time Zones
          </h4>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link
              href="/#us-map"
              className="hover:text-white transition-colors"
            >
              US Map
            </Link>
            <Link
              href="/time-zone/pacific"
              className="hover:text-white transition-colors"
            >
              Pacific time zone
            </Link>
            <Link
              href="/time-zone/mountain"
              className="hover:text-white transition-colors"
            >
              Mountain time zone
            </Link>
            <Link
              href="/time-zone/central"
              className="hover:text-white transition-colors"
            >
              Central time zone
            </Link>
            <Link
              href="/time-zone/eastern"
              className="hover:text-white transition-colors"
            >
              Eastern time zone
            </Link>
            <Link
              href="/time-zone/convert"
              className="hover:text-white transition-colors"
            >
              Convert a time zone
            </Link>
            <Link
              href="/daylight-savings"
              className="hover:text-white transition-colors"
            >
              Daylight savings 2024
            </Link>
          </div>
        </div>

        {/* Column 3: Maps */}
        <div className="flex flex-col gap-4">
          <h4 className="font-orbitron font-bold text-lg tracking-widest text-[#00CEC9] uppercase select-none">
            Maps
          </h4>
          <div className="flex flex-col gap-2.5 text-sm">
            <Link
              href="/map/usa"
              className="hover:text-white transition-colors"
            >
              Map of USA
            </Link>
            <Link
              href="/map/printable"
              className="hover:text-white transition-colors"
            >
              Printable maps
            </Link>
          </div>
        </div>

        {/* Column 4: Share Feedback */}
        <div className="flex flex-col gap-4 lg:items-end">
          <span className="text-xs text-gray-400 font-poppins block lg:text-right">
            Got thoughts?
          </span>
          <button
            onClick={() => setFeedbackOpen(true)}
            className="px-6 py-2.5 bg-transparent border-2 border-white/20 hover:border-white text-white rounded-md text-xs font-bold tracking-widest uppercase hover:bg-white/5 transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <MessageSquare className="size-3.5" />
            Share Feedback
          </button>
        </div>
      </div>

      {/* Copy info */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-4">
        <span>© 2026 U.S.A. Time & Weather. All rights reserved.</span>
        <div className="flex items-center gap-2">
          <span>Made by Umair at</span>
          <Link
            href="https://umairlab.com"
            className="flex items-baseline font-comfortaa gap-1 tracking-tighter"
          >
            <span className="text-white font-bold text-lg">.umair</span>
            <span className="font-comfortaa text-transparent bg-gradient-to-tr from-[#b622a7] to-primary bg-clip-text">
              lab
            </span>
          </Link>
        </div>
      </div>

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#131924] border border-white/10 p-6 rounded-2xl shadow-2xl relative">
            <button
              onClick={() => setFeedbackOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="size-5" />
            </button>

            {feedbackSubmitted ? (
              <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
                <CheckCircle className="size-12 text-[#2EAFFF] " />
                <h3 className="text-lg font-bold font-comfortaa">
                  Feedback Submitted!
                </h3>
                <p className="text-gray-400 text-xs">
                  Thank you for helping us improve.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleFeedbackSubmit}
                className="flex flex-col gap-4"
              >
                <h3 className="text-lg font-bold font-comfortaa">
                  Share your feedback
                </h3>
                <p className="text-gray-400 text-xs">
                  Let us know how we can make this U.S. Time Zones application
                  better.
                </p>
                <textarea
                  required
                  rows={4}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us what you think..."
                  className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#2EAFFF]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2EAFFF] text-black font-semibold rounded-xl text-sm hover:bg-[#2EAFFF]/90 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="size-4" />
                  Submit Feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
