import { firstLesson, belongsToSecond, mapHash } from 'offline/curriculum';
import { byKey } from '../stage/list';
import { h } from 'snabbdom';

import { numberSpread } from 'lib/i18n';
import { licon } from 'lib/licon';
import { bind, icon, onInsert } from 'lib/view';

import { hashNavigate } from '../hashRouting';
import { getStageRank } from '../score';
import { withLinebreaks } from '../util';
import type { RunCtrl } from './runCtrl';

function makeStars(rank: number) {
  const stars = [];
  for (let i = 3; i > 0; i--) stars.push(h('div.star-wrap', rank <= i ? h('icon.star') : null));
  return stars;
}

export default function (ctrl: RunCtrl) {
  const stage = ctrl.stage;
  const next = ctrl.getNext();
  const score = ctrl.stageScore();
  const second = belongsToSecond(stage.key);
  const unlocksSecond = !second && firstLesson.every(key => {
    const scores = ctrl.data.stages[key]?.scores ?? [];
    return byKey[key].levels.every(level => scores[level.id - 1] > 0);
  });
  const toMenu = () => { location.hash = mapHash(second); };
  return h(
    'div.learn__screen-overlay',
    {
      hook: bind(
        'click',
        e => (e.target as HTMLElement).classList?.contains('learn__screen-overlay') && toMenu(),
      ),
    },
    h('div.learn__screen', [
      h('div.stars', makeStars(getStageRank(stage, score))),
      h('h1', i18n.learn.stageXComplete(stage.id)),
      h(
        'span.score',
        i18n.site.yourScore.asArray(
          h(
            'span',
            {
              hook: onInsert(el => {
                setTimeout(() => numberSpread(el, 50, 3000, 0)(score), 300);
              }),
            },
            '0',
          ),
        ),
      ),
      h('p', withLinebreaks(stage.complete)),
      h('div.buttons', [
        next
          ? h('button.button', { hook: bind('click', () => hashNavigate(next.id)) }, [
              i18n.learn.nextX(next.title),
              icon(licon.GreaterThan)(),
            ])
          : null,
        unlocksSecond ? h('a.button',{attrs:{href:'#lesson2'}},'第二课 →') : null,
        h(`button.button.button-empty`, { hook: bind('click', toMenu) }, [
          icon(licon.LessThan)(),
          i18n.learn.backToMenu,
        ]),
      ]),
    ]),
  );
}
