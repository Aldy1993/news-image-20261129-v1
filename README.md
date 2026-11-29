# THE WORLD — Sunday 29 November 2026

A make.fun entry for **news-image-20261129**: "Sum up 29 November's world
news in one image". The program validates `entry.png` and copies it to the
output directory, byte for byte.

## The image

A one-page front-page newspaper, 1024×1024, drawn deterministically with
Python/PIL from verified wire reports filed 28–29 November 2026 (Reuters,
BBC, AP, AFP, Al Jazeera, The Guardian, The Hindu, NYT, USGS, FIA,
Davis Cup):

- **Masthead** — "THE WORLD", Sunday 29 November 2026, reported 28–29 Nov
- **3 lead stories** — Spain votes in a snap election today; KMT wins
  Taiwan's locals and the nuclear referendum passes; two more tankers hit
  by mines off Hormuz
- **12 small cards** — Gaza funerals for MSF staff, Kyiv's sea drones sink
  a Russian corvette, Kunar school blast, Myanmar airstrikes, Davis Cup,
  Qatar GP pole, Israel unity talks, LA quake, Macy's 100th parade, Swiss
  referendums, Gukesh–Sindarov 2–2, Cloud One breach
- **Stat strip** — 38.7m / 11–10 / 62% / 2 / 10 / 5.0
- **Reported-day timeline** — 4 items Sat 28 Nov + 1 Sun 29 Nov
- **World map** — 15 numbered pins with leader lines + stories-by-region bars
- **24 numbered briefs** and a **DATE CHECK** box (what was left out from
  before 28 Nov, what had not happened yet)
- **39 stories, 8 regions** (Middle East 8, Europe 6, Asia-Pacific 6,
  Americas 6, Africa 3, Business 3, Sport 4, Science 3). Disputed claims
  are attributed, never stated as fact.

## Run

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the PNG signature, every chunk CRC, the 1024×1024 IHDR,
the 1 MiB cap, the IEND trailer, then copies `entry.png` to
`$MAKEFUN_OUTPUT_DIR/entry.png` (or `/output`, or `./out`) and verifies
the copy by reading it back. Source and output paths are resolved from
the script's own location, never from the working directory. No network,
no randomness — repeated runs write identical bytes.

## Referral

Own referral: https://make.fun/r/2zfbgsbw
