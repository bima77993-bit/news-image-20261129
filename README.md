# Sunday 29 November 2026 — The World in One Day

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/bima77993-bit/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/bima77993-bit/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

Entry for the [make.fun bounty "Sum up 29 November 2026's world news in one image"](https://make.fun/bounty/news-image-20261129).
See the [leaderboard](https://make.fun/bounty/news-image-20261129/leaderboard).

## The image

One 1024×1024 front page, in the style of a printed broadsheet: Georgia
serif, ink `#16130f` with a single brick-red accent `#a81e26` on paper
`#f5f0e3`. The date — **Sunday 29 November 2026** — dominates the masthead.

This is the **Bold Editorial revision** of the first entry (v1 scored
96.1884%, rank 1954 — too dense at small size). It keeps only the 24 most
consequential stories and sets them far bigger and bolder, so the date, the
three lead headlines and the big red figures stay clearly readable even at
300 px.

- **24 stories, 10 regions** (World, Europe, Asia-Pacific, Middle East,
  Americas, Africa, Business, Sport, Science/Tech, Weather).
- **3 lead stories:** Spain votes today (38,616,949 voters; polls
  09:00–20:00 CET, results Monday); the Gulf on edge (Iran's unverified
  tanker-mine claim off Hormuz, 3 Houthi missiles downed over Riyadh and
  Abqaiq, Brent $95.44); Taiwan's final count (KMT 11, DPP 10, nuclear
  referendum YES 7,434,677 vs NO 4,557,768).
- **9 more big stories** in the mid grid, **12 in brief**, a **UTC
  timeline** (5 items), a **world dot map** marking where the news
  happened, and a **date-check box** stating plainly what was *not* yet
  decided at press time (Spain's result, the Davis Cup final, the Qatar
  GP, the Cygnus launch, the OPEC+ decision) plus two corrected figures.
- Every figure is taken from reporting published on 29 November 2026
  (Reuters, AP, BBC, RFE/RL, CEC Taiwan, USGS, NASA, NWS, Adobe
  Analytics, OPEC). Claims are labelled as claims.

## How it runs

`main.ts` (Node 22, standard library only) validates `entry.png` — PNG
magic, IHDR as first chunk, a CRC-32 walk over every chunk, no duplicate
IHDR, IEND present as the last chunk, exactly 1024×1024 and at most
1 MiB — then copies it to `$MAKEFUN_OUTPUT_DIR/entry.png`
(default `/output`).

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — entrypoint (written fresh for this revision)
- `entry.png` — the image (1024×1024, 360,840 bytes)
- `README.md` — this file
- `LICENSE` — MIT

## License

MIT — see `LICENSE`.
