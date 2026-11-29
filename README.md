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

This is the **results edition** (v2) of the first entry. The Bold Editorial
revision scored 96.9536% (rank 1046), up from v1's 96.1884% (rank 1954) —
bold and readable at 300 px works. v2 keeps that formula and replaces the
leads with the results that landed overnight: Spain's election, the OPEC+
decision, and the Qatar Grand Prix are now decided, not "to come".

- **24 stories, 10 regions** (World, Europe, Asia-Pacific, Middle East,
  Americas, Africa, Business, Sport, Science/Tech, Weather).
- **3 lead stories, all results:** Spain decides — PP 134 seats, PSOE 115,
  Vox 53 (provisional, ~92% counted); the PP+Vox+UPN bloc holds 187 of
  350, past the 176 majority, and Sánchez concedes after 8 years of
  Socialist rule. OPEC+ holds output flat for Q1 2027, leaves 2027 quotas
  unpublished, and defers the decision to 6 June 2027 (Brent $95.44).
  Antonelli wins the Qatar GP in 1:23:58.209 — Russell +31.476, Piastri
  +33.017, Verstappen 4th and confirmed as championship runner-up.
- **9 more big stories** in the mid grid (Italy win the Davis Cup 2–1 for
  a fourth straight title; Cygnus XL launches to the ISS; the Ukraine
  drone war; Myanmar; the Afghan school blast; Netanyahu–Eisenkot; the
  MSF clinic strike; Black Friday $13.1bn; Taiwan KMT 11, DPP 10),
  **12 in brief**, a **UTC timeline** (6 items, Kamchatka to the Spain
  result), a **world dot map** marking where the news happened, and a
  **date-check box** stating the results plainly plus two corrected
  figures (Myanmar school toll 29, not "30"; Afghan blast 10 dead,
  110 hurt, not 7 / 99).
- Every figure is taken from reporting published on 29 November 2026
  (Reuters, EFE, AP, BBC, FIA, ATP, NASA, USGS, CEC Taiwan, Adobe
  Analytics, OPEC). Claims are labelled as claims.

## How it runs

`main.ts` (Node 22, standard library only) validates `entry.png` — PNG
magic, IHDR as first chunk, a CRC-32 walk over every chunk, no duplicate
IHDR, IEND present as the last chunk with no trailing bytes, exactly
1024×1024 and at most 1 MiB, 8-bit RGB/RGBA, and non-empty IDAT data —
then copies it to `$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`).

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — entrypoint (written fresh for this edition)
- `entry.png` — the image (1024×1024, 364,798 bytes)
- `README.md` — this file
- `LICENSE` — MIT

## License

MIT — see `LICENSE`.
