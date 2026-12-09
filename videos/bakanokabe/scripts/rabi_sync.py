"""Put Rabi (vector-avator's usagi) into this Remotion video, timed to its scenes.

  ../../.venv/bin/python scripts/rabi_sync.py [--audio-root var/explainer/audio] [--steps voice,capture]

The Remotion timeline is the master: scene i lasts max(motionEnd, VOICE_START + voice) + HOLD + FADE
(src/Root.tsx). This script
  1. builds Rabi's timeline once (vector-avator tools/explainer/build_timeline.py) to learn the length of
     every line after trimming,
  2. computes the Remotion scene starts from those lengths and the scenes' MOTION_END,
  3. builds the timeline again with each line starting at its scene start + VOICE_START (--lead,
     --extra-gaps), so the narration, the lip-sync and the gestures land on the scenes,
  4. writes public/voice/durations.json (the line lengths) and public/voice/narration.wav,
  5. captures Rabi from the chest up on the sticky-note colour (capture.sh, bust framing) for the whole
     video: public/rabi/presenter.mp4.
The narration WAVs come from tools/explainer/tts.py (var/explainer/audio/bakanokabe/usagi/L0N_t1.wav).
"""
import argparse, json, math, os, re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]          # the Remotion project
REPO = HERE.parents[1]                              # vector-avator
PY = str(REPO / ".venv/bin/python")
CONTENT, CHAR = "data/explainer/samples/bakanokabe", "usagi"
TAG = f"bakanokabe_{CHAR}"
ACTING = "point,beats,vary,pause,body,sway,weight,eyes,bust"


def config():
    src = (HERE / "src/config.ts").read_text(encoding="utf-8")
    num = lambda k: re.search(rf"export const {k} = ([^;]+);", src).group(1)
    fps = int(num("FPS"))
    val = lambda k: int(eval(num(k).split("//")[0], {"FPS": fps}))
    rabi = re.search(r"export const RABI = \{[^}]*w: (\d+), h: (\d+), bg: '#([0-9A-Fa-f]{6})'", src)
    return {"fps": fps, "hold": val("HOLD"), "fade": val("FADE"), "last_fade": val("LAST_FADE"),
            "voice_start": val("VOICE_START"), "rabi_w": int(rabi.group(1)), "rabi_h": int(rabi.group(2)), "bg": rabi.group(3)}


def motion_ends():
    idx = (HERE / "src/scenes/index.ts").read_text(encoding="utf-8")
    files = re.findall(r"import \{MOTION_END as M\d+, \w+\} from '\./(\w+)'", idx)
    return [int(re.search(r"export const MOTION_END = (\d+);", (HERE / f"src/scenes/{f}.tsx").read_text(encoding="utf-8")).group(1)) for f in files]


def build(audio_root, extra=()):
    cmd = [PY, "tools/explainer/build_timeline.py", "ja", "--content", CONTENT, "--avatar", CHAR,
           "--audio-root", audio_root, "--acting", ACTING, *extra]
    subprocess.run(cmd, cwd=REPO, check=True, stdout=subprocess.DEVNULL)
    return json.loads((REPO / f"var/explainer/public/{TAG}/ja/timeline.json").read_text(encoding="utf-8"))


def remotion_timeline(lengths, ends, c):
    fps = c["fps"]
    durs = [max(m, c["voice_start"] + math.ceil(L * fps)) + c["hold"] + c["fade"] for L, m in zip(lengths, ends)]
    starts = [0]
    for d in durs[:-1]:
        starts.append(starts[-1] + d - c["fade"])
    end = starts[-1] + durs[-1] - c["fade"] + c["last_fade"]
    return starts, end


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio-root", default="var/explainer/audio")
    ap.add_argument("--steps", default="voice,capture")
    a = ap.parse_args()
    c, ends = config(), motion_ends()
    steps = set(a.steps.split(","))
    tl = build(a.audio_root)
    lines = tl["lines"]
    if len(lines) != len(ends):
        raise SystemExit(f"{len(lines)} lines but {len(ends)} scenes")
    lengths = [round(l["end"] - l["start"], 3) for l in lines]
    starts, end = remotion_timeline(lengths, ends, c)
    vstart = [(s + c["voice_start"]) / c["fps"] for s in starts]
    gaps = [f"{l['id']}={vstart[i] - (vstart[i - 1] + lengths[i - 1]):.4f}" for i, l in enumerate(lines) if i > 0]
    tl = build(a.audio_root, ["--lead", f"{vstart[0]:.4f}", "--gap", "0", "--scene-gap", "0", "--extra-gaps", ",".join(gaps)])
    worst = max(abs(l["start"] - v) for l, v in zip(tl["lines"], vstart))
    total = end / c["fps"]
    print(f"scenes start (s): {[round(s / c['fps'], 2) for s in starts]}  video {total:.2f} s  voice offset error {worst * 1000:.1f} ms")
    if "voice" in steps:
        vdir = HERE / "public/voice"
        vdir.mkdir(parents=True, exist_ok=True)
        (vdir / "durations.json").write_text(json.dumps(lengths) + "\n")
        shutil.copy(REPO / f"var/explainer/public/{TAG}/ja/narration.wav", vdir / "narration.wav")
        print("wrote public/voice/durations.json, narration.wav")
    if "capture" in steps:
        out = HERE / "public/rabi/presenter.mp4"
        out.parent.mkdir(parents=True, exist_ok=True)
        env = dict(os.environ, BG=c["bg"].lower(), TURN="0", OUT_FPS=str(c["fps"]), FPS=str(c["fps"]),
                   EXTRA=f"&framing=bust&vBustW={c['rabi_w'] / c['rabi_h']:.4f}&vBustTop=1.0&vBustBot=0.75")
        subprocess.run(["bash", "tools/explainer/capture.sh", CHAR, f"{TAG}_ja", f"{total:.3f}", str(out)], cwd=REPO, env=env, check=True)


if __name__ == "__main__":
    main()
