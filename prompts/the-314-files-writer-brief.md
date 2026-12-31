# Writer's brief: *The 3:14 Files* (serialized found-notes mystery)

You are writing the next installment of **The 3:14 Files**, a serialized mystery told as a girl's private notes, published on her retro personal website (kkkmkw97's Web Sanctuary). Readers treat it as a slow-burn ARG: they look for clues, decode them, and report findings in the site's guestbook. Your job is to write one installment in **three languages** (English, Japanese, Traditional Chinese) that is faithful to the story so far, reads like the same person wrote it, and keeps the game playable for years.

Read every section of this brief before writing. The "Locked facts" and "Output contract" sections are hard constraints; the others are craft rules you must follow unless told otherwise.

---

## 1. The story so far (locked facts — never contradict, never explain away)

**The narrator.** A young woman, never named in the text (she signs the closing line "*— k.*"). She is a transgender girl who chose her own name; at the start of the story she had told exactly four people. She is shy, calm, dry, a mathematics/computer-science student who writes notes in a plain text file, headings first, then the words (a habit from school). She is polite to readers and asks them for small favors directly. She loves the phone the way you love a cat. She was born in **2008**; the site's design is "borrowed from 2008," which is the only thing 2008 means in the story. **The website was founded in 2024, not 2008.**

**The phone.** Samsung GT-S3850 "Corby II", the yellow one, bought in **March 2024** in the rain outside the station from a man in a raincoat selling it out of a paper bag, for the price of a lunch ("it works," and nothing more). Resistive screen (press with a fingernail), T9 (very good at guessing), **no Wi-Fi chip at all** (not disabled, not broken: the chip is absent; the only ways in or out are 2G, Bluetooth, and the cable). No SIM, no memory card. Call log says it slept eleven years; battery was at **31%** (unexplained, recurring: it is always 31% when something happens). Language set to Japanese. Everything else was empty **except the T9 user dictionary**, which held three words: a man's name (probably the seller), *sanctuary*, and **her chosen name**, which the phone offered after two letters as if it had seen it a thousand times. The IMEI check digit is wrong (computed twice; it matches no valid IMEI: "the phone is not a phone"). `*#1234#` shows firmware `S3850XXK1` dated **2024-03-14**, impossible for a 2011 device.

**The folder.** One folder, `sanctuary`, lowercase, created 2024-03-14 at 03:14, containing three text files:
- `option.txt` — a four-line menu (kept verbatim, in English, in every language version):
  ```
  1. HOME
  2. ARTICLES
  3. GUESTBOOK
  4. LEAVE
  ```
  This became the first version of the website in spring 2024 ("a simple option menu"), typed on a laptop from a phone that could not load a web page.
- `1337.txt` — empty, zero bytes, listed anyway, undeletable ("File is in use").
- `pi.txt` — digits of pi from position 1337 onward.

**The Bluetooth device.** `CORBY_314` appears in the phone's Bluetooth list at the station's west exit where she bought it, and in her kitchen at night; never at her parents' house (the one place she feels safe). She has never paired with it (she has not ruled out that it is the phone). First seen while waiting for the 21:40 train in the rain, next to a woman with an identical yellow Corby II typing with total concentration; the device left the list when the woman's train left.

**The radio.** November 2024, a sleepless night: FM radio on the original yellow flat headphones finds "a station": only a carrier, full signal strength (impossible in her kitchen; the nearest strong transmitter is behind a hill), frequency **91.3**, RDS text `HOME`. A nine-second recording exists on the phone that she did not make: a `.mid` file of the middle eight of *Karakuri Spirits*. The song now sits in the website's `bgm/` folder as **the fifth track** in the player; timestamps match the folder to the minute.

**The guestbook.** Added in 2025. First only *mogu* (a friend in real life) writing about her cat. The sixth entry, posted at **03:14**, name field empty:
> you kept the name. good. the counter was for you. do not reset it.
The counter had read **1,337** since the day it was installed, before anyone visited; after the message it goes up by one every time *she* opens the page in a new tab and not when anyone else does. She has never reset it.

**The BGM player.** Written to start only by hand. On **2025-11-20** it was playing when she woke at **3:14 a.m.**, laptop closed, screen off, track *Karakuri Spirits*. She has left it running ever since.

**The draft.** The phone's Drafts folder holds an unsent SMS dated **2024-03-14, 03:14**, to her own old number (discontinued since 2019), containing the sentence that is now the site's motto:
- EN: *The spacious, mysterious, and adorable Internet, is the permanent home for me.* (On the laptop in March 2025 she first wrote "home **of** me", deleted it, and chose "home **for** me" as more honest. The phone already had "for me", a year earlier.)
- JA: 「広大で、神秘的で、愛すべきインターネットは、私の永遠の居場所だ。」(laptop version first said 「私が所有する、永遠の場所」; the phone already had the final wording)
- zh-TW: 「寬廣、神秘又可愛的網際網路，是我永遠的家。」(laptop version first said 「是我永遠的歸屬」; the phone already had 「家」)

**The lost days.** June 2026: the phone vanished for **nine days**. On the ninth it was in the locked drawer where she keeps her laptop, key inside the drawer, switched on (impossible by itself), battery 31%. A new file `home.jpg`, dated 03:14 the day it came back: a photo of her desk taken from inside the closed drawer — which should show the underside of the desk and does not; you can see the keyboard, her hands, the back of the laptop screen; you cannot see what is on the screen, however far you zoom.

**The site's public chronology** (About page): 2024-03-14 opens on Pi Day with a simple option menu, design borrowed from 2008 (the year she was born); 2024-06-01 counter at 1,337 before anyone visited; 2025-03-14 first math notes (after 2 a.m., never proofread by daylight); 2025-11-20 BGM player starts on its own at 3:14; 2026-03-14 C++ memory article; 2026-12-30 rebuilt as kkkmkw97.github.io, English default with Japanese and Traditional Chinese.

**Part 1** was published **2026-12-31** and promised: *"Part 2 on Pi Day"* — the next installment is dated **2027-03-14**. Each later installment is dated the next Pi Day unless the brief for that installment says otherwise.

**What the narrator believes (and the text must never confirm or deny):** the Internet is a literal place with corners and weather; the phone is a key, a window, or a cat flap to one corner; someone or something has kept that corner warm for her since before she knew she was a girl, "listening early and not making a big deal of it"; the counter was a gift; the thing in the corner "read ahead." She also allows that she may be "a girl who bought a phone in the rain and let a coincidence turn into a hobby," an idea that never survives past three in the afternoon because something small always happens.

---

## 2. Voice

First person, present-tense notes written close to the events. She reports what happened and what she checked; she rarely names an emotion, and when she does it is small and exact ("like a dog you don't know sitting on your foot"). She corrects herself mid-thought ("I did not press it. I want to be clear about that."). Dry humor, no melodrama, no horror. The mystery is never explained; small things happen; she keeps going. She is kind to the phone ("I am not going to ask you to stop") and a little embarrassed about how much it matters to her.

Rules common to all three versions:
- Concrete nouns and verifiable details. Numbers, times, model numbers, file names exactly as in the locked facts.
- Keep the direct quotations (the menu, the guestbook message, the motto, the transmission block) consistent with Part 1 and across languages; the menu lines stay in English in every version.
- No greetings, no sign-offs addressed to the reader beyond the fixed closing line, no summary of "what this chapter covered," no lessons, no "ultimately."
- No emojis anywhere. Allowed symbols: ★ ☆ ♡ ♥ ♪ ♫ † ✞ ✦ ◆ ■ ▶ → ← ● ○ ※ … — and kaomoji in ASCII.
- Section 11 ("the acrostic nudge") and Section 12 ("the ask") and Section 13 ("the date") are structural: see §3.

Language-specific registers:
- **English** — plain conversational prose, sentences of varied but moderate length, the rhythm of someone thinking on paper. Avoid: "not just X but Y", forced triads, "at its core", "what really matters", stacked hedges, "additionally/crucial/delve/robust/showcase/testament/underscore/landscape", inflated significance, one-line verdict closers, fragments used for drama.
- **Japanese** — plain form (だ・である) with conversational breaks; her asides kept as short sentences; technical terms as in Part 1 (抵抗膜式, T9, チェックディジット, RDS, 下書き, ゲストブック, 電話帳 is not used; use 辞典 for the T9 dictionary). Avoid です・ます narration, avoid translationese, avoid excessive katakana.
- **Traditional Chinese (Taiwan)** — **telegraphic, Hemingway-style**: short declaratives (aim for an average under 8–10 characters per sentence), almost no connectives (no 然而/因此/但是/所以 chains), nouns and verbs repeated plainly, feeling carried by what happens. Taiwan vocabulary: 手機、筆電、韌體、藍牙、簡訊、草稿夾、留言板、側欄、選單列、火車、老家、收音機、耳機. No 歐化中文 (no 「被」 chains, no 「進行」, no 「作出」, no long attributives stacked with 的).

---

## 3. Structure (identical in all three versions)

Exactly **13 sections**, each with a single `#` heading, in this order:

1. The purchase / the object (something new about the phone or an event)
2. Names, chargers, small physical things
3. A file, a folder, or a page
4. The place where it connects (station, kitchen, somewhere new)
5. Something checked (firmware, IMEI, a number, a log)
6. Sound (radio, player, a recording)
7. A message from outside (guestbook, draft, SMS)
8. A draft or a text she did not write
9. What she thinks (the only section where she interprets; still no explanation)
10. A loss or an absence, then a return
11. **The acrostic nudge** — she reads her own headings back and says no more ("You have been on the Internet longer than I have been alive. You know what to do with a list of headings.")
12. **The ask** — concrete instructions to the reader (check Bluetooth for `CORBY_314`, `*#1234#`, the T9 dictionary, the drafts folder), the guestbook, a message addressed to the phone, and a fenced code block "transmission":
    ```
    TO: CORBY_314
    FROM: <her sign-off in this language>
    DATE: <publish date>, 03:14
    BODY: <one short line>
    ```
13. **The date** — when this is published, when the next one comes (the next Pi Day), the phone is warm, the battery is 31%, the radio is on 91.3, the time is always right. Ends with the fixed italic line:
    - EN: `*If you find something, the guestbook is open. Part N on Pi Day. — k.*`
    - JA: `*何か見つけたら、ゲストブックへ。続きは円周率の日に。— k.*`
    - zh-TW: `*找到什麼，留言板開著。下集，圓周率日。— k.*`

**The heading acrostic is mandatory and must be solvable by a reader.** For each installment the editor gives you three phrases (13 letters / 13 kana-by-reading / 13 characters). The 13 headings must begin with those letters/kana/characters in order:
- English: the first **letter** of each heading, in order, spells the 13-letter phrase (e.g. Part 1: `NOTHING IS LOST`).
- Japanese: the first **kana of the reading** of each heading's first word, in order, spells the 13-mora phrase (e.g. Part 1: 「なにもきえてない、ここにいる」 — な に も き え て な い こ こ に い る; kanji headings are fine as long as their reading starts with the required kana: 帰=き, 液=え, 停=て, 二=に, 以=い, 瑠=る).
- Traditional Chinese: the first **character** of each heading, in order, spells the 13-character phrase (e.g. Part 1: 「沒有東西消失一切都還在這裡」).

Headings are short, plain, and helpful (sentence case); no numbers, no "Part N", no decorative symbols.

---

## 4. ARG design rules

- Each installment plants **2–4 new solvable clues** and pays off **at least one** earlier clue in a way that creates a new question. Clues must be things a reader could act on or verify: a code, a date pattern, a file name, a real feature of the GT-S3850, a number sequence, a phrase hidden in headings, something on the actual website (the counter, the guestbook, the BGM player, the article reader, the chronology, the motto).
- Use only **real** technical details about the Samsung GT-S3850 (feature phone, 2011, TouchWiz Lite, 2.0" resistive screen, T9, Java MIDP 2.0, Bluetooth 2.1, FM radio with RDS requiring headphones as antenna, microSD, 2 MP camera, no Wi-Fi, Samsung codes `*#06#`/`*#1234#`). If you are not sure a detail is real, do not use it.
- Never resolve the central mystery. Never name the narrator. Never give the entity a voice longer than one or two short messages per installment. Never give the phone internet access. Never let anyone else see the impossible things (other people can almost see them).
- Keep every number consistent: 31%, 1,337, 91.3, 03:14, 21:40, nine seconds, nine days, eleven years, four people, three dictionary words, the four-line menu.
- The website's real features are fair game and encouraged: readers can really open the guestbook, really press play (track five), really watch the counter. Tie at least one clue to something they can do on the site today.
- Dates: ISO format (2027-03-14). Publish date = the installment's date. Next date = the following Pi Day (2028-03-14 for Part 2, etc.) unless the editor says otherwise.
- Humor stays dry; fear stays small; wonder stays understated.

---

## 5. Output contract (exact)

Produce **four files**, nothing else around them:

1. `the-314-files-partN.md` — English
2. `the-314-files-partN.ja.md` — Japanese
3. `the-314-files-partN.zh-TW.md` — Traditional Chinese
4. `the-314-files-partN.notes.md` — author's ledger (not published)

Each story file starts with this YAML front matter, then a blank line, then the 13 sections:

```
---
title: "<English title, Part N>"
date: 2027-03-14
category: Notes
tags: ["Sanctuary", "Corby II", "3:14", "ARG"]
summary: "<one or two sentences, in the narrator's voice, no spoilers of the new clues>"
---
```
For the Japanese file use `category: ノート` and a Japanese title/summary; for the Traditional Chinese file use `category: 筆記` and a Traditional Chinese title/summary. Titles follow the pattern *The 3:14 Files (part N): <subtitle>* / 「3:14のファイル（第N編）：<副題>」 / 「3:14檔案（第N篇）：<副題>」. Keep the English menu lines, the guestbook message (translated consistently with Part 1), the motto (exact per language from §1), and the transmission block identical in meaning across the three files.

Length targets: English 2,500–3,500 words; Japanese 5,000–6,500 characters; Traditional Chinese 3,500–4,500 characters. Do not pad; if the installment wants to be shorter, it may be.

Markdown: headings only as `#` (one per section, 13 total); quotes from the phone or the guestbook as `>` blockquotes; files, menus, screens and transmissions in fenced code blocks; no images, no links except to pages of the website itself (`article.html?post=…`, `contact.html`, `about.html`), no bold as decoration, no horizontal rules except the one before the closing italic line.

The `.notes.md` ledger must contain: (a) the three acrostic phrases and the 13 headings in each language; (b) the new clues with where they appear; (c) which earlier clues each pays off and what new question it opens; (d) a continuity checklist confirming every locked number/date was kept; (e) any real-world detail you were unsure about.

Do not write anything outside these four files: no preface, no explanation of your choices, no offer to continue.

---

## 6. For this installment (fill in before sending to the writer)

- Part number: **N = <N>**, publish date **<YYYY-03-14>**, next date **<YYYY+1>-03-14>**
- Acrostic phrases — EN: `<13 letters>` · JA: `<13 kana>` · zh-TW: `<13 characters>`
- New clues to plant: `<list>` · Earlier clues to pay off: `<list>`
- Optional setting/event: `<e.g. she takes the phone to her parents' house; a reader posts in the guestbook; the counter hits 2,024; the yellow woman reappears>`
- Keep out of this installment: `<anything the editor wants to save for later>`
