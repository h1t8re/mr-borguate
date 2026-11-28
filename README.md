# Mr. Borguate — Pharaoh of this Century

A single-page web app for **Chems Eddine**, called **Mr. Borguate** — born 06·02·1996 A.D. —
Pharaoh of this Century, Creator of the Big Bang.

It features an animated cosmic starfield, a golden sun-disc hero, his royal decrees,
a dynasty timeline, and **"The Incarnation of My Work"**: a live panel that summons his
public repositories in real time from:

- GitHub — <https://www.github.com/h1t8re>
- Codeberg — <https://www.codeberg.org/h1t8re>

## Files

| File         | Purpose                                        |
| ------------ | ---------------------------------------------- |
| `index.html` | Page structure and content                     |
| `styles.css` | Gold-on-obsidian pharaoh/cosmos theme          |
| `app.js`     | Starfield canvas + live repo loading (no deps) |

## Run

No build step, no dependencies. Open `index.html` in a browser, or serve it:

```sh
npx serve .        # or: python3 -m http.server 8080
```

## Deploy (GitHub Pages)

1. Push this folder to a GitHub repository.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / root.
3. The app appears at `https://<username>.github.io/<repo>/`.
