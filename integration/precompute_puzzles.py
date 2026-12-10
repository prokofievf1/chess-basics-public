from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import threading
import sys

from build_puzzles import chess
import chess.engine

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine/stockfish/stockfish-windows-x86-64-sse41-popcnt.exe"
LIMIT = chess.engine.Limit(nodes=14000, depth=17)
MATES = {"mateOne", "mateTwo", "mateDeep", "endMateOne", "endMateTwo"}
CAPTURES = {"loose", "counting"}
local = threading.local()
engines = []


def load_bank(name):
    raw = (ROOT / "ui/vendor" / name).read_text(encoding="utf-8")
    return json.loads(raw.split("=", 1)[1].strip().rstrip(";"))


def player_positions(bank):
    for theme, entries in bank.items():
        for index, entry in enumerate(entries):
            if entry.get("drill") or not entry.get("line"):
                continue
            board = chess.Board(entry["fen"])
            line = entry["line"]
            for ply, uci in enumerate(line):
                if ply % 2 == 0:
                    yield theme, index, ply, board.copy(stack=False), line[ply:]
                board.push_uci(uci)


def search(task):
    theme, index, ply, board, authored = task
    legal = list(board.legal_moves)
    if len(legal) <= 1 or theme in MATES and len(authored) == 1:
        return None
    if not hasattr(local, "engine"):
        local.engine = chess.engine.SimpleEngine.popen_uci(str(ENGINE))
        local.engine.configure({"Hash": 16, "Threads": 1})
        engines.append(local.engine)
    variation = local.engine.analyse(board, LIMIT, multipv=min(5, len(legal)), game=object())
    best = variation[0]["score"].pov(board.turn)
    reference = next((v["score"].pov(board.turn) for v in variation if v["pv"][0].uci() == authored[0]), None)
    if reference is None and theme not in MATES:
        return None
    goal = board.copy(stack=False)
    for uci in authored:
        goal.push_uci(uci)
    branches = {}
    for info in variation:
        pv = info["pv"]
        first = pv[0]
        if first.uci() == authored[0] or theme in CAPTURES and not board.is_capture(first):
            continue
        score = info["score"].pov(board.turn)
        if goal.is_checkmate() or theme in MATES:
            mate = score.mate()
            if mate is None or not 0 < mate <= (len(authored)+1)//2:
                continue
            line = pv[:mate*2-1]
            result = board.copy(stack=False)
            for move in line:
                result.push(move)
            if not result.is_checkmate():
                continue
        else:
            if best.is_mate() or score.is_mate():
                # Leave forced wins to the book line unless we can show the full mate.
                mate = score.mate()
                if mate is None or not 0 < mate <= (len(authored)+1)//2 or len(pv) < mate*2-1:
                    continue
                line = pv[:mate*2-1]
                result = board.copy(stack=False)
                for move in line:
                    result.push(move)
                if not result.is_checkmate():
                    continue
            else:
                if (best.score() - score.score() > 40 or
                        reference.is_mate() or reference.score() - score.score() > 35 or
                        (reference.score() >= -35 and score.score() < -35)):
                    continue
                line = pv[:len(authored)]
                if len(line) != len(authored):
                    continue
        branches[first.uci()] = [move.uci() for move in line]
    return (theme, index, ply, branches) if branches else None


if __name__ == "__main__":
    expansion = "--expansion" in sys.argv
    bank = load_bank("expansion.js" if expansion else "puzzles.js")
    tasks = list(player_positions(bank))
    branches = {}
    try:
        with ThreadPoolExecutor(max_workers=6) as pool:
            for number, result in enumerate(pool.map(search, tasks), 1):
                if result:
                    theme, index, ply, alternatives = result
                    branches.setdefault(theme, {}).setdefault(index, {})[ply] = alternatives
                if number % 1000 == 0:
                    print(f"{number}/{len(tasks)}", flush=True)
    finally:
        for engine in engines:
            engine.quit()
    filename, variable = ("expansion-replies.js", "expansionReplies") if expansion else ("puzzle-replies.js", "puzzleReplies")
    path = ROOT / "ui/vendor" / filename
    path.write_text("const "+variable+"="+json.dumps(branches,separators=(",",":"))+";\n", encoding="utf-8")
    print("Verified player positions:", len(tasks), "alternate lines:",
          sum(len(alternatives) for theme in branches.values() for entry in theme.values()
              for alternatives in entry.values()), flush=True)
