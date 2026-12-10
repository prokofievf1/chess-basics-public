import { h } from 'snabbdom';
import { licon } from 'lib/licon';
import { icon } from 'lib/view';
import { firstLesson, lessonKeys, isSecondMap } from 'offline/curriculum';
import type { LearnCtrl } from './ctrl';
import { hashHref } from './hashRouting';
import { runView } from './run/runView';
import { getStageRank } from './score';
import { byKey } from './stage/list';

export const view = (ctrl: LearnCtrl) => ctrl.inStage() ? runView(ctrl) : mapView(ctrl);

function mapView(ctrl: LearnCtrl) {
  const count = (keys: string[]) => keys.filter(key => ctrl.isStageIdComplete(byKey[key].id)).length;
  const unlocked = count(firstLesson) === firstLesson.length;
  const second = isSecondMap() && unlocked;
  const keys = lessonKeys(second);
  const completed = count(keys);
  const percent = Math.floor(100 * completed / keys.length);
  const stage = (key: string, index: number) => {
    const current = byKey[key];
    const done = ctrl.isStageIdComplete(current.id);
    const previous = index > 0 && byKey[keys[index - 1]];
    const ongoing = !done && (!previous || ctrl.isStageIdComplete(previous.id) || ctrl.data.stages[key]);
    const status = done ? 'done' : ongoing ? 'ongoing' : 'future';
    const title = ({castling:'王车易位 O-O / O-O-O',stalemate:'逼和 Stalemate',checkmate1:'将死 Checkmate',pawn:'兵与升变',setup:'棋盘布置'} as Record<string,string>)[key] || current.title;
    const scores = ctrl.data.stages[key]?.scores ?? [];
    const marks = done ? Array.from({length: 4-getStageRank(current,scores)},()=>icon(licon.Star)()) : '开始';
    return h('a.stage.'+status, {attrs:{href:hashHref(current.id)}}, [
      status !== 'future' ? h('span.ribbon-wrapper',h('span.ribbon.'+status,marks)) : null,
      h('img',{attrs:{src:current.image,alt:''}}),
      h('div.text',[h('h3',title),h('p.subtitle',current.subtitle)]),
      ongoing ? h('div.attention-effect') : null,
    ]);
  };
  return h('div.learn.learn--map.lesson-map', [
    h('div.learn__main.learn-stages',[
      h('div.lesson-heading',[
        h('h1',second ? '第二课 · 进阶练习' : '第一课 · 理解规则'),
        h('div.lesson-page-nav',second
          ? [h('a.button',{attrs:{href:'#lesson1'}},'← 第一课')]
          : unlocked
            ? [h('a.button',{attrs:{href:'#lesson2'}},'第二课 →')]
            : [h('button.button',{props:{disabled:true},attrs:{title:'第一课达到 100% 后解锁'}},'第二课 →')]),
      ]),
      h('div.lesson-progress',[
        h('span',completed+' / '+keys.length+' 个阶段完成 · '+percent+'%'),
        h('progress',{attrs:{max:keys.length,value:completed,'aria-label':'课程进度'}}),
      ]),
      h('div.categ',[h('div.categ_stages',keys.map(stage))]),
    ]),
  ]);
}
