# Reforged AI

The website for [reforgedai.net](https://reforgedai.net): smarter, safer AI through a security lens.

## What's on the site

- Lessons on using, building and securing AI and AI agents
- Boss fights: quizzes on AI security risks
- Readable reference pages for selected NIST SP 800-53 controls and the OWASP top 10 for LLM applications
- Games, videos and services

## What's in this repo

| Path | Purpose |
| --- | --- |
| `site/` | The website: HTML, CSS, JavaScript, fonts and images |
| `stamp.py` | Adds a version tag to CSS and JS links so browsers load the latest files |

It is a static site. There is no framework, no outside libraries and nothing to install.

## Making changes

- Much of the page text lives in both the `.html` file and its matching script in `site/js/`. Change both, or the script will redraw the old text over your edit.
- After changing CSS or JavaScript, run:

```bash
python3 stamp.py
```

## Previewing locally

```bash
cd site
python3 -m http.server 8000
```

Then open http://localhost:8000. The live server uses links without `.html`, so in this local preview you may need to add `.html` to the address.

## Credits and licences

- Icons by Lorc and Delapouite from [game-icons.net](https://game-icons.net), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)
- Grenze and Alegreya Sans fonts: see the licence files in `site/fonts/`
- NIST SP 800-53 control text is a publication of the US government
- The OWASP reference page (`site/owasp.html`) is adapted from OWASP material and shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Game titles and logos belong to their owners

Everything else is © 2026 Reforged AI. All rights reserved.
