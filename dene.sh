#!/bin/bash
# derler ve söz dizimini denetler
cd "$(dirname "$0")" && python3 build.py && T=$(mktemp -d) && python3 -c "
import re;s=open('index.html').read();i=s.index('<script type=\"module\">')+22;open('$T/m.mjs','w').write(re.sub(r'base64,[A-Za-z0-9+/=]+','',s[i:s.rindex('</script>')]))" && node --check $T/m.mjs && echo tamam
