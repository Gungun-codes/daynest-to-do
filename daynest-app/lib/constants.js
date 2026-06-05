// lib/constants.js

export const COLORS = [
  { name: "Terracotta", value: "#C4704A" },
  { name: "Amber",      value: "#D4933A" },
  { name: "Sage",       value: "#7A9E7E" },
  { name: "Dusty Rose", value: "#C47A85" },
  { name: "Warm Blue",  value: "#6A8FAF" },
  { name: "Olive",      value: "#8A8A3A" },
  { name: "Sand",       value: "#B8966A" },
  { name: "Clay",       value: "#A0614A" },
];

export const EMOJIS = ["📌","🔥","⭐","💪","🧠","📚","🏃","🍎","💧","🎯","🎨","💼","🧘","🎵","🌿","💊","✍️","🛒","📞","🏠"];

export const TAGS = ["Work","Study","Health","Personal","Home","Finance","Social","Creative"];
export const TAG_COLORS = {
  Work:"#6A8FAF", Study:"#D4933A", Health:"#7A9E7E", Personal:"#C47A85",
  Home:"#C4704A", Finance:"#8A8A3A", Social:"#B8966A", Creative:"#A0614A",
};

export const RANGE_OPTIONS = [
  { label:"1W", days:7 },
  { label:"1M", days:30 },
  { label:"3M", days:90 },
  { label:"1Y", days:365 },
];

export const FOCUS_PRESETS = [
  { label:"5 min",  secs:300,  icon:"🔥" },
  { label:"10 min", secs:600,  icon:"🌿" },
  { label:"15 min", secs:900,  icon:"⚡" },
  { label:"25 min", secs:1500, icon:"🍅" },
];

export const MOODS = [
  { emoji:"😄", label:"Amazing", val:5 },
  { emoji:"😊", label:"Good",    val:4 },
  { emoji:"😐", label:"Okay",    val:3 },
  { emoji:"😔", label:"Meh",     val:2 },
  { emoji:"😢", label:"Rough",   val:1 },
];

export const CAT_TYPES = [
  { id:"orange",  label:"Mochi",    body:"#D4933A", stripe:"#C4704A", belly:"#F5C87A", ear:"#C47A85" },
  { id:"grey",    label:"Ash",      body:"#9E9E9E", stripe:"#707070", belly:"#D0D0D0", ear:"#C47A85" },
  { id:"black",   label:"Shadow",   body:"#3A3A3A", stripe:"#1A1A1A", belly:"#666666", ear:"#C47A85" },
  { id:"white",   label:"Cloud",    body:"#F0EDE8", stripe:"#D0CCC8", belly:"#FFFFFF", ear:"#F4B8C0" },
  { id:"calico",  label:"Patches",  body:"#D4933A", stripe:"#3A3A3A", belly:"#F5F5F0", ear:"#F4B8C0" },
  { id:"blue",    label:"Bluebell", body:"#7AB0D4", stripe:"#4A80A4", belly:"#B0D4EA", ear:"#C47A85" },
];

export const ACCESSORIES = [
  { id:"bow",     name:"Red Bow",      cost:30, icon:"🎀" },
  { id:"crown",   name:"Gold Crown",   cost:80, icon:"👑" },
  { id:"glasses", name:"Cool Glasses", cost:50, icon:"🕶️" },
  { id:"hat",     name:"Party Hat",    cost:40, icon:"🎉" },
  { id:"scarf",   name:"Cozy Scarf",   cost:60, icon:"🧣" },
  { id:"flower",  name:"Flower",       cost:25, icon:"🌸" },
];

export const ACHIEVEMENTS = [
  { id:"first",   icon:"🌱", name:"First Step",    desc:"Complete your first task",         check:(t,s)=>s>=1 },
  { id:"streak3", icon:"🔥", name:"On Fire",       desc:"3 day streak on any habit",        check:(t)=>t.some(x=>x.isHabit&&getStreak(x.completions)>=3) },
  { id:"streak7", icon:"🌟", name:"Week Warrior",  desc:"7 day streak on any habit",        check:(t)=>t.some(x=>x.isHabit&&getStreak(x.completions)>=7) },
  { id:"tasks10", icon:"💪", name:"Task Master",   desc:"Complete 10 tasks total",          check:(t,s)=>s>=10 },
  { id:"tasks50", icon:"🏆", name:"Legend",        desc:"Complete 50 tasks total",          check:(t,s)=>s>=50 },
  { id:"focus5",  icon:"🍅", name:"Pomodoro Pro",  desc:"Complete 5 focus sessions",        check:(t,s,f)=>f>=5 },
  { id:"perfect", icon:"🎊", name:"Purrfect Day",  desc:"100% tasks in a day",              check:(t,s,f,prog)=>prog===100 },
  { id:"night",   icon:"🌙", name:"Night Owl",     desc:"Add a task after 10pm",            check:(t)=>t.some(x=>{const h=new Date().getHours();return h>=22;}) },
];

// ── helpers (re-exported from here so imports are clean)
export const today = () => new Date().toISOString().slice(0, 10);

export function prevDay(d) {
  const x = new Date(d); x.setDate(x.getDate() - 1); return x.toISOString().slice(0, 10);
}

export function dateRange(days) {
  const a = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    a.push(d.toISOString().slice(0, 10));
  }
  return a;
}

export function getStreak(completions = []) {
  if (!completions.length) return 0;
  const sorted = [...new Set(completions)].sort().reverse();
  let n = 0, check = today();
  for (const d of sorted) {
    if (d === check) { n++; check = prevDay(check); }
    else if (d < check) break;
  }
  return n;
}

export function sendAlert(title, body) {
  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

export function requestNotif() {
  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}

export function getWeekDays(offset = 0) {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7) + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}
