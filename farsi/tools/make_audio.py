#!/usr/bin/env python3
"""Make audio clips for the Persian in the app with a free Microsoft neural voice (edge-tts).

    pip install edge-tts
    python3 tools/make_audio.py                 # every word and sentence that has no clip yet
    python3 tools/make_audio.py --male-copies   # also a male-voice copy of everything, in clips/m/
    python3 tools/make_audio.py --list          # only show what would be made
    python3 tools/make_audio.py --course-only   # just the course words and sentences
    python3 tools/make_audio.py --letters       # just the letters of the alphabet and their example words
    python3 tools/make_audio.py --verbs         # just the verb tables (every tense, every person)
    python3 tools/make_audio.py --only "سلام" "چای"
    python3 tools/make_audio.py --from words.txt   # one phrase per line

Clips are saved to site/audio/clips/<the Persian>.mp3 and the manifest is rebuilt.
Both Persian voices are used in every run, so there is nothing to choose:
  - clips/      the female voice (Dilara): all words, sentences, letters, and the women's dialogue lines
  - clips/m/    the male voice (Farid): the men's dialogue lines (site/js/data/dialogues.js)
Every course sentence and dialogue line is made twice: as written, and in its everyday spoken form
(site/js/data/spoken.js), each in the speaker's voice.
With --male-copies, every phrase also gets a male-voice copy in clips/m/ (for a voice switch later).
Clips this script made are listed in site/audio/generated.json with the exact text spoken.
If that text changes in the app (say, a comma is added), the clip is remade. Clips you made
yourself (for example on ttsfree.com) are not in that list and are never replaced, unless you
pass --redo-all. Just name them the same way and drop them in.
Needs an internet connection. edge-tts uses Microsoft Edge's online read-aloud service,
which is free but unofficial and could change.
"""
import argparse
import asyncio
import json
import re
import subprocess
import sys
import time
from audio_common import AUDIO, CLIPS, PERSIAN, MALE_DIR, SITE, existing_clips, normalize
from audio_manifest import write_manifest

VOICES = {"female": "fa-IR-DilaraNeural", "male": "fa-IR-FaridNeural"}
STRING = re.compile(r'"((?:[^"\\]|\\.)*)"')


# Course words and sentences first, so a partial run still covers what matters most.
ORDER = ["course.js", "sentences.js", "stories.js", "culture.js", "everyday.js", "tables.js", "vocab.js", "verbs.js"]
# The "course words and sentences" run: the course itself, plus the reading stories, culture notes and everyday drills.
COURSE_FILES = ("course.js", "sentences.js", "stories.js", "culture.js", "everyday.js")   # everyday: the time, price and date drills
LATIN = re.compile(r"[A-Za-z]")
MARK = re.compile(r"[\u064B-\u0652\u0670\u200c]")   # a lone vowel mark or half-space


def phrases_from_data(course_only: bool = False) -> list:
    """Every quoted string in the data files that is Persian only (no Latin letters)."""
    files = sorted((SITE / "js" / "data").glob("*.js"), key=lambda f: (ORDER.index(f.name) if f.name in ORDER else 99, f.name))
    files = [f for f in files if f.name not in ("alphabet.js", "dialogues.js", "spoken.js")]  # letters, dialogues and spoken forms are read below
    if course_only:
        files = [f for f in files if f.name in COURSE_FILES]
    found = []
    for f in files:
        text = f.read_text(encoding="utf-8")
        for m in STRING.finditer(text):
            s = m.group(1)
            if s and PERSIAN.match(s) and not LATIN.search(s) and not MARK.match(s) and len(s) > 1:
                found.append(s)
        found += note_examples(text)
    # the everyday drill pages (site/js/drills.js) write their examples the same way
    found += note_examples((SITE / "js" / "drills.js").read_text(encoding="utf-8"))
    return [s for s in found if "✗" not in s]


def note_examples(text: str) -> list:
    """Notes write examples as {Persian|transcription}. The Persian part may not contain braces or quotes,
    so an opening { of a data object is never mistaken for the start of an example."""
    out = []
    for m in re.finditer(r'\{([^|{}"]+)\|', text):
        a = re.sub(r"[?؟،]", "", m.group(1)).strip()
        if re.search(r"[-…_.]", a):   # word parts (-ام, می-) and frames with a gap (اسم من … است) are not said on their own
            continue
        if a and PERSIAN.match(a) and not LATIN.search(a) and not MARK.match(a):
            out.append(a)
    return out


def code_phrases(course_only: bool = False, verbs_only: bool = False) -> list:
    """Persian the app builds in code (number words, each verb's past participle, every form
    in the verb tables), listed by tools/code_phrases.mjs. Numbers come with the course run;
    verb words and verb table forms with "everything" and "verb tables"."""
    try:
        out = subprocess.run(["node", str(SITE.parent / "tools" / "code_phrases.mjs")], capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError) as e:
        print(f"Could not list number words and verb words (needs Node.js): {e}", file=sys.stderr)
        return []
    d = json.loads(out)
    if verbs_only:
        return d["verbs"] + d["conj"]
    return d["numbers"] + ([] if course_only else d["verbs"] + d["conj"])


def dialogue_lines() -> list:
    """(Persian, "f" or "m") for every line in dialogues.js, by the speaker's gender."""
    text = (SITE / "js" / "data" / "dialogues.js").read_text(encoding="utf-8")
    data = json.loads(text[text.index("= [") + 2: text.rindex("]") + 1])
    return [(line[1], d["who"][line[0]]["g"]) for d in data for line in d["lines"]]


def spoken_lines() -> list:
    """(spoken Persian, "f" or "m") for the everyday spoken form of every sentence and dialogue line
    (spoken.js). A man's dialogue line gets the male voice; sentences and women's lines the female voice."""
    text = (SITE / "js" / "data" / "spoken.js").read_text(encoding="utf-8")
    data = json.loads(text[text.index("= {") + 2: text.rindex("}") + 1])
    gender = {}
    for t, g in dialogue_lines():
        gender.setdefault(t, set()).add(g)
    out = []
    for written, v in data.items():
        for g in sorted(gender.get(written, {"f"})):
            out.append((v[0], g))
    return out


PUNCT_COUNT = re.compile(r"[؟،؛?!.,;:]")
GENERATED = AUDIO / "generated.json"


# A letter said on its own is sent as its name, written so the voice reads it as a word
# (به is read "be", the name of ب). The clip is still filed under the letter itself.
# و is the exception: on its own it is the word "and", so it is sent with its vowel, وَ (va). The letter's
# name is the clip واو (say: in alphabet.js).
LETTER_NAME = {
    "و": "وَ",
    "ا": "الف", "ب": "به", "پ": "په", "ت": "ته", "ث": "ثه", "ج": "جیم", "چ": "چه", "ح": "حه",
    "خ": "خه", "د": "دال", "ذ": "ذال", "ر": "ره", "ز": "زه", "ژ": "ژه", "س": "سین", "ش": "شین",
    "ص": "صاد", "ض": "ضاد", "ط": "طا", "ظ": "ظا", "ع": "عین", "غ": "غین", "ف": "فه", "ق": "قاف",
    "ک": "کاف", "گ": "گاف", "ل": "لام", "م": "میم", "ن": "نون", "ه": "هه", "ی": "یه",
}


def to_tts(text: str) -> str:
    """The exact text sent to the voice."""
    if len(text) == 1:
        return LETTER_NAME.get(text, text) + "."
    t = re.sub(r"\s*([.,;:?!؟،؛])\s*", r"\1 ", text)   # no space before a mark, one after
    return re.sub(r"\s+", " ", t).strip()


def load_generated() -> dict:
    try:
        return json.loads(GENERATED.read_text(encoding="utf-8")).get("clips", {})
    except FileNotFoundError:
        return {}


def save_generated(clips: dict) -> None:
    GENERATED.write_text(json.dumps({
        "_about": "Clips made automatically by tools/make_audio.py: file key -> the exact text sent to the voice. "
                  "When the text in the app changes, these are remade. Clips not listed here (e.g. ones you add "
                  "yourself) are never replaced.",
        "clips": dict(sorted(clips.items())),
    }, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def alphabet_items() -> list:
    """Every letter of the alphabet (said by its name), any name filed separately (say:) and each letter's example word, from alphabet.js."""
    text = (SITE / "js" / "data" / "alphabet.js").read_text(encoding="utf-8")
    return re.findall(r'\{ch:"(.)"', text) + re.findall(r'\bsay:"([^"]+)"', text) + re.findall(r'ex:\["([^"]+)"', text)


async def make(text: str, voice: str, rate: str, male: bool = False) -> None:
    import edge_tts  # imported here so --list works without it

    out = (CLIPS / MALE_DIR if male else CLIPS) / f"{normalize(text)}.mp3"
    tmp = out.with_suffix(".part")
    try:
        await edge_tts.Communicate(to_tts(text), voice, rate=rate).save(str(tmp))
        if tmp.stat().st_size == 0:
            raise RuntimeError("empty clip")
        tmp.replace(out)
    finally:
        tmp.unlink(missing_ok=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--male-copies", action="store_true", help="also make a male-voice copy of every phrase in clips/m/")
    ap.add_argument("--rate", default="-10%", help="speaking speed, e.g. -20%% for slower (default -10%%)")
    ap.add_argument("--only", nargs="+", help="make just these phrases")
    ap.add_argument("--from", dest="src", help="text file with one phrase per line")
    ap.add_argument("--list", action="store_true", help="show what would be made, make nothing")
    ap.add_argument("--redo", action="store_true", help="remake every automatically made clip, even if its text is unchanged")
    ap.add_argument("--redo-all", action="store_true", help="remake every clip, INCLUDING ones you added yourself")
    ap.add_argument("--limit", type=int, default=0, help="stop after this many clips")
    ap.add_argument("--course-only", action="store_true", help="only the course words, notes and sentences, the reading stories and the culture notes")
    ap.add_argument("--letters", action="store_true", help="only the letters of the alphabet and their example words")
    ap.add_argument("--verbs", action="store_true", help="only the verb tables: every tense and person of each verb")
    ap.add_argument("--workers", type=int, default=4, help="clips made at the same time (default 4)")
    a = ap.parse_args()

    male = []   # dialogue lines spoken by a man: always the male voice, saved in clips/m/
    if a.only:
        wanted = a.only
    elif a.src:
        wanted = [l.strip() for l in open(a.src, encoding="utf-8") if l.strip()]
    elif a.letters:
        wanted = alphabet_items()
    elif a.verbs:
        wanted = code_phrases(verbs_only=True)
    else:
        dl = dialogue_lines() + spoken_lines()
        wanted = phrases_from_data(a.course_only) + [t for t, g in dl if g == "f"] + code_phrases(a.course_only) + ([] if a.course_only else alphabet_items())
        male = [t for t, g in dl if g == "m"]
    if a.male_copies:
        male = male + list(wanted)

    # Male clips are tracked under "m/<key>" in generated.json.
    have = existing_clips()
    have.update({MALE_DIR + "/" + k: v for k, v in existing_clips(male=True).items()})
    made = load_generated()

    # One clip per key. Where the same words appear more than once (a word list and a sentence, say),
    # use the most fully punctuated version, since that is what tells the voice where to pause.
    best, order = {}, []
    for text, pre in [(t, "") for t in wanted] + [(t, MALE_DIR + "/") for t in male]:
        key = normalize(text)
        if not key:
            continue
        key = pre + key
        if key not in best:
            order.append(key)
            best[key] = text
        elif len(PUNCT_COUNT.findall(text)) > len(PUNCT_COUNT.findall(best[key])):
            best[key] = text

    todo, remake = [], 0
    for key in order:
        text, m = best[key], key.startswith(MALE_DIR + "/")
        if key not in have:
            todo.append((text, m))
        elif a.redo_all or (key in made and (a.redo or (made[key] != to_tts(text) and not a.verbs))):
            # (a verb-tables run only adds missing clips: a word that is also in a sentence elsewhere
            #  may be said there with punctuation, and that version should stay)
            todo.append((text, m))
            remake += 1
    if a.limit:
        todo = todo[: a.limit]

    print(f"{len(todo)} clips to make, {remake} of them remakes ({len(have)} exist, {len(made)} made automatically)")
    if a.list:
        print("\n".join(f"{t}   ->   {to_tts(t)}" + ("   (male voice)" if m else "") for t, m in todo))
        return

    (CLIPS / MALE_DIR).mkdir(parents=True, exist_ok=True)
    stats = {"done": 0, "failed": 0}

    async def one(i: int, text: str, m: bool, gate: asyncio.Semaphore) -> None:
        async with gate:
            for attempt in (1, 2, 3):
                try:
                    await make(text, VOICES["male" if m else "female"], a.rate, m)
                    made[(MALE_DIR + "/" if m else "") + normalize(text)] = to_tts(text)
                    print(f"[{i}/{len(todo)}] {to_tts(text)}", flush=True)
                    break
                except Exception as e:  # keep going; network hiccups are common
                    if attempt == 3:
                        stats["failed"] += 1
                        print(f"[{i}/{len(todo)}] FAILED {text}: {e}", file=sys.stderr, flush=True)
                    else:
                        await asyncio.sleep(2 * attempt)
            stats["done"] += 1
            if stats["done"] % 25 == 0:
                save_generated(made)

    async def run_all() -> None:
        # a few at a time: much faster than one by one, and gentle enough on the voice service
        gate = asyncio.Semaphore(max(1, a.workers))
        await asyncio.gather(*(one(i, t, m, gate) for i, (t, m) in enumerate(todo, 1)))

    asyncio.run(run_all())
    failed = stats["failed"]
    save_generated(made)
    print(f"done, {failed} failed; manifest lists {write_manifest()} clips")


if __name__ == "__main__":
    main()
