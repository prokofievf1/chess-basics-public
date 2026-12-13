"""Audit standard endgames and regenerate optional branches with local Syzygy WDL.

Run with python-chess installed. The first argument is the tablebase directory.
By default this only verifies data. Use --write to regenerate after editing lines.
"""
from functools import lru_cache
import argparse
import json
from pathlib import Path

import chess
import chess.syzygy

BANK = Path(__file__).resolve().parents[1] / 'ui/endgame-data.js'
PREFIX = 'const EndgameData='
RETIRED = {'Q', 'R', 'BB', 'RR'}


def generate(bank, table):
    @lru_cache(maxsize=40000)
    def lookup(fen):
        b = chess.Board(fen)
        result = table.probe_wdl(b)
        options = []
        for move in b.legal_moves:
            b.push(move)
            if -table.probe_wdl(b) == result:
                options.append(move.uci())
            b.pop()
        return result, options

    @lru_cache(maxsize=30000)
    def reply(fen):
        b = chess.Board(fen)
        result, options = lookup(fen)
        # Prefer forcing replies within the WDL class. No claim of shortest mate.
        def priority(move):
            return b.is_capture(move), b.gives_check(move), bool(move.promotion)

        candidates = []
        for uci in options:
            move = chess.Move.from_uci(uci)
            rank = priority(move)
            b.push(move)
            outcome, good = lookup(b.fen())
            assert outcome == -result
            candidates.append(((b.is_game_over(), rank, -len(good)), uci, good))
            b.pop()
        _, uci, good = max(candidates)
        return [uci, good]

    for q in bank:
        if q['group'] in RETIRED:
            continue
        board = chess.Board(q['fen'])
        assert board.is_valid() and not board.castling_rights, q['id']
        learner = q['side'] == 'w'
        target = 2 if q['win'] else 0
        alternatives = {}
        for i, step in enumerate(q['steps']):
            mine = board.turn == learner
            assert mine == (len(step) == 2), q['id']
            assert table.probe_wdl(board) == (target if mine else -target), q['id']
            if mine:
                _, options = lookup(board.fen())
                assert set(options) == set(step[1]) and step[0] in options, q['id']
                for uci in options:
                    if uci == step[0] or i == len(q['steps']) - 1:
                        continue
                    board.push_uci(uci)
                    promotes = uci.endswith('q') and q['win'] and q['group'] in {'one', 'pair'}
                    if not board.is_game_over() and not promotes:
                        alternatives.setdefault(str(i), {})[uci] = reply(board.fen())
                    board.pop()
            board.push_uci(step[0])
        assert table.probe_wdl(board) == -target, q['id']
        q.pop('finish', None)
        if board.is_checkmate():
            q['finish'] = 'mate'
        elif q['group'] == 'BN' and 'unit' in q:
            q['finish'] = 'technique'
        elif q['win'] and board.peek().promotion:
            q['finish'] = 'promote'
        # Explicit finish conditions take precedence over a positional checkpoint.
        q.pop('alternatives', None)
        if alternatives and 'finish' not in q:
            q['alternatives'] = alternatives


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tablebase')
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    raw = BANK.read_text(encoding='utf-8').strip()
    assert raw.startswith(PREFIX) and raw.endswith(';')
    bank = json.loads(raw[len(PREFIX):-1])
    with chess.syzygy.open_tablebase(args.tablebase) as table:
        generate(bank, table)
    if args.write:
        BANK.write_text(PREFIX + json.dumps(bank, separators=(',', ':')) + ';\n', encoding='utf-8')
    else:
        assert bank == json.loads(raw[len(PREFIX):-1]), 'Unexpected branch or goal'
    print('Verified', len(bank), 'bank entries')


if __name__ == '__main__':
    main()
