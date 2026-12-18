// One OpenClaw tool instance per trusted synthetic session. No Slack connection.
import {defineToolPlugin} from 'openclaw/plugin-sdk/tool-plugin';
import {session} from './protocol.mjs';
export function pluginForFixture(event) {
  const scope=session(event);
  if (!scope) throw Error('No project session');
  return defineToolPlugin({
    id:'project-study', name:'Project Study',
    description:'Compare synthetic thresholds and prepare a study proposal.',
    tools:tool=>[tool({
      name:'investigate',
      description:'Read a synthetic scientific comparison or propose next steps. Choose shared_signal_totals only for recovery counts. For extra signals use signal_gain. For false alarm counts on noise use paired_false_alarms. Use followup_plan for a study proposal. Use published_comparison to read the published summary across projects. Use lab_guide for scheduler, workspace, or sizing questions. No execution.',
      parameters:scope.parameters, execute:async args=>({result:scope.investigate(args)})
    })]
  });
}
