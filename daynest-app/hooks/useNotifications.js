// hooks/useNotifications.js
import { useEffect, useCallback, useRef } from "react";

/**
 * useNotifications
 * Handles:
 *  - Permission request
 *  - Immediate browser notifications
 *  - Scheduled daily reminder (via setTimeout to next occurrence)
 *  - Reminder scheduling per task (with reminder time set)
 *  - Cat health alerts
 *  - End-of-day check (11 PM) for incomplete tasks
 */
export function useNotifications() {
  const scheduledRefs = useRef({}); // track timeouts so we can clear them

  // ── Request permission on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // ── Register service worker
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("🐾 Daynest SW registered:", reg.scope);
        })
        .catch((err) => {
          console.warn("SW registration failed:", err);
        });
    }
  }, []);

  // ── Core: send an immediate notification
  const notify = useCallback((title, body, options = {}) => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    new Notification(title, {
      body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-72.png",
      vibrate: [200, 100, 200],
      tag: options.tag || "daynest",
      renotify: options.renotify ?? true,
      ...options,
    });
  }, []);

  // ── Schedule a notification at a specific time today (or tomorrow if past)
  const scheduleAt = useCallback((id, hour, minute, title, body, options = {}) => {
    // Clear any existing timeout for this id
    if (scheduledRefs.current[id]) {
      clearTimeout(scheduledRefs.current[id]);
    }

    const now = new Date();
    const fire = new Date();
    fire.setHours(hour, minute, 0, 0);

    // If already passed today, schedule for tomorrow
    if (fire <= now) fire.setDate(fire.getDate() + 1);

    const ms = fire - now;
    scheduledRefs.current[id] = setTimeout(() => {
      notify(title, body, options);
      // Reschedule for next day (daily repeat)
      scheduleAt(id, hour, minute, title, body, options);
    }, ms);
  }, [notify]);

  // ── Cancel a scheduled notification
  const cancelScheduled = useCallback((id) => {
    if (scheduledRefs.current[id]) {
      clearTimeout(scheduledRefs.current[id]);
      delete scheduledRefs.current[id];
    }
  }, []);

  // ── Schedule task reminder (from task.reminder "HH:MM" string)
  const scheduleTaskReminder = useCallback((task) => {
    if (!task.reminder) return;
    const [h, m] = task.reminder.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return;

    scheduleAt(
      `task-${task.id}`,
      h, m,
      `${task.emoji} ${task.title}`,
      task.isHabit
        ? `🔥 Habit time! Keep your streak alive 🐾`
        : `Don't forget — ${task.title}`,
      { tag: `task-${task.id}`, renotify: true }
    );
  }, [scheduleAt]);

  // ── Cancel task reminder
  const cancelTaskReminder = useCallback((taskId) => {
    cancelScheduled(`task-${taskId}`);
  }, [cancelScheduled]);

  // ── Schedule end-of-day check at 11 PM
  const scheduleEndOfDayCheck = useCallback((catName, health) => {
    const id = "end-of-day";
    if (scheduledRefs.current[id]) clearTimeout(scheduledRefs.current[id]);

    const now = new Date();
    const fire = new Date();
    fire.setHours(23, 0, 0, 0);
    if (fire <= now) fire.setDate(fire.getDate() + 1);

    const ms = fire - now;
    scheduledRefs.current[id] = setTimeout(() => {
      if (health < 100) {
        notify(
          health === 0
            ? `💀 ${catName} has fainted!`
            : `😿 ${catName} needs you!`,
          health === 0
            ? "You didn't complete any tasks today. Complete some now!"
            : `Only ${health}% of tasks done. ${catName} is ${health < 40 ? "feeling sick" : "feeling tired"}!`,
          { tag: "end-of-day", renotify: true }
        );
      }
    }, ms);
  }, [notify]);

  // ── Schedule morning motivational reminder at 8 AM
  const scheduleMorningReminder = useCallback((catName) => {
    scheduleAt(
      "morning",
      8, 0,
      `Good morning! 🌤️`,
      `${catName} is excited for today! Complete your tasks to keep them happy 🐾`,
      { tag: "morning", renotify: false }
    );
  }, [scheduleAt]);

  // ── Cleanup all on unmount
  useEffect(() => {
    return () => {
      Object.values(scheduledRefs.current).forEach(clearTimeout);
    };
  }, []);

  return {
    notify,
    scheduleAt,
    cancelScheduled,
    scheduleTaskReminder,
    cancelTaskReminder,
    scheduleEndOfDayCheck,
    scheduleMorningReminder,
  };
}
