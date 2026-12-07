"""Builds hadera/index.html from the Kfar Yona index.html (same engine, city flags on).
Run from the repo root:  python3 tools/build_hadera.py"""
import json, re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
D = json.load(open(os.path.join(ROOT, 'hadera', 'data.json'), encoding='utf8'))

# businesses: OSM points (exact) + well-known places by street address (geocoded in game)
CAT = {'mall': ('קניון', 'הקניות'), 'supermarket': ('סופרמרקט', 'הקניות'), 'townhall': ('עירייה', None), 'park': ('פארק', None),
       'fuel': ('תחנת דלק', 'הקפה מהתחנה'), 'sports_centre': ('מרכז ספורט', None), 'community_centre': ('מתנ״ס', None),
       'fire_station': ('כבאות והצלה', None), 'clinic': ('קופת חולים', None)}
biz, seen = [], set()
for n, k, x, z in D['pois']:
    if k not in CAT: continue
    n = n.replace('תחנת תדלוק - ', '').strip()
    if n in seen or 'מנהל שיטור' in n: continue
    seen.add(n); c, item = CAT[k]
    b = {'who': n, 'cat': c, 'x': x, 'z': z}
    if item: b['item'] = item
    biz.append(b)
WEB = [('אופרה', 'מסעדה', 'הנשיא ויצמן 61', 'הג׳חנון'), ('מקדונלד׳ס', 'המבורגר · קניון לב חדרה', 'רוטשילד 40', 'הביג מק'),
       ('קפה קפה', 'בית קפה · קניון לב חדרה', 'רוטשילד 40', 'הקפה'), ('אליאן ונויה', 'מזון מהיר', 'הרברט סמואל 47', 'הארוחה'),
       ('בורגרים', 'המבורגר', 'הלל יפה 12', 'הבורגרים'), ('ג׳פן ג׳פן', 'סושי', 'הלל יפה 11', 'הסושי')]
for n, c, a, it in WEB:
    biz.append({'who': n, 'cat': c, 'addr': a, 'item': it, 'approx': 1})

def R(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:60], s.count(a)); s = s.replace(a, b)

s = re.sub(r'const BIZ=\[.*?\]\.map\(b=>', lambda m: 'const BIZ=' + json.dumps(biz, ensure_ascii=False) + '.map(b=>', s, count=1, flags=re.S)
s = re.sub(r"const DEF=\[.*?\];\n", "const DEF=[];\n", s, count=1, flags=re.S)
R('<script>window.KY_DB=', "<script>window.CITYC='hd';window.NOBDAY=1;window.RANDOMM=1;</script>\n<script>window.KY_DB=")
R('src="config.js"', 'src="../config.js"')
s = re.sub(r'<div class="bdcard">.*?</div></div>\n', '', s, count=1, flags=re.S)
R('<option value="all">בתים של החבר׳ה ועסקים בכפר</option><option value="houses">רק הבתים של החבר׳ה</option><option value="biz">רק עסקים</option>',
  '<option value="all">כתובות אקראיות ועסקים בעיר</option><option value="houses">רק כתובות אקראיות</option><option value="biz">רק עסקים</option>')
R('מיקום מספרי הבתים מוערך לפי אורך הרחוב', 'כל משימה היא כתובת אמיתית אקראית או עסק בעיר. מיקום מספרי הבתים מוערך לפי אורך הרחוב')
R('<a class="citylnk" href="hadera/">🏙️ עוברים לשחק בחדרה ←</a>', '<a class="citylnk" href="../">🏡 חזרה לכפר יונה ←</a>')
s = s.replace('<a class="citylnk" href="../">🏡 חזרה לכפר יונה', '@@BACK@@')
s = s.replace('כפר יונה', 'חדרה')
s = s.replace('@@BACK@@', '<a class="citylnk" href="../">🏡 חזרה לכפר יונה').replace('ברחבי הכפר', 'ברחבי העיר').replace('ועסקים בכפר', 'ועסקים בעיר')
os.makedirs(os.path.join(ROOT, 'hadera'), exist_ok=True)
open(os.path.join(ROOT, 'hadera', 'index.html'), 'w', encoding='utf8').write(s)
print('hadera/index.html', len(s), 'biz', len(biz))
