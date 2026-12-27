#!/usr/bin/env python3
"""Import the synthetic voice clips of TTS_IIREP into the website.

    python build/importa_veus.py --tts <path to TTS_IIREP>

Reads the pilot WAVs (never modifies them), encodes them as small MP3 files in
web/public/veus/audio/ and writes web/src/data/veus.json. Needs ffmpeg and
generated/corpus.sqlite (run build/build_db.py first).

Every clip is matched to its speech by session and order. The build stops if the
speaker does not match or if the text read is not in the corpus.
"""
import argparse
import difflib
import json
import re
import sqlite3
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BATCHES = [
    ("data/pilot_texts/selected_interventions.json", "outputs/pilot_audio"),
    ("data/diputats_1932/pilot_texts/selected_interventions.json", "outputs/diputats_1932_pilot_audio"),
]
# Shares of words that may differ from the corpus: TTS_IIREP fixes a few OCR slips before reading.
MAX_DIFFERENT_WORDS = 0.05


def words(text):
    return re.findall(r"[^\W_]+", text.lower())


def missing_share(spoken, source):
    """Share of the words read that are not found, in order, in the source speech."""
    a, b = words(spoken), words(source)
    blocks = difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks()
    return 1 - sum(m.size for m in blocks) / len(a)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tts", type=Path, required=True)
    ap.add_argument("--bitrate", default="64k")
    args = ap.parse_args()

    audio_dir = ROOT / "web" / "public" / "veus" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(f"{(ROOT / 'generated' / 'corpus.sqlite').as_uri()}?mode=ro", uri=True)

    people = {}
    for texts, wavs in BATCHES:
        durations = {m["sample_id"]: m["duration_s"]
                     for m in json.loads((args.tts / wavs / "manifest.json").read_text(encoding="utf-8"))}
        for item in json.loads((args.tts / texts).read_text(encoding="utf-8")):
            sample = item["sample_id"]
            row = db.execute(
                """SELECT i.id, i.text, i.data, i.party_data, p.id_persona, p.nom_sencer, p.circumscripcio
                   FROM intervencions i JOIN sessions s ON s.id = i.sessio_id
                   JOIN persones p ON p.id = i.persona_id
                   WHERE s.sessio = ? AND i.ordre = ?""", (item["sessio"], int(item["ordre"]))).fetchone()
            if row is None:
                raise SystemExit(f"{sample}: speech not found in the corpus")
            speech_id, source, date, party, person_id, name, district = row
            if not person_id.startswith(item["speaker_id"]):
                raise SystemExit(f"{sample}: the corpus says the speaker is {person_id}")
            share = missing_share(item["clean_spoken_text"], source)
            if share > MAX_DIFFERENT_WORDS:
                raise SystemExit(f"{sample}: {share:.1%} of the words read are not in the corpus")

            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(args.tts / wavs / f"{sample}.wav"),
                 "-ac", "1", "-c:a", "libmp3lame", "-b:a", args.bitrate, "-map_metadata", "-1",
                 "-metadata", f"title={name}, {date} (synthetic voice)",
                 "-metadata", "comment=AI-generated voice clone. Not a historical recording.",
                 str(audio_dir / f"{sample}.mp3")], check=True)

            person = people.setdefault(person_id, {
                "id": person_id, "nom": name, "circumscripcio": district, "clips": []})
            person["clips"].append({
                "id": sample, "intervencio": speech_id, "data": date, "partit": party,
                "durada": durations[sample], "text": item["clean_spoken_text"]})
            print(f"{sample}: ok ({share:.1%} of words differ)")

    for person in people.values():
        person["clips"].sort(key=lambda c: (c["data"], c["intervencio"]))
    out = ROOT / "web" / "src" / "data" / "veus.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(list(people.values()), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{sum(len(p['clips']) for p in people.values())} clips, {len(people)} people -> {out}")


if __name__ == "__main__":
    main()
