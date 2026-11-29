// Player photos live in src/assets/players/, named after the handle in lowercase (yueh.jpg).
// Matched here rather than in src/data/roster.ts, which the Node sync script also imports
// and which therefore can't use Vite's import.meta.glob.
const photoModules = import.meta.glob<string>('../assets/players/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

const photosByHandle = new Map(
  Object.entries(photoModules).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')).toLowerCase(),
    url,
  ]),
)

/** The player's photo: an explicit `photo` in the roster wins, else src/assets/players/<handle>.* */
export const photoFor = (player: { handle: string; photo?: string }): string | undefined =>
  player.photo ?? photosByHandle.get(player.handle.toLowerCase())
