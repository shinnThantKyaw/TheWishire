/**
 * Built-in background-music catalog for the experience step.
 * To add a track: drop the mp3 into public/music/ and add one entry here.
 */
export interface MusicTrack {
  /** Stable identifier (unique within the catalog). */
  id: string;
  /** Display name shown in the picker. */
  title: string;
  /** Public path the recipient's player loads. */
  src: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  { id: "birthday-1", title: "Birthday Song 1", src: "/music/birthday-1.mp3" },
  { id: "birthday-2", title: "Birthday Song 2", src: "/music/birthday-2.mp3" },
  { id: "birthday-3", title: "Birthday Song 3", src: "/music/birthday-3.mp3" },
  { id: "birthday-4", title: "Birthday Song 4", src: "/music/birthday-4.mp3" },
  { id: "birthday-5", title: "Birthday Song 5", src: "/music/birthday-5.mp3" },
  { id: "birthday-6", title: "Birthday Song 6", src: "/music/birthday-6.mp3" },
  { id: "anniversary", title: "Anniversary", src: "/music/anniversary.mp3" },
  { id: "v-day", title: "Valentine's Day", src: "/music/v-day.mp3" },
];
