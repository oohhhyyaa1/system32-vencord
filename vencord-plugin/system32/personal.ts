export type Note = { id: string; title: string; body: string; pinned: boolean; created: number; modified: number };
export type Notice = { id: string; text: string; time: number; read: boolean };
type Personal = { version: 1; notes: Note[]; notices: Notice[]; recent: string[]; reminders: string[] };
const key = "reze.personal.v1";
const empty = (): Personal => ({ version: 1, notes: [], notices: [], recent: [], reminders: [] });
function read(): Personal {
    try {
        const raw = JSON.parse(localStorage.getItem(key) || "null");
        if (!raw || raw.version !== 1) return empty();
        return {
            version: 1,
            notes: Array.isArray(raw.notes) ? raw.notes.filter((n: Note) => n && typeof n.id === "string" && typeof n.title === "string" && typeof n.body === "string" && Number.isFinite(n.created) && Number.isFinite(n.modified)) : [],
            notices: Array.isArray(raw.notices) ? raw.notices.filter((n: Notice) => n && typeof n.id === "string" && typeof n.text === "string" && Number.isFinite(n.time)) : [],
            recent: Array.isArray(raw.recent) ? raw.recent.filter((x: unknown) => typeof x === "string").slice(0, 12) : [],
            reminders: Array.isArray(raw.reminders) ? raw.reminders.filter((x: unknown) => typeof x === "string").slice(-200) : []
        };
    } catch { return empty(); }
}
export const personal = read();
export function savePersonal(): boolean {
    try { localStorage.setItem(key, JSON.stringify(personal)); return true; } catch { return false; }
}
export function addNotice(text: string) {
    personal.notices.unshift({ id: crypto.randomUUID(), text: text.slice(0, 300), time: Date.now(), read: false });
    personal.notices = personal.notices.slice(0, 100);
    savePersonal();
}
export function rememberCommand(id: string) {
    personal.recent = [id, ...personal.recent.filter(x => x !== id)].slice(0, 12);
    savePersonal();
}
export function checkReminders(events: { id: string; title: string; date: string; time: string }[], now: Date) {
    let changed = false;
    for (const event of events) {
        const at = new Date(event.date + "T" + event.time).getTime();
        const stamp = event.id + ":" + event.date + ":" + event.time;
        if (at > now.getTime() && at - now.getTime() <= 300000 && !personal.reminders.includes(stamp)) {
            addNotice("Upcoming event · " + event.title);
            personal.reminders.push(stamp);
            changed = true;
        }
    }
    if (changed) { personal.reminders = personal.reminders.slice(-200); savePersonal(); }
}
