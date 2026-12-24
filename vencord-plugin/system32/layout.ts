export const widgets = [
    ["hero", "Character"], ["audio", "Audio"], ["activity", "Discord"],
    ["calendar", "Calendar"], ["eyes", "Eye feed"], ["log", "System log"],
    ["links", "Quick access"], ["world", "World clock"], ["enter", "Mainframe"],
    ["city", "City feed"], ["resources", "Resources"], ["notes", "Notes"],
    ["notifications", "Notifications"]
] as const;
export type WidgetId = typeof widgets[number][0];
export type LayoutItem = { id: WidgetId; width: number; visible: boolean };
export type SavedLayout = { name: string; items: LayoutItem[] };
const ids = widgets.map(([id]) => id);
export const presets = ["cinematic", "minimal", "productivity", "gaming", "focus", "custom"] as const;
export function presetItems(mode: string): LayoutItem[] {
    const visible: Record<string, string[]> = {
        minimal: ["hero", "audio", "calendar", "enter", "world"],
        productivity: ["calendar", "notes", "world", "links", "audio", "resources", "notifications"],
        gaming: ["hero", "audio", "activity", "enter", "resources", "city"],
        focus: ["hero", "audio", "calendar", "world", "notes"]
    };
    const order = mode === "productivity" ? ["calendar", "notes", "world", "links", "audio", "resources", "notifications", ...ids] :
        mode === "focus" ? ["hero", "audio", "calendar", "world", "notes", ...ids] : ids;
    return Array.from(new Set(order)).map(id => ({
        id: id as WidgetId,
        width: ["hero", "enter", "notes", "log"].includes(id) ? 6 : 3,
        visible: visible[mode] ? visible[mode].includes(id) : !["notes", "notifications"].includes(id)
    }));
}
export function validateItems(value: unknown): LayoutItem[] {
    const result: LayoutItem[] = [];
    if (Array.isArray(value)) for (const item of value) {
        if (!item || !ids.includes(item.id) || result.some(x => x.id === item.id)) continue;
        result.push({ id: item.id, width: [3, 4, 6, 8, 9, 12].includes(item.width) ? item.width : 3, visible: item.visible !== false });
    }
    for (const item of presetItems("cinematic")) if (!result.some(x => x.id === item.id)) result.push(item);
    return result;
}
export function applyLayout(root: HTMLElement, mode: string, custom: LayoutItem[]) {
    const standard = mode === "cinematic";
    root.classList.toggle("reze-custom-grid", !standard);
    const items = standard ? presetItems(mode) : mode === "custom" ? validateItems(custom) : presetItems(mode);
    items.forEach((item, index) => {
        const panel = root.querySelector<HTMLElement>(".reze-" + item.id);
        if (!panel) return;
        panel.hidden = !item.visible;
        panel.style.setProperty("--widget-width", String(item.width));
        panel.style.order = String(index);
    });
}
