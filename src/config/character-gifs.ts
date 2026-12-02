/**
 * Bundled character-GIF choices for the experience step.
 * To add a GIF: drop the file into public/gifs/ and add one entry here.
 */
export interface CharacterGifOption {
  /** Stable identifier (unique within the catalog). */
  id: string;
  /** Display name shown in the picker. */
  title: string;
  /** Public path the recipient's overlay loads. */
  src: string;
}

export const CHARACTER_GIFS: CharacterGifOption[] = [
  // Music characters (public/gifs)
  { id: "dudu-violin", title: "Dudu & Violin", src: "/gifs/dudu-playing-violin.gif" },
  { id: "monkey-guitar", title: "Monkey & Guitar", src: "/gifs/monkey-playing-guitar.gif" },
  { id: "musician-cat", title: "Musician Cat", src: "/gifs/musician-cat.gif" },
  { id: "boy-guitar", title: "Boy & Guitar", src: "/gifs/boy-playing-guitar.webp" },
  { id: "girl-guitar", title: "Girl & Guitar", src: "/gifs/girl-pinguin-playing-guitar.webp" },
  { id: "boy-pinguin-guitar", title: "Boy Penguin & Guitar", src: "/gifs/boy-pinguin-playing-guitar.webp" },
  { id: "cat-music", title: "Cat & Music", src: "/gifs/cat-playing-music.webp" },
  { id: "penguin-trumpet", title: "Penguin & Trumpet", src: "/gifs/pin-guin-playing-trumpad.webp" },
  { id: "penguin-piano", title: "Penguin & Piano", src: "/gifs/pinguin-playing-piano.webp" },
  // Romantic dudu & bubu set (public/GIFss)
  { id: "bubu-play", title: "Bubu Play", src: "/GIFss/bubu-play.gif" },
  { id: "cute-dudu", title: "Cute Dudu", src: "/GIFss/cute-dudu.gif" },
  { id: "dudu-carry-bubu", title: "Dudu Carries Bubu", src: "/GIFss/dudu-carry-bubu.gif" },
  { id: "dudu-dudu", title: "Dudu Dudu", src: "/GIFss/dudu-dudu.gif" },
  { id: "dudu-kiss-bubu", title: "Dudu Kisses Bubu", src: "/GIFss/dudu-kiss-bubu.gif" },
];
