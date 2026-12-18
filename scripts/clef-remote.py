# Runs on the GPU machine (see scripts/try-clef-ovh.sh). Scores Clef-flash on the exported pattern test and prints counts only, with the GPU's own power readings.
import json, subprocess, sys, threading, time

MODEL = "Cloudflare/clef-flash"
REVISION = "22b75507981345858dd152fbd9a6f8c0c4068b0a"  # pinned: this repository's code file is run here
CUTS = (0, 0.5, 0.7, 0.8, 0.9, 0.95)


def ranked(answers):
    """The patterns for one message, strongest first: each question's pick where it was not "none"."""
    picks = [(a["probabilities"][a["choice"]], a["choice"]) for a in answers.values() if a["choice"] != "none"]
    return sorted(picks, reverse=True)


def report(shown, everyday):
    """shown: (wanted id, ranked picks); everyday: ranked picks. Returns the lines to print."""
    pct = lambda a, b: f"{a}/{b} ({round(100 * a / b) if b else 0}%)"
    first = sum(1 for want, got in shown if got and got[0][1] == want)
    three = sum(1 for want, got in shown if any(i == want for _, i in got[:3]))
    lines = [f"Right pattern first: {pct(first, len(shown))}; in the top three: {pct(three, len(shown))}", "",
             "cut-off | showing a pattern: right, another, none | everyday given any"]
    for cut in CUTS:
        top = [(want, got[0][1] if got and got[0][0] >= cut else None) for want, got in shown]
        right = sum(1 for want, got in top if got == want)
        none = sum(1 for _, got in top if not got)
        given = sum(1 for got in everyday if got and got[0][0] >= cut)
        lines.append(f"{cut:.2f}    | {pct(right, len(shown))}, {pct(len(shown) - right - none, len(shown))}, {pct(none, len(shown))} | {pct(given, len(everyday))}")
    return lines


class Power(threading.Thread):
    """Samples the GPU's power draw while the messages run."""
    def __init__(self):
        super().__init__(daemon=True)
        self.watts, self.done = [], threading.Event()

    def run(self):
        while not self.done.is_set():
            out = subprocess.run(["nvidia-smi", "--query-gpu=power.draw", "--format=csv,noheader,nounits"], capture_output=True, text=True)
            try:
                self.watts.append(float(out.stdout.split()[0]))
            except (IndexError, ValueError):
                pass
            self.done.wait(0.5)


def main(path):
    import torch
    from huggingface_hub import snapshot_download

    where = snapshot_download(MODEL, revision=REVISION)
    sys.path.insert(0, where)
    from joint_schema_model import load_release_model, systemone

    test = json.load(open(path))
    model, processor = load_release_model(where, device="cuda")
    tokens = 0

    def ask(message):
        nonlocal tokens
        res = systemone(model, processor, {"model": "clef-flash", "state": message, "questions": test["questions"]})
        tokens += res["usage"]["input_tokens"]
        return ranked(res["answers"])

    power = Power()
    power.start()
    start = time.time()
    shown, everyday = [], []
    total = len(test["shown"]) + len(test["everyday"])
    for n, item in enumerate(test["shown"] + [{"want": None, "m": m} for m in test["everyday"]], 1):
        got = ask(item["m"])
        if item["want"]:
            shown.append((item["want"], got))
        else:
            everyday.append(got)
        if n % 25 == 0:
            print(f"  {n}/{total} done", flush=True)
    seconds = time.time() - start
    power.done.set()
    power.join()

    watts = sum(power.watts) / len(power.watts) if power.watts else 0
    print(f"\n{MODEL} at {REVISION[:8]}, {test['patterns']} patterns, on {torch.cuda.get_device_name(0)}\n")
    print("\n".join(report(shown, everyday)))
    print(f"\n{total} messages in {seconds:.0f} s ({seconds / total:.2f} s each), {tokens} tokens in. Peak GPU memory {torch.cuda.max_memory_allocated() / 1e9:.1f} GB.")
    print(f"GPU power, measured: {watts:.0f} W on average, {watts * seconds / 3600:.2f} Wh in all, {watts * seconds / 3600 / total:.4f} Wh a message.")
    print("That is the graphics card only, one message at a time, so it is not comparable with a shared service's per-reply estimate.")


if __name__ == "__main__":
    main(sys.argv[1])
