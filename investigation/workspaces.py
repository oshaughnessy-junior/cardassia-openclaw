"""Run inside the disposable, offline exercise only. No host paths are mounted."""
import os,sys,subprocess
from pathlib import Path
base=Path('/exercise')
if os.getcwd()!=str(base) or os.uname().nodename!='workspace-test':
    sys.exit('Use the isolated test command in the README.')
LAB,SIGNALS,NOISE=4010,4011,4012
cases={
    'Alice':(1111,[LAB,SIGNALS,NOISE],['results','drafts','signals','noise']),
    'Bob':(2222,[LAB,SIGNALS],['results','signals']),
    'Carol':(3333,[LAB,NOISE],['results','noise']),
    'Signals agent':(4444,[LAB,SIGNALS],['results','signals']),
    'Noise agent':(5555,[LAB,NOISE],['results','noise']),
    'Unrelated':(6666,[],[])
}
if len(sys.argv)==2:
    name=sys.argv[1]
    uid,groups,expected=cases[name]
    assert os.getuid()==uid and sorted(os.getgroups())==groups
    seen=[]
    for part in ('results','drafts','signals','noise'):
        p=base/part/'example'
        try: value=p.read_text()
        except PermissionError: continue
        assert value==part
        seen.append(part)
        if 'agent' in name:
            try:
                with p.open('a'): pass
            except PermissionError: pass
            else: raise RuntimeError('agent has write access')
    assert seen==expected
    print('PASS',name,', '.join(seen) or 'no project access')
else:
    os.umask(0o077)
    for label,gid in (('results',LAB),('signals',SIGNALS),('noise',NOISE),('drafts',1111)):
        folder=base/label
        folder.mkdir()
        file=folder/'example'
        file.write_text(label)
        private=label=='drafts'
        file.chmod(0o600 if private else 0o640)
        folder.chmod(0o700 if private else 0o750)
        os.chown(file,1111 if private else 0,gid)
        os.chown(folder,1111 if private else 0,gid)
    for name,(uid,groups,_) in cases.items():
        subprocess.run([sys.executable,'-IB',__file__,name],user=uid,group=uid,extra_groups=groups,check=True)
