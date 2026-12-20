import asyncio
import re
from pathlib import Path
import edge_tts

APP = Path(__file__).resolve().parents[1]
HTML = (APP / "index.html").read_text(encoding="utf-8-sig")
AUDIO = APP / "audio"
VOICE_BY_SPEAKER = {"A": "fr-FR-HenriNeural", "B": "fr-FR-DeniseNeural"}

# Dialogue rows are kept in the self-contained page; extract their IDs and French lines.
pattern = re.compile(r"^\[(\d+),\s*\d+,\s*'([AB])',\s*'((?:[^'\\]|\\.)*)',\s*'.*?',\s*'.*?'\],?$", re.MULTILINE)
rows = [(int(match.group(1)), match.group(2), match.group(3)) for match in pattern.finditer(HTML)]
if not rows:
    raise SystemExit("No dialogue rows found in index.html")

async def main():
    AUDIO.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(4)
    async def generate(row):
        ident, speaker, text = row
        async with semaphore:
            target = AUDIO / f"{ident}.mp3"
            await edge_tts.Communicate(text, VOICE_BY_SPEAKER[speaker], rate="-5%").save(str(target))
            print(f"Generated {target.name}")
    await asyncio.gather(*(generate(row) for row in rows))
    print(f"Generated {len(rows)} French dialogue clips.")

asyncio.run(main())
