// Slide order for the presentation page (/present): the title, one slide per
// quarter (then the song of the year), and a closing slide.
// Nothing is shuffled, so a rehearsal matches the show.

import { SLOTS, entriesForSlot, type Slot, type Song } from './data';

export interface Entry {
	song: Song;
	djs: string[];
}

export type Slide = { kind: 'title' } | { kind: 'quarter'; slot: Slot; entries: Entry[] } | { kind: 'end' };

export function buildSlides(): Slide[] {
	const quarters = SLOTS.flatMap((slot): Slide[] => {
		// Most-picked first: they take the big tiles and pack first.
		const entries = entriesForSlot(slot).sort((a, b) => b.djs.length - a.djs.length || a.song.id - b.song.id);
		return entries.length ? [{ kind: 'quarter', slot, entries }] : [];
	});
	return [{ kind: 'title' }, ...quarters, { kind: 'end' }];
}

/** Covers a slide shows (300px thumbs), for preloading the next ones. */
export function slideImages(slide: Slide): string[] {
	return slide.kind === 'quarter' ? slide.entries.flatMap((e) => (e.song.thumb ? [e.song.thumb] : [])) : [];
}
