"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  userId: string;
  isAdmin: boolean;
};

export function DashboardRealtimeRefresh({ userId, isAdmin }: Props) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    const refresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        router.refresh();
        refreshTimer = null;
      }, 150);
    };

    let channel = supabase.channel(`dashboard-${userId}`);
    channel = channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "submissions",
        ...(isAdmin ? {} : { filter: `user_id=eq.${userId}` }),
      },
      refresh,
    );
    channel = channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "submission_publication_previews",
        ...(isAdmin ? {} : { filter: `user_id=eq.${userId}` }),
      },
      refresh,
    );
    channel.subscribe((status, error) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error("Could not subscribe to dashboard updates.", error ?? status);
      }
    });

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      void supabase.removeChannel(channel);
    };
  }, [isAdmin, router, userId]);

  return null;
}
