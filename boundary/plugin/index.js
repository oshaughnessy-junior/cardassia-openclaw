import {defineToolPlugin} from 'openclaw/plugin-sdk/tool-plugin';
import {query} from './worker.js';
const project=process.env.LAB_PROJECT;
const root=process.env.LAB_RELEASE;
export default defineToolPlugin({
 id:'lab-study',name:'Lab Study',description:'Compute project counts with a pinned OpenShell worker.',
 tools:tool=>[tool({
    name:'study', description:'Use measure to compare both thresholds in your own project. Use published only for the approved group comparison.',
    parameters:{type:'object',additionalProperties:false,required:['action'],properties:{action:{type:'string',enum:['measure','published']}}},
    execute:async args=>({result:await query(project,args,root)})
 })]
});
