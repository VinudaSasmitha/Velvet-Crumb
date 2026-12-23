"""Turns our little tunes into real music files, played with recorded instruments.

pip install mido, and install fluidsynth, fluid-soundfont-gm (free, MIT licence) and ffmpeg. Then:
python music/make_tunes.py

Happy Birthday, Jingle Bells, Auld Lang Syne and Here Comes the Bride are old enough to be free for everyone.
Every other tune was written for this shop, so nobody can claim them.
"""
import subprocess
import tempfile
from pathlib import Path

import mido

OUT = Path(__file__).resolve().parent.parent / "src/assets/music"
FONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
TICKS = 480
MUSICBOX, PIANO, CELESTA, VIBES, MARIMBA, GUITAR, STRINGS, BELLS, BASS, FLUTE = 10, 0, 8, 11, 12, 24, 48, 14, 32, 73

# "note:beats", in half steps above C5; "-" is a rest. `low` is one chord root per equal part of the tune.
TUNES = {
    "velvet": (MUSICBOX, 0.47, "7 4 0 12:.5 16:.5 19 16:.5 14:.5 12 7 9:.5 12:.5 16 14:.5 12:.5 14 7 12:.5 16:.5 19 24 19:.5 16:.5 12:2", "-12 -5 -7 -3 -5 -12", GUITAR, ""),
    "birthday": (CELESTA, 0.36, "-5:.75 -5:.25 -3 -5 0 -1:2 -5:.75 -5:.25 -3 -5 2 0:2 -5:.75 -5:.25 7 4 0 -1 -3:2 5:.75 5:.25 4 0 2 0:3", "-12 -5 -5 -12 -12 -7 -12 -12", PIANO, "waltz"),
    "romance": (PIANO, 0.5, "4 7 12:2 11:.5 9:.5 7 4:2 5 9 14:1.5 12:.5 11 7 12:3", "-12 -5 -8 -3 -7 -10 -5 -12", STRINGS, ""),
    "wedding": (PIANO, 0.46, "-5 0:.75 0:.25 0:2 -5 2:.75 -1:.25 0:2 -5 0:.75 5:.25 5 4:.75 2:.25 0 -1:.75 0:.25 2:2 0:2", "-12 -12 -5 -12 -12 -7 -5 -12", STRINGS, ""),
    "party": (MARIMBA, 0.25, "0:.5 0:.5 7 5 4:.5 5:.5 7 12:2 9:.5 9:.5 12 11 9:.5 7:.5 9 7:2 0:.5 0:.5 7 5 4:.5 5:.5 7 12:2 14 12 11 14 12:3", "-12 -12 -7 -3 -5 -12 -12 -7 -5 -12", PIANO, "beat"),
    "lullaby": (MUSICBOX, 0.5, "7:1.5 4:.5 7 12 11:.5 9:.5 7:2 9:1.5 5:.5 9 7 4:.5 2:.5 0:3 7 12:2", "-12 -8 -7 -12 -7 -5 -12 -12", STRINGS, ""),
    "grand": (BELLS, 0.36, "0:.75 0:.25 4 7 12:2 9:.75 9:.25 12 11 7:2 5:.75 5:.25 9 7 4 5 7 11 12:2 16 19 24:2", "-12 -5 -7 -5 -12 -3 -5 -12", STRINGS, "march"),
    "avurudu": (FLUTE, 0.3, "7:.5 9:.5 12 9:.5 7:.5 4 7 9 7:2 4:.5 5:.5 7 5:.5 4:.5 2 4 0 2:2 7:.5 9:.5 12 14:.5 12:.5 9 12 7 9:2 12:3", "-12 -5 -12 -10 -5 -12 -7 -12", MARIMBA, "drums"),
    "calm": (VIBES, 0.62, "12 7 9 4:2 7 9 14 12:2 9 7 4 7:3", "-12 -8 -3 -5 -12", STRINGS, ""),
    "jingle": (CELESTA, 0.25, "4 4 4:2 4 4 4:2 4 7 0:1.5 2:.5 4:4 5 5 5:1.5 5:.5 5 4 4 4 7 7 5 2 0:4", "-12 -12 -12 -12 -7 -12 -5 -12", PIANO, "sleigh"),
    "auld": (PIANO, 0.47, "-5 0:1.5 0:.5 0 4 2:1.5 0:.5 2 4 0:1.5 0:.5 4 7 9:3 7 12:2", "-12 -5 -12 -7 -7 -12", STRINGS, ""),
}
# The third and fifth that belong to each root, so every chord stays in the key of C.
CHORDS = {0: (0, 4, 7), 2: (0, 3, 7), 4: (0, 3, 7), 5: (0, 4, 7), 7: (0, 4, 7), 9: (0, 3, 7)}


class Score:
    def __init__(self, seconds_per_beat):
        self.beat, self.events = seconds_per_beat, []

    def note(self, channel, pitch, at, length, loud):
        self.events += [(at, 1, channel, pitch, loud), (at + length, 0, channel, pitch, 0)]

    def save(self, path, programs):
        mid, track = mido.MidiFile(ticks_per_beat=TICKS), mido.MidiTrack()
        mid.tracks.append(track)
        track.append(mido.MetaMessage("set_tempo", tempo=round(self.beat * 1e6)))
        for channel, program in programs.items():
            track.append(mido.Message("program_change", channel=channel, program=program))
        now = 0
        for at, on, channel, pitch, loud in sorted(self.events):
            tick = round(at * TICKS)
            track.append(mido.Message("note_on" if on else "note_off", channel=channel, note=pitch, velocity=loud, time=tick - now))
            now = tick
        mid.save(path)


def sound(score, programs, name, start, length, rate, fade=0.0):
    with tempfile.TemporaryDirectory() as tmp:
        score.save(f"{tmp}/a.mid", programs)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.9", "-r", "44100", "-o", "synth.reverb.room-size=0.55", "-o", "synth.reverb.level=0.5", "-F", f"{tmp}/a.wav", FONT, f"{tmp}/a.mid"], check=True)
        trim = f"atrim={start}:{start + length},asetpts=PTS-STARTPTS,dynaudnorm=f=400:g=15:p=0.7:m=6" + (f",afade=t=out:st={length - fade}:d={fade}" if fade else "")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmp}/a.wav", "-af", trim, "-c:a", "libmp3lame", "-b:a", rate, "-ar", "32000", str(OUT / f"{name}.mp3")], check=True)


def card_tune(name):
    lead, beat, tune, low, under, rhythm = TUNES[name]
    s, at = Score(beat), 0.0
    for i, token in enumerate(tune.split()):
        step, _, beats = token.partition(":")
        beats = float(beats or 1)
        if step != "-":
            up = 0 if lead in (PIANO, FLUTE, MARIMBA) else 12
            s.note(0, 72 + int(step) + up - (0 if lead != PIANO else 0), at, beats * 0.98, 104 if i % 3 == 0 else 92)
        at += beats
    roots = [int(r) for r in low.split()]
    for i, root in enumerate(roots):
        begin, span = at * i / len(roots), at / len(roots)
        tones = [60 + (root % 12) - (12 if root % 12 > 6 else 0) + t for t in CHORDS[root % 12]]
        s.note(2, tones[0] - 24, begin, span * 0.95, 78)
        if under == STRINGS:
            for t in tones:
                s.note(1, t, begin, span * 1.02, 58)
        steps = max(2, round(span * (1 if rhythm in ("beat", "drums", "sleigh") else 2)))
        for k in range(steps):
            if under != STRINGS or lead == PIANO:
                pitch = tones[[0, 2, 1, 2][k % 4]]
                s.note(3 if under == STRINGS else 1, pitch, begin + span * k / steps, span / steps * 1.4, 56 if k % 2 else 66)
    for b in range(int(at)):
        if rhythm == "beat":
            s.note(9, 36 if b % 2 == 0 else 39, b, 0.2, 88)
            s.note(9, 70, b + 0.5, 0.2, 60)
        if rhythm == "drums":
            for off, pitch, loud in ((0, 64 if b % 4 else 63, 100), (0.5, 62, 70), (0.75, 63, 62)):
                s.note(9, pitch, b + off, 0.2, loud)
        if rhythm == "sleigh":
            s.note(9, 83, b, 0.2, 80)
        if rhythm == "march" and b % 2 == 0:
            s.note(9, 49 if b == 0 else 36, b, 0.2, 60)
        if rhythm == "waltz" and b % 3:
            s.note(9, 42, b, 0.1, 42)
    sound(s, {0: lead, 1: under, 2: BASS, 3: PIANO}, name, 0, min(9.6, at * beat + 1.6), "64k", 1.2)


def shop_loop():
    """A slow bossa for the shop: guitar, bass, brushes and a vibraphone. Played three times; we keep the middle."""
    beat = 60 / 108
    chords = ["C E G B", "A C E G", "D F A C", "G B D F", "E G B D", "A C# E G", "D F A C", "G B D F",
              "F A C E", "F G# C D", "E G B D", "A C# E G", "D F A C", "G B D F", "C E G A", "G B D F"]
    names = {"C": 0, "C#": 1, "D": 2, "E": 4, "F": 5, "G": 7, "G#": 8, "A": 9, "B": 11}
    tune = ("7:1.5 4:.5 11:2 9:1.5 7:.5 4:2 5:1.5 9:.5 12:1.5 11:.5 9:1 7:1 5:2 "
            "7:1.5 11:.5 14:2 13:1.5 9:.5 7:2 5:.5 9:.5 12:1 14:1 12:1 11:2 -:2 "
            "12:1.5 9:.5 16:2 14:1.5 12:.5 8:2 7:.5 11:.5 14:1 11:2 9:1 13:1 16:2 "
            "14:1.5 12:.5 9:1 5:1 7:1 9:1 11:1 14:1 12:3 7:1 4:2 -:2")
    s = Score(beat)
    for lap in range(3):
        zero = lap * 64
        at = 0.0
        for token in tune.split():
            step, _, beats = token.partition(":")
            if step != "-":
                s.note(0, 72 + int(step), zero + at, float(beats) * 0.95, 84)
            at += float(beats)
        assert at == 64, at
        for bar, chord in enumerate(chords):
            tones = [48 + names[n] for n in chord.split()]
            tones = [tones[0]] + [t + 12 if t < tones[0] else t for t in tones[1:]]
            b = zero + bar * 4
            fifth = tones[2] - 12
            for off, p in ((0, tones[0] - 12), (1.5, fifth), (2, fifth), (3.5, tones[0] - 12)):
                s.note(2, p, b + off, 0.9 if off in (0, 2) else 0.45, 84)
            for off in (0, 1, 1.5, 2.5, 3.5):
                for k, t in enumerate(tones[1:]):
                    s.note(1, t + 12 if t < 57 else t, b + off + k * 0.02, 0.45, 60 if off else 70)
            for k in range(8):
                s.note(9, 42, b + k / 2, 0.1, 36 if k % 2 else 48)
            for off in (0, 1.5, 3):
                s.note(9, 37, b + off, 0.1, 44)
    length = 64 * beat
    # A little longer than one round: the page loops exactly one round of it, so there is no gap.
    sound(s, {0: VIBES, 1: GUITAR, 2: BASS, 9: 40}, "shop", length, length + 0.4, "72k")
    print("one round:", length)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for tune_name in TUNES:
        card_tune(tune_name)
    shop_loop()
