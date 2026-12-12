import json,re,sys
words=json.load(open(sys.argv[1])); ts=open(sys.argv[2]).read()
said=[w for w,_ in words]
def find(ph):
    t=re.sub(r"[’']","",ph.lower()).split()
    return [i for i in range(len(said)) if said[i:i+len(t)]==t]
phr=set(re.findall(r"(?:cue|on)\(t, '([^']+)'",ts))|set(re.findall(r"cue\('([^']+)'\)",ts))
for p in sorted(phr):
    if not find(p): print('MISSING',p)
