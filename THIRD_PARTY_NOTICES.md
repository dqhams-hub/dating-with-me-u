# Third-party notices

The project-level MIT license applies to the project's own contributions. Third-party components and dependencies remain under their respective licenses. Keep upstream copyright notices when redistributing them.

- UI components in `components/ui/` are based on the shadcn/ui ecosystem and use Base UI primitives. See the accompanying shadcn/ui MIT license in `licenses/shadcn-ui-MIT.txt`.
- Icons are provided by `lucide-react`; see its ISC license in the installed package.
- React, React DOM, Vite, TypeScript, Tailwind CSS, and other packages are installed using `package-lock.json`. Their license information and notices are supplied with those packages; this repository does not vendor `node_modules`.
- Emoji are rendered using the user's operating system fonts. This repository does not bundle a commercial emoji font.
- The default project illustration is `public/seal-heart.png`; it can be replaced with an image you have permission to use. Brand and trademark rights are not granted by this project's license.

For the exact dependency versions, consult `package.json` and `package-lock.json`.
