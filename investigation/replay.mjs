import {session} from './protocol.mjs';
for(const [person,channel,actions] of [
  ['Bob','signals',['signal_gain','lab_guide']],
  ['Carol','noise',['shared_signal_totals','paired_false_alarms','followup_plan']],
  ['Bob','signals',['published_comparison','paired_false_alarms']],
  ['Alice','signals',['shared_signal_totals','signal_gain','paired_false_alarms']],
  ['Alice','noise',['shared_signal_totals','paired_false_alarms','followup_plan','submit']],
  ['Bob','noise',[]],['Carol','signals',[]]
]) {
  const agent=session({person,channel});
  console.log(person,'#'+channel,agent?'':'No session');
  for(const action of actions) console.log(action,agent.investigate({action}));
}
