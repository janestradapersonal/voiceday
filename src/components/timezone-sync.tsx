"use client";

import { useEffect } from "react";
import { updateTimezone } from "@/app/actions/profile";

/** Keeps the profile timezone in sync with the device, so "today" matches the user's day. */
export function TimezoneSync({ current }: { current: string }) {
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz !== current) void updateTimezone(tz);
  }, [current]);
  return null;
}
