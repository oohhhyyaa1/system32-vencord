export type GalleryItem = { id: string; name: string; title: string; uploaded?: boolean };
export type GalleryView = {
    query: string; filter: string; sort: string;
    favorites: string[]; recent: string[]; daily: string;
};

export function galleryItems<T extends GalleryItem>(art: T[], view: GalleryView): T[] {
    const query = view.query.trim().toLocaleLowerCase();
    const items = art.filter(a => (a.name + " " + a.title).toLocaleLowerCase().includes(query))
        .filter(a => view.filter === "favorites" ? view.favorites.includes(a.id) :
            view.filter === "uploaded" ? a.uploaded :
            view.filter === "recent" ? view.recent.includes(a.id) :
            view.filter === "daily" ? a.id === view.daily : true);
    if (view.sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    else if (view.filter === "recent") items.sort((a, b) => view.recent.indexOf(a.id) - view.recent.indexOf(b.id));
    return items;
}
