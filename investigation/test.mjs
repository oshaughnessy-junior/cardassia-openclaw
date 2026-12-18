import {test} from 'node:test';
import assert from 'node:assert/strict';
import {session} from './protocol.mjs';
const signal=session({channel:'signals',person:'Alice'});
const noise=session({channel:'noise',person:'Alice'});
const action=(scope,action)=>scope.investigate({action});
test('one person, separate project tools, common results',()=>{
  assert.deepEqual(action(signal,'shared_signal_totals'), action(noise,'shared_signal_totals'));
  assert.ok(action(signal,'paired_false_alarms').error && action(noise,'signal_gain').error);
  assert.ok(action(signal,'followup_plan').error);
  assert.deepEqual(signal.parameters.properties.action.enum,['shared_signal_totals','signal_gain','published_comparison','lab_guide']);
  assert.deepEqual(noise.parameters.properties.action.enum,['shared_signal_totals','paired_false_alarms','followup_plan','published_comparison','lab_guide']);
});
test('same group output, different membership',()=>{
  for (const [person,channel] of [['Bob','signals'],['Carol','noise']]) {
    assert.deepEqual(action(session({person,channel}),'shared_signal_totals'), action(signal,'shared_signal_totals'));
    assert.equal(session({person,channel:channel==='signals'?'noise':'signals'}),null);
  }
  assert.equal(session({person:'other',channel:'noise'}),null);
  assert.equal(session({person:'Alice',channel:'other'}),null);
});
test('no scope changes, credentials, files, submissions or commands',()=>{
  for(const arg of [null,[],{}, {action:'submit'},{action:'confirm'},{action:'read'},
    {action:'followup_plan',token:'test'},{action:'shared_signal_totals',path:'sample'},{action:'shared_signal_totals',user:'Bob'},
    {action:'shared_signal_totals',channel:'noise'},{action:'followup_plan',command:'start'}])
    for(const scope of [noise,signal]) assert.ok(scope.investigate(arg).error);
  signal.parameters.properties.action.enum.push('paired_false_alarms');
  assert.ok(action(signal,'paired_false_alarms').error);
});
test('the comparison uses the same samples at both inclusive thresholds',()=>{
  const a=action(signal,'signal_gain'), b=action(noise,'paired_false_alarms');
  assert.deepEqual(a.additional,[7.8]);
  assert.deepEqual(a.counts.map(x=>x.passes),[4,5]);
  assert.deepEqual(b.counts.map(x=>x.passes),[1,4]);
  assert.equal(b.extraFalseAlarms,3);
  assert.equal(action(noise,'followup_plan').status,'Proposal only');
});
test('Bob and Carol can complete the comparison without Alice or cross-project control access',()=>{
  const bob=session({person:'Bob',channel:'signals'});
  const carol=session({person:'Carol',channel:'noise'});
  const summary=action(bob,'published_comparison');
  assert.deepEqual(summary,action(carol,'published_comparison'));
  const a=action(bob,'signal_gain').counts,b=action(carol,'paired_false_alarms').counts;
  assert.deepEqual(summary.counts,a.map(({threshold,passes,trials},i)=>({
    threshold,recovered:passes,signals:trials,falseAlarms:b[i].passes,noiseTrials:b[i].trials
  })));
  assert.ok(action(bob,'paired_false_alarms').error);
  summary.counts.pop();
  assert.equal(action(carol,'published_comparison').counts.length,2);
});
test('the guide stays in the current project and takes no file or account input',()=>{
  const a=action(signal,'lab_guide'), b=action(noise,'lab_guide');
  assert.equal(a.scheduler,'HTCondor');
  assert.equal(a.workspace,'Signal recovery notebook');
  assert.equal(b.workspace,'Noise controls notebook');
  assert.ok(signal.investigate({action:'lab_guide',path:'private'}).error);
});
