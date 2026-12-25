# Goofact

The website of [Goofact](https://www.youtube.com/@goofacthd), a YouTube channel about questions that sound silly and answers that are checked as if they were not.

**Live site:** https://avinashnegi.com/goofact/

![Goofact](img/share.jpg)

## What is here

- **Front page:** full-screen footage from the films, and a scroll that shows how one 3D shot is built: lines, grey model, finished picture.
- **Films:** 19 films, sorted into Christmas, Space and Earth, The body, Military and History.
- **Film pages:** the answer, the story, the running time, the sources, and picture credits where a licence asks for them.
- **Sources:** every link behind the factual films, in one place.

## How it is built

Plain HTML, CSS and JavaScript. No framework, no tracking and no cookies. The files are served as they are.

| Path | What it is |
| --- | --- |
| `index.html`, `films.html`, `studio.html`, `sources.html` | Main pages |
| `v/` | One page per film |
| `clips/`, `img/` | Short silent clips (encrypted, opened by `site.js`) and still pictures |
| `style.css`, `site.js` | All the styling and behaviour |
| `fonts/` | Inter, under the SIL Open Font License |

It works on phones, follows the "reduce motion" setting and can be used with a keyboard.

## Run it on your computer

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Rights

The films, the clips, the pictures and the Goofact name and logo are not free to reuse. Material from other people keeps its own licence. Where that licence asks for a credit, the film's page gives it.
