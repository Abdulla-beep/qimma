#!/bin/bash
# يثبّت نسخة الاختبار على محاكي آيفون، ويمشي بها على مسار الشوكة، ثم ينقلها إلى الخلفية ويتأكد أن التسجيل مستمر
set -u
ID=io.github.abdullabeep.qimma; mkdir -p shots
UD=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];c=[(k,x) for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']]
print(c[-1][1]['udid']);print(c[-1],file=sys.stderr)")
xcrun simctl boot $UD; xcrun simctl bootstatus $UD -b >/dev/null
xcrun simctl status_bar $UD override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl install $UD ios/DerivedData/Build/Products/Debug-iphonesimulator/App.app || exit 1
xcrun simctl privacy $UD grant location-always $ID; xcrun simctl location $UD start --speed=1.5 --interval=1 25.1045,56.0417 25.1065,56.0432 25.1090,56.0450 25.1120,56.0470 25.1160,56.0500 25.1200,56.0530 25.1240,56.0560; echo "location $?"
shot() { xcrun simctl io $UD screenshot "shots/$1.png" >/dev/null 2>&1; }
xcrun simctl launch $UD $ID
D=""; res() { D=$(xcrun simctl get_app_container $UD $ID data 2>/dev/null); python3 -c "
import json,sys
try: print(json.load(open('$D/Documents/result.json')).get('$1',''))
except Exception: print('')"; }
last=""; for i in $(seq 1 100); do s=$(res step); if [ "$s" != "$last" ] && [ -n "$s" ]; then sleep 1.5; shot "$(printf %02d $i)-$s"; last=$s; echo "step $s"; fi; [ -n "$(res ready)" ] && break; sleep 1; done
echo "--- background for 90 s"; xcrun simctl launch $UD com.apple.mobilesafari; sleep 45; shot 80-background; sleep 45
xcrun simctl launch $UD $ID; sleep 6; shot 81-back; sleep 8; shot 82-me; sleep 4
D=$(xcrun simctl get_app_container $UD $ID data); cp "$D/Documents/result.json" shots/ && python3 - <<'P'
import json
r=json.load(open('shots/result.json')); print(json.dumps({k:v for k,v in r.items() if k!='trace'},ensure_ascii=False,indent=1)); t=r.get('trace',[])
print('trace [ms,hidden,points,metres,accuracy]'); [print(x) for x in t]
h=[x for x in t if x[1]]; ok=len(h)>5 and h[-1][3]-h[0][3]>40; print('BACKGROUND TRACKING', 'OK' if ok else 'FAILED', (h[-1][3]-h[0][3]) if h else 0,'m')
raise SystemExit(0 if ok and not r['errors'] else 1)
P
