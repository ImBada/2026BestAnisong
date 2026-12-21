import { djs, songs, type Slot } from './data';
import { site } from './site';

function randomRanks(keys: (string | number)[]): Record<string, number> {
	return Object.fromEntries(keys.map((k) => [String(k), Math.random()]));
}

/**
 * Display order. Picks are not a ranking, so DJs and songs are shuffled once
 * per page load instead of being sorted.
 */
export const order = {
	dj: randomRanks(djs.map((d) => d.name)),
	song: randomRanks([...songs.keys()]),
	lineup: randomRanks(site.event.lineup)
};

export interface TipTarget {
	/** Unique per cover on the page, so a second tap on the same cover can be told apart. */
	key: string;
	songId: number;
	el: HTMLElement;
	dj?: string;
	slot: Slot;
}

/** The song under the pointer (or focused / tapped): drives the tooltip and highlights. */
class Tip {
	target = $state.raw<TipTarget | null>(null);
	/** Set by a touch tap: the card stays open and a second tap opens Spotify. */
	pinned = $state(false);

	get songId() {
		return this.target?.songId ?? null;
	}

	show(t: TipTarget) {
		if (this.pinned && this.target?.key !== t.key) this.pinned = false;
		this.target = t;
	}

	pin(t: TipTarget) {
		this.target = t;
		this.pinned = true;
	}

	hide(key?: string) {
		if (this.pinned) return;
		if (key && this.target?.key !== key) return;
		this.target = null;
	}

	clear() {
		this.target = null;
		this.pinned = false;
	}
}

export const tip = new Tip();
