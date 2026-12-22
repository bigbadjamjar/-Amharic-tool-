# Farsi App

A version of the Amharic App that teaches Persian (Farsi). It lives in this folder and is
published with the main site at **amharicapp.com/farsi/**.

It is the same app as the Amharic one (no build step, plain HTML and JavaScript, progress kept on the
device), with its own course:

- 20 units of standard written Persian, with notes on how people say things in everyday Tehran speech
- every practice sentence and dialogue line in both everyday spoken Persian and the written language: a
  Show switch (Spoken, Written or Both) picks which you see, and the tests follow it. The spoken forms are in
  `site/js/data/spoken.js`
- the alphabet: every letter with its four shapes, a sound guide and a Persian keyboard with a half-space key
- 99 verbs in 11 tenses, sentences, a dialogue for each unit, five reading stories and 20 culture notes
- everyday drills: telling the time, prices in tomans, and the Persian (solar) calendar with Nowruz and Yalda
- numbers in Persian words and Persian digits

Cloud sync (signing in) is switched off for now; backups by code or file still work.

## Folders

- `site/` the app itself. The deploy workflow copies it to `/farsi/` on the live site.
- `tools/` audio and checking tools (same as the Amharic ones, set up for Persian).
- `tests/run.mjs` checks the data and the verb engine: `node farsi/tests/run.mjs`
- `docs/native-check.md` every sentence, dialogue line, story line and phrase in one list, for a
  native speaker to check. Rebuild it with `node farsi/tools/native-check.mjs`.

## Audio

Clips are made with the free Microsoft voices **Dilara** (female) and **Farid** (male). On GitHub, open
Actions › **Make Farsi audio clips** › Run workflow. Start with "course words and sentences", then
"letters of the alphabet"; "everything" adds every verb-table form (about 7,000 clips in all).
To run it yourself: `pip install edge-tts`, then `python3 farsi/tools/make_audio.py --course-only`.

If you run the workflow on a pull request's branch instead of main, GitHub holds that pull request's tests for
approval, because the workflow made the last commit. Push any further change of your own to start them.

The 32 letter names (`ا.mp3` to `ی.mp3`; the letter و is `واو.mp3`, as `و.mp3` is the word "and") were made by hand on ttsfree.com and matched in volume to the other
clips. They are not in `generated.json`, so the workflow never replaces them.

None of the Persian has been checked by a native speaker yet.
