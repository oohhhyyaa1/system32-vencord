export function fuzzyScore(text: string, query: string): number {
    const haystack = text.toLowerCase();
    const needle = query.trim().toLowerCase();
    if (!needle) return 1;
    if (haystack.includes(needle)) return 100 + (haystack.startsWith(needle) ? 10 : 0);
    let index = 0;
    for (const character of haystack) if (character === needle[index]) index++;
    return index === needle.length ? 10 : 0;
}
