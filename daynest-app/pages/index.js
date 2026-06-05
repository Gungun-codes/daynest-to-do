// pages/index.js
import { useState, useEffect, useRef } from "react";
import {
  COLORS, CAT_TYPES, ACCESSORIES, ACHIEVEMENTS, MOODS,
  RANGE_OPTIONS, TAGS, TAG_COLORS,
  today, getStreak, dateRange, getWeekDays,
} from "../lib/constants";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useNotifications } from "../hooks/useNotifications";
import CatSVG from "../components/CatSVG";
import HealthBar from "../components/HealthBar";
import Confetti from "../components/Confetti";
import LineGraph from "../components/LineGraph";
import MiniCalendar from "../components/MiniCalendar";
import WeekStrip from "../components/WeekStrip";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import FocusScreen from "../components/FocusScreen";

// ─── Hills BG decoration ──────────────────────────────────────────────────────
function HillsBg() {
  return (
    <svg viewBox="0 0 400 120" preserveAspectRatio="none"
      style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "100%", opacity: 0.18 }}>
      <ellipse cx="80"  cy="130" rx="120" ry="80" fill="#A0614A" />
      <ellipse cx="260" cy="140" rx="160" ry="90" fill="#C4704A" />
      <ellipse cx="370" cy="130" rx="100" ry="70" fill="#8A5A3A" />
    </svg>
  );
}

const EMPTY_FORM = {
  title: "", emoji: "📌", color: COLORS[0].value,
  isHabit: false, reminder: "", note: "", tag: "",
  subtasks: [], scheduledDay: today(),
};

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [tasks,        setTasks]        = useLocalStorage("daynest_tasks_v3",    []);
  const [catProfile,   setCatProfile]   = useLocalStorage("daynest_cat_v2",      { id: "orange", name: "Mochi" });
  const [catAccessory, setCatAccessory] = useLocalStorage("daynest_acc_v1",      null);
  const [coins,        setCoins]        = useLocalStorage("daynest_coins_v1",    0);
  const [ownedAcc,     setOwnedAcc]     = useLocalStorage("daynest_owned_v1",    []);
  const [moods,        setMoods]        = useLocalStorage("daynest_moods_v1",    {});
  const [focusSessions]                 = useLocalStorage("daynest_focus_v1",    0);
  const [showCatSetup, setShowCatSetup] = useLocalStorage("daynest_setup_v2",    true);

  const [screen,       setScreen]       = useState("home");
  const [selectedDay,  setSelectedDay]  = useState(today());
  const [weekOffset,   setWeekOffset]   = useState(0);
  const [showForm,     setShowForm]     = useState(false);
  const [editId,       setEditId]       = useState(null);
  const [form,         setForm]         = useState(EMPTY_FORM);
  const [statsRange,   setStatsRange]   = useState(7);
  const [showMood,     setShowMood]     = useState(false);
  const [showShop,     setShowShop]     = useState(false);
  const [showAchieve,  setShowAchieve]  = useState(false);
  const [confetti,     setConfetti]     = useState(false);

  // Cat setup inputs
  const [catName, setCatName] = useState(catProfile.name);
  const [selCat,  setSelCat]  = useState(catProfile.id);

  const prevProgress = useRef(0);
  const prevDone     = useRef(0);

  const {
    notify,
    scheduleTaskReminder,
    cancelTaskReminder,
    scheduleEndOfDayCheck,
    scheduleMorningReminder,
  } = useNotifications();

  useEffect(() => {
    // Schedule daily morning reminder
    scheduleMorningReminder(catProfile.name);
  }, [catProfile.name]);

  // ── Derived state
  const isToday = selectedDay === today();
  const todayTasks = tasks.filter((t) => {
    if (t.isHabit) return true;
    if (t.scheduledDay === selectedDay) return true;
    if (!t.scheduledDay && t.createdAt === selectedDay) return true;
    return false;
  });
  const completedToday = todayTasks.filter((t) => t.completions.includes(selectedDay)).length;
  const totalToday     = todayTasks.length;
  const progress       = totalToday ? Math.round((completedToday / totalToday) * 100) : 100;
  const health         = totalToday === 0 ? 100 : Math.round((completedToday / totalToday) * 100);
  const isDead         = health === 0 && totalToday > 0 && isToday;
  const totalDone      = tasks.reduce((s, t) => s + t.completions.length, 0);
  const longestStreak  = tasks.reduce((max, t) => Math.max(max, getStreak(t.completions)), 0);
  const todayMood      = moods[selectedDay];
  const selDateObj     = new Date(selectedDay + "T12:00:00");

  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    a.check(tasks, totalDone, focusSessions, progress)
  );

  // Confetti on 100%
  useEffect(() => {
    if (progress === 100 && prevProgress.current < 100) {
      setConfetti(true);
      setTimeout(() => setConfetti(false), 3000);
      notify("🎊 Purrfect Day!", `All tasks done! ${catProfile.name} is thriving! 😸`, { tag: "perfect-day" });
    }
    prevProgress.current = progress;
  }, [progress]);

  // Earn coins
  useEffect(() => {
    if (totalDone > prevDone.current) {
      setCoins((c) => c + (totalDone - prevDone.current) * 5);
    }
    prevDone.current = totalDone;
  }, [totalDone]);

  // Dead alert + end-of-day scheduling
  useEffect(() => {
    if (isDead) {
      notify(`💀 ${catProfile.name} has fainted!`, "Complete tasks to revive them! 😿", { tag: "cat-dead", renotify: true });
    }
    // Schedule end-of-day health check at 11 PM every time health changes
    scheduleEndOfDayCheck(catProfile.name, health);
  }, [isDead, health]);

  // ── Graph builder
  function buildGraph(rangeDays, type) {
    const dates   = dateRange(rangeDays);
    const filtered = tasks.filter((t) => type === "habit" ? t.isHabit : !t.isHabit);
    return dates.map((d) => {
      const total = filtered.filter((t) => t.isHabit ? true : (t.scheduledDay || t.createdAt) <= d).length;
      const done  = filtered.filter((t) => t.completions.includes(d)).length;
      const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
      const obj   = new Date(d + "T12:00:00");
      const label = rangeDays <= 7
        ? obj.toLocaleDateString("en-US", { weekday: "short" })
        : obj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return { value: pct, label };
    });
  }
  const habitGraph = buildGraph(statsRange, "habit");
  const taskGraph  = buildGraph(statsRange, "task");

  // ── Task actions
  const openAdd = () => {
    setForm({ ...EMPTY_FORM, scheduledDay: selectedDay });
    setEditId(null);
    setShowForm(true);
  };
  const openEdit = (task) => {
    setForm({
      title: task.title, emoji: task.emoji, color: task.color,
      isHabit: task.isHabit, reminder: task.reminder || "",
      note: task.note || "", tag: task.tag || "",
      subtasks: task.subtasks || [],
      scheduledDay: task.scheduledDay || task.createdAt,
    });
    setEditId(task.id);
    setShowForm(true);
  };
  const saveTask = () => {
    if (!form.title.trim()) return;
    if (editId) {
      setTasks((prev) => prev.map((t) => t.id === editId ? { ...t, ...form } : t));
      // Re-schedule reminder if changed
      cancelTaskReminder(editId);
      if (form.reminder) scheduleTaskReminder({ ...form, id: editId });
    } else {
      const newTask = { id: Date.now(), ...form, completions: [], createdAt: form.scheduledDay || today() };
      setTasks((prev) => [newTask, ...prev]);
      // Schedule reminder if set
      if (form.reminder) scheduleTaskReminder(newTask);
    }
    setShowForm(false);
  };
  const deleteTask = (id) => {
    cancelTaskReminder(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleComplete = (id) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const done = t.completions.includes(selectedDay);
      return { ...t, completions: done ? t.completions.filter((d) => d !== selectedDay) : [...t.completions, selectedDay] };
    }));
  };

  const toggleSubtask = (taskId, subIdx) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      const subs = [...(t.subtasks || [])];
      subs[subIdx] = { ...subs[subIdx], done: !subs[subIdx].done };
      return { ...t, subtasks: subs };
    }));
  };

  const saveCat = () => {
    const name = catName.trim() || CAT_TYPES.find((c) => c.id === selCat)?.label || "Mochi";
    setCatProfile({ id: selCat, name });
    setShowCatSetup(false);
    setScreen("tasks");
  };

  // ─── CAT SETUP ──────────────────────────────────────────────────────────────
  if (showCatSetup) return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg,#F0C98A,#F5E6C8)", display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 24px", maxWidth: 430, margin: "0 auto" }}>
      <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 36, color: "#7A4A1E", marginBottom: 4 }}>Choose Your Cat 🐾</div>
      <div style={{ color: "#B8966A", fontSize: 13, marginBottom: 24 }}>Your cat's health depends on your daily tasks!</div>
      <div className="bounce" style={{ marginBottom: 20 }}>
        <CatSVG size={110} catType={selCat} health={100} name={catName || CAT_TYPES.find((c) => c.id === selCat)?.label} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, width: "100%", marginBottom: 20 }}>
        {CAT_TYPES.map((ct) => (
          <button key={ct.id} onClick={() => setSelCat(ct.id)} style={{
            background: selCat === ct.id ? "#FFE4CC" : "#FDF6EC",
            border: selCat === ct.id ? "2px solid #C4704A" : "2px solid #E8D5B0",
            borderRadius: 16, padding: "10px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer",
          }}>
            <CatSVG size={55} catType={ct.id} health={100} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#7A4A1E" }}>{ct.label}</span>
          </button>
        ))}
      </div>
      <div style={{ width: "100%", marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "#B8966A", fontWeight: 700, marginBottom: 6 }}>NAME YOUR CAT</div>
        <input value={catName} onChange={(e) => setCatName(e.target.value)}
          placeholder={CAT_TYPES.find((c) => c.id === selCat)?.label || "Mochi"}
          style={{ width: "100%", background: "#FDF6EC", border: "1.5px solid #E8D5B0", borderRadius: 14, padding: "12px 16px", fontSize: 16, color: "#5C3D1E", outline: "none", fontFamily: "inherit" }} />
      </div>
      <button onClick={saveCat} style={{ width: "100%", background: "#C4704A", color: "#fff", padding: 16, borderRadius: 20, fontFamily: "'Fredoka One', cursive", fontSize: 20, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(196,112,74,.35)" }}>
        Let's Go! 🐾
      </button>
    </div>
  );

  // ─── HOME ───────────────────────────────────────────────────────────────────
  if (screen === "home") return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "40px 24px 30px", background: "linear-gradient(180deg,#F0C98A 0%,#F5E6C8 55%)", maxWidth: 430, margin: "0 auto" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 42, color: "#7A4A1E", letterSpacing: 1 }}>Daynest</div>
        <div style={{ fontSize: 13, color: "#B8966A", marginTop: 4 }}>your cozy daily companion</div>
      </div>

      <div style={{ position: "relative", width: "100%", display: "flex", justifyContent: "center", alignItems: "flex-end", minHeight: 220 }}>
        <svg viewBox="0 0 360 160" style={{ position: "absolute", bottom: 0, width: "100%", opacity: 0.45 }}>
          <ellipse cx="80"  cy="170" rx="130" ry="90" fill="#C4704A" />
          <ellipse cx="240" cy="175" rx="150" ry="95" fill="#D4933A" opacity="0.7" />
          <ellipse cx="340" cy="165" rx="110" ry="75" fill="#7A9E7E" opacity="0.6" />
        </svg>
        <div style={{ position: "relative", zIndex: 2, marginBottom: 20, display: "flex", alignItems: "flex-end", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            {[
              { label: "execution", color: "#C4704A", w: 160 },
              { label: "plan",      color: "#D4933A", w: 130 },
              { label: "ideas",     color: "#7A9E7E", w: 110 },
            ].map((s, i) => (
              <div key={i} style={{ background: s.color, borderRadius: "10px 10px 4px 4px", width: s.w, padding: "8px 16px", marginLeft: i * 16, boxShadow: "0 4px 12px rgba(0,0,0,.15)" }}>
                <span style={{ fontFamily: "'Fredoka One', cursive", color: "#fff", fontSize: 16 }}>{s.label}</span>
              </div>
            ))}
          </div>
          <div className="bounce">
            <CatSVG size={90} catType={catProfile.id} health={health} name={catProfile.name} accessory={catAccessory} />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
        <button onClick={() => setScreen("tasks")} style={{ background: "#FDF6EC", color: "#8A5A3A", padding: 16, borderRadius: 40, fontSize: 18, fontFamily: "'Fredoka One', cursive", boxShadow: "0 4px 20px rgba(196,112,74,.3)", border: "2px solid #E8D5B0", cursor: "pointer", width: "100%" }}>
          Start ✨
        </button>
        <button onClick={() => { setCatName(catProfile.name); setSelCat(catProfile.id); setShowCatSetup(true); }}
          style={{ background: "transparent", color: "#B8966A", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
          🐾 Change Cat
        </button>
      </div>
    </div>
  );

  // ─── MAIN APP ────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#F5E6C8", maxWidth: 430, margin: "0 auto", position: "relative" }}>
      <Confetti active={confetti} />

      {/* ── Header ── */}
      <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(160deg,#F0C98A,#E8A84A)", padding: "18px 20px 22px" }}>
        <HillsBg />
        <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: "#7A4A1E" }}>
              {screen === "tasks"    ? "My Tasks 📋"     :
               screen === "focus"   ? "Focus Mode 🎯"   :
               screen === "calendar"? "Calendar 📅"     : "Stats 📊"}
            </div>
            <div style={{ fontSize: 11, color: "#A0714A", marginTop: 1 }}>
              {isToday ? "Today · " : ""}{selDateObj.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" })}
            </div>
            {screen === "tasks" && (
              <div style={{ marginTop: 10, maxWidth: 180 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8A5A3A", marginBottom: 4 }}>
                  <span>{completedToday}/{totalToday} done</span>
                  <span style={{ fontWeight: 700 }}>{progress}%</span>
                </div>
                <div style={{ height: 7, background: "rgba(255,255,255,.4)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progress}%`, background: "#C4704A", borderRadius: 4, transition: "width .4s" }} />
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <span style={{ background: "#FFE4CC", color: "#C4704A", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>🪙 {coins}</span>
              {todayMood && (
                <span style={{ background: "#FDF6EC", color: "#8A5A3A", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
                  {MOODS.find((m) => m.val === todayMood)?.emoji} Today
                </span>
              )}
            </div>
          </div>
          {/* Live cat */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 105 }}>
            <div className={isDead ? "" : health < 40 ? "pulse" : "bounce"}>
              <CatSVG size={75} catType={catProfile.id} health={health} name={catProfile.name} accessory={catAccessory} />
            </div>
            <HealthBar health={health} />
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ flex: 1, padding: "14px 16px", overflowY: "auto", paddingBottom: 90 }}>

        {/* TASKS SCREEN */}
        {screen === "tasks" && (
          <div className="fade-in">
            {/* Week day strip */}
            <WeekStrip
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              weekOffset={weekOffset}
              onWeekChange={setWeekOffset}
              tasks={tasks}
            />

            {/* Title + actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: "#7A4A1E" }}>
                {isToday ? "Today's Tasks 📋" : selDateObj.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setShowMood(true)} style={{ background: "#F5E6C8", color: "#8A5A3A", padding: "7px 12px", borderRadius: 20, fontSize: 13, fontWeight: 700, border: "1px solid #E8D5B0", cursor: "pointer" }}>
                  {todayMood ? MOODS.find((m) => m.val === todayMood)?.emoji : "🌤️"}
                </button>
                <button onClick={openAdd} style={{ background: "#C4704A", color: "#fff", padding: "7px 16px", borderRadius: 20, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer" }}>+ Add</button>
              </div>
            </div>

            {/* Dead alert */}
            {isDead && (
              <div style={{ background: "#FFE4CC", border: "2px solid #C4704A", borderRadius: 16, padding: "12px 16px", marginBottom: 12, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 28 }}>💀</span>
                <div>
                  <div style={{ fontWeight: 800, color: "#C4704A", fontSize: 14 }}>{catProfile.name} has fainted!</div>
                  <div style={{ fontSize: 12, color: "#A0714A" }}>Complete tasks to revive them!</div>
                </div>
              </div>
            )}

            {/* All done */}
            {progress === 100 && totalToday > 0 && (
              <div style={{ background: "#E8F5EA", border: "1.5px solid #7A9E7E", borderRadius: 16, padding: "12px 16px", marginBottom: 12, textAlign: "center" }}>
                <div style={{ fontFamily: "'Fredoka One', cursive", color: "#5A8A5E", fontSize: 16 }}>🎊 Purrfect Day! All done!</div>
              </div>
            )}

            {/* Empty */}
            {todayTasks.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#B8966A" }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🐾</div>
                <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18 }}>{isToday ? "No tasks yet!" : "Nothing planned!"}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Tap + Add to {isToday ? "get started" : "plan this day"}</div>
              </div>
            )}

            {/* Task list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {todayTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  selectedDay={selectedDay}
                  onToggle={toggleComplete}
                  onEdit={openEdit}
                  onDelete={deleteTask}
                  onToggleSubtask={toggleSubtask}
                />
              ))}
            </div>
          </div>
        )}

        {/* FOCUS SCREEN */}
        {screen === "focus" && (
          <FocusScreen
            tasks={tasks}
            catProfile={catProfile}
            catAccessory={catAccessory}
            health={health}
            onComplete={toggleComplete}
          />
        )}

        {/* CALENDAR SCREEN */}
        {screen === "calendar" && (
          <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <MiniCalendar tasks={tasks} />

            {/* Reminders */}
            <Section title="📅 Reminders">
              {tasks.filter((t) => t.reminder).length === 0
                ? <Empty>🐾 No reminders set yet</Empty>
                : tasks.filter((t) => t.reminder).sort((a, b) => a.reminder.localeCompare(b.reminder)).map((t) => (
                  <Row key={t.id}>
                    <Dot color={t.color} />
                    <span style={{ fontSize: 14, color: "#5C3D1E", flex: 1 }}>{t.emoji} {t.title}</span>
                    <span style={{ fontFamily: "'Fredoka One', cursive", color: "#B8966A", fontSize: 13 }}>{t.reminder}</span>
                  </Row>
                ))
              }
            </Section>

            {/* Mood history */}
            <Section title="🌤️ Mood History">
              {Object.keys(moods).length === 0
                ? <Empty>No mood entries yet</Empty>
                : Object.entries(moods).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7).map(([d, v]) => {
                    const m = MOODS.find((x) => x.val === v);
                    return (
                      <Row key={d}>
                        <span style={{ fontSize: 12, color: "#8A5A3A" }}>{new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                        <span style={{ fontSize: 18, flex: 1, textAlign: "center" }}>{m?.emoji}</span>
                        <span style={{ fontSize: 12, color: "#B8966A" }}>{m?.label}</span>
                      </Row>
                    );
                  })
              }
            </Section>

            {/* Habit streaks */}
            <Section title="🔥 Habit Streaks">
              {tasks.filter((t) => t.isHabit).length === 0
                ? <Empty>No habits yet — add one!</Empty>
                : tasks.filter((t) => t.isHabit).map((t) => {
                    const s = getStreak(t.completions);
                    return (
                      <Row key={t.id}>
                        <span style={{ fontSize: 13, color: "#5C3D1E", flex: 1 }}>{t.emoji} {t.title}</span>
                        <span style={{ fontWeight: 800, color: s > 0 ? "#C4704A" : "#B8966A", fontSize: 14 }}>{s > 0 ? "🔥" : ""} {s}d</span>
                      </Row>
                    );
                  })
              }
            </Section>
          </div>
        )}

        {/* STATS SCREEN */}
        {screen === "stats" && (
          <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Range selector */}
            <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
              {RANGE_OPTIONS.map((r) => (
                <button key={r.label} className="range-btn" onClick={() => setStatsRange(r.days)}
                  style={{ background: statsRange === r.days ? "#C4704A" : "#FDF6EC", color: statsRange === r.days ? "#fff" : "#8A5A3A", border: statsRange === r.days ? "none" : "1.5px solid #E8D5B0" }}>
                  {r.label}
                </button>
              ))}
            </div>

            {/* Quick stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { icon: "🔥", label: "Best Streak", value: `${longestStreak}d`, bg: "#FFE4CC", ac: "#C4704A" },
                { icon: "✅", label: "Total Done",  value: totalDone,           bg: "#E8F5EA", ac: "#7A9E7E" },
                { icon: "📋", label: "Tasks",       value: tasks.filter((t) => !t.isHabit).length, bg: "#FFF3CD", ac: "#D4933A" },
                { icon: "🌿", label: "Habits",      value: tasks.filter((t) =>  t.isHabit).length, bg: "#F0F4FF", ac: "#6A8FAF" },
              ].map((s, i) => (
                <div key={i} style={{ background: s.bg, borderRadius: 16, padding: "14px 16px", border: `1px solid ${s.ac}33`, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{s.icon}</span>
                  <div>
                    <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: s.ac }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: "#8A5A3A", fontWeight: 700 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Habit Tracker Graph */}
            <Section title="🔥 Habit Tracker" subtitle={`Completion % · ${RANGE_OPTIONS.find((r) => r.days === statsRange)?.label}`}>
              <LineGraph data={habitGraph} color="#C4704A" label="habit" />
              {tasks.filter((t) => t.isHabit).map((t) => {
                const s = getStreak(t.completions);
                return (
                  <Row key={t.id}>
                    <span style={{ fontSize: 12, color: "#5C3D1E", flex: 1 }}>{t.emoji} {t.title}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: s > 0 ? "#C4704A" : "#B8966A" }}>{s > 0 ? "🔥" : ""} {s}d</span>
                  </Row>
                );
              })}
            </Section>

            {/* Task Tracker Graph */}
            <Section title="📋 Task Tracker" subtitle={`Completion % · ${RANGE_OPTIONS.find((r) => r.days === statsRange)?.label}`}>
              <LineGraph data={taskGraph} color="#7A9E7E" label="task" />
              <Row>
                <span style={{ fontSize: 12, color: "#8A5A3A", flex: 1 }}>Today's progress</span>
                <span style={{ fontWeight: 800, fontSize: 12, color: progress > 70 ? "#7A9E7E" : progress > 40 ? "#D4933A" : "#C4704A" }}>{progress}%</span>
              </Row>
            </Section>

            {/* Cat health card */}
            <Section title={`${catProfile.name}'s Health`}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div className={isDead ? "" : health < 40 ? "pulse" : "bounce"}>
                  <CatSVG size={80} catType={catProfile.id} health={health} name={catProfile.name} accessory={catAccessory} />
                </div>
                <div style={{ flex: 1 }}>
                  <HealthBar health={health} />
                  <div style={{ fontSize: 11, color: "#B8966A", marginTop: 6 }}>
                    {isDead ? "💀 Complete tasks to revive!" : health < 40 ? "😿 Needs more completions!" : health < 70 ? "😺 Getting better!" : "😸 Thriving!"}
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                    <button onClick={() => setShowShop(true)} style={{ background: "#FFE4CC", color: "#C4704A", fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 20, border: "1px solid #F5CECE", cursor: "pointer" }}>🛍️ Shop</button>
                    <button onClick={() => setShowAchieve(true)} style={{ background: "#E8F5EA", color: "#7A9E7E", fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 20, border: "1px solid #C0E0C4", cursor: "pointer" }}>🏆 Awards</button>
                    <button onClick={() => { setCatName(catProfile.name); setSelCat(catProfile.id); setShowCatSetup(true); }} style={{ background: "#F5E6C8", color: "#8A5A3A", fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 20, border: "1px solid #E8D5B0", cursor: "pointer" }}>🐾 Change</button>
                  </div>
                </div>
              </div>
            </Section>

            {/* Achievements */}
            <Section title={`🏆 Achievements (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {ACHIEVEMENTS.map((a) => {
                  const unlocked = unlockedAchievements.some((u) => u.id === a.id);
                  return (
                    <div key={a.id} style={{ background: unlocked ? "#FFE4CC" : "#F0EBE0", borderRadius: 12, padding: "8px 12px", display: "flex", alignItems: "center", gap: 6, border: `1px solid ${unlocked ? "#E8C090" : "#DDD0BC"}`, opacity: unlocked ? 1 : 0.5 }}>
                      <span style={{ fontSize: 18, filter: unlocked ? "none" : "grayscale(1)" }}>{a.icon}</span>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#7A4A1E" }}>{a.name}</div>
                        <div style={{ fontSize: 9, color: "#B8966A" }}>{a.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>
          </div>
        )}
      </div>

      {/* ── Bottom Nav ── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "#FDF6EC", borderTop: "1.5px solid #E8D5B0", padding: "8px 10px 20px", display: "flex", justifyContent: "space-around", zIndex: 50, boxShadow: "0 -4px 20px rgba(196,112,74,.12)" }}>
        {[
          { id: "tasks",    icon: "📋", label: "Tasks"    },
          { id: "focus",    icon: "🎯", label: "Focus"    },
          { id: "calendar", icon: "📅", label: "Calendar" },
          { id: "stats",    icon: "📊", label: "Stats"    },
          { id: "home",     icon: "🏠", label: "Home"     },
        ].map((n) => (
          <button key={n.id} className="nav-btn" onClick={() => setScreen(n.id)}>
            <div style={{ fontSize: 20, filter: screen === n.id ? "saturate(1)" : "saturate(0.4)", transition: "filter .2s" }}>{n.icon}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: screen === n.id ? "#C4704A" : "#B8966A" }}>{n.label}</div>
          </button>
        ))}
      </div>

      {/* ── Mood Modal ── */}
      {showMood && (
        <Modal onClose={() => setShowMood(false)}>
          <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: "#7A4A1E", marginBottom: 16 }}>How are you feeling? 🌤️</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
            {MOODS.map((m) => (
              <button key={m.val} onClick={() => { setMoods((prev) => ({ ...prev, [selectedDay]: m.val })); setShowMood(false); }}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "12px 6px", borderRadius: 16, cursor: "pointer", background: todayMood === m.val ? "#FFE4CC" : "#F5E6C8", border: todayMood === m.val ? "2px solid #C4704A" : "2px solid transparent" }}>
                <span style={{ fontSize: 28 }}>{m.emoji}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#8A5A3A" }}>{m.label}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {/* ── Shop Modal ── */}
      {showShop && (
        <Modal onClose={() => setShowShop(false)}>
          <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: "#7A4A1E", marginBottom: 4 }}>Cat Shop 🛍️</div>
          <div style={{ fontSize: 12, color: "#B8966A", marginBottom: 16 }}>🪙 {coins} coins · Earn 5 per completed task</div>
          {catAccessory && (
            <button onClick={() => setCatAccessory(null)} style={{ width: "100%", background: "#F5E6C8", color: "#8A5A3A", padding: 10, borderRadius: 14, fontWeight: 700, fontSize: 13, border: "1px solid #E8D5B0", cursor: "pointer", marginBottom: 10 }}>
              Remove current accessory
            </button>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ACCESSORIES.map((a) => {
              const owned    = ownedAcc.includes(a.id);
              const equipped = catAccessory === a.id;
              return (
                <div key={a.id} style={{ background: "#FDF6EC", borderRadius: 16, padding: "12px 14px", border: `1.5px solid ${equipped ? "#C4704A" : "#E8D5B0"}`, display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 28 }}>{a.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: "#5C3D1E", fontSize: 14 }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: "#B8966A" }}>🪙 {a.cost} coins</div>
                  </div>
                  {equipped
                    ? <span style={{ fontSize: 12, fontWeight: 700, color: "#C4704A" }}>Equipped</span>
                    : owned
                    ? <button onClick={() => setCatAccessory(a.id)} style={{ background: "#7A9E7E", color: "#fff", padding: "6px 14px", borderRadius: 12, fontWeight: 700, fontSize: 12, border: "none", cursor: "pointer" }}>Equip</button>
                    : <button onClick={() => { if (coins >= a.cost) { setCoins((c) => c - a.cost); setOwnedAcc((prev) => [...prev, a.id]); setCatAccessory(a.id); } }}
                        style={{ background: coins >= a.cost ? "#C4704A" : "#D0C0B0", color: "#fff", padding: "6px 14px", borderRadius: 12, fontWeight: 700, fontSize: 12, border: "none", cursor: "pointer", opacity: coins < a.cost ? 0.5 : 1 }}>
                        Buy
                      </button>
                  }
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {/* ── Achievements Modal ── */}
      {showAchieve && (
        <Modal onClose={() => setShowAchieve(false)}>
          <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: "#7A4A1E", marginBottom: 16 }}>Achievements 🏆</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ACHIEVEMENTS.map((a) => {
              const unlocked = unlockedAchievements.some((u) => u.id === a.id);
              return (
                <div key={a.id} style={{ background: unlocked ? "#FFE4CC" : "#F0EBE0", borderRadius: 16, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, border: `1.5px solid ${unlocked ? "#E8C090" : "#DDD0BC"}`, opacity: unlocked ? 1 : 0.65 }}>
                  <span style={{ fontSize: 32, filter: unlocked ? "none" : "grayscale(1)" }}>{a.icon}</span>
                  <div>
                    <div style={{ fontWeight: 800, color: "#7A4A1E", fontSize: 14 }}>{a.name}</div>
                    <div style={{ fontSize: 12, color: "#B8966A" }}>{a.desc}</div>
                    <div style={{ fontSize: 11, marginTop: 3, color: unlocked ? "#C4704A" : "#B8966A", fontWeight: 700 }}>{unlocked ? "✓ Unlocked" : "Locked"}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {/* ── Task Form ── */}
      {showForm && (
        <TaskForm
          form={form}
          setForm={setForm}
          onSave={saveTask}
          onClose={() => setShowForm(false)}
          editId={editId}
        />
      )}
    </div>
  );
}

// ─── Reusable small components ────────────────────────────────────────────────
function Modal({ children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(120,80,40,0.5)", backdropFilter: "blur(4px)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="fade-in"
        style={{ background: "#FDF6EC", borderRadius: "28px 28px 0 0", padding: "24px 20px 44px", width: "100%", maxHeight: "90vh", overflowY: "auto", border: "2px solid #E8D5B0" }}>
        {children}
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div style={{ background: "#FDF6EC", borderRadius: 20, padding: 16, border: "1px solid #E8D5B0" }}>
      <div style={{ fontFamily: "'Fredoka One', cursive", color: "#7A4A1E", fontSize: 16, marginBottom: subtitle ? 2 : 12 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 11, color: "#B8966A", marginBottom: 10 }}>{subtitle}</div>}
      {children}
    </div>
  );
}

function Row({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid #F0DFC0" }}>
      {children}
    </div>
  );
}

function Dot({ color }) {
  return <div style={{ width: 10, height: 10, borderRadius: "50%", background: color, flexShrink: 0 }} />;
}

function Empty({ children }) {
  return <div style={{ color: "#B8966A", fontSize: 13, textAlign: "center", padding: "16px 0" }}>{children}</div>;
}
