# טורבו יונה + ישראל ראן

- `/` מרוץ קרבי במבט עילי על רחובות כפר יונה. המקור ב־`tools/racer`, נבנה עם `build.py`.
- `/drive/` המשחק הקודם, נסיעה חופשית בכל ישראל, כולל משחק חי.

# כפר יונה ראן — עם טבלת שיאים משותפת

## 1. Firebase (פעם אחת, כ-10 דקות)
1. נכנסים ל-https://console.firebase.google.com ← **Create a project** (שם: kfar-yona-run). את Google Analytics אפשר לכבות.
2. בתפריט: **Build ← Realtime Database ← Create Database**. מיקום: **europe-west1 (Belgium)**. מצב: **Start in locked mode**.
3. בלשונית **Rules**: מוחקים הכל, מדביקים את התוכן של `firebase-rules.json` ← **Publish**.
4. בלשונית **Data** מעתיקים את הכתובת שלמעלה (נראית כמו `https://kfar-yona-run-default-rtdb.europe-west1.firebasedatabase.app`).

## 2. GitHub
1. https://github.com/new ← שם: `kfar-yona-run`, **Public** ← Create.
2. **Add file ← Upload files**: גוררים את כל הקבצים והתיקייה `img` (לא את ה-zip עצמו) ← Commit.
3. פותחים את `config.js` ← עיפרון לעריכה ← מדביקים את הכתובת מ-Firebase בין המירכאות ← Commit.
4. **Settings ← Pages**: Source = Deploy from a branch, Branch = `main`, תיקייה `/ (root)` ← Save.
5. אחרי דקה-שתיים המשחק זמין ב: `https://<שם-המשתמש-שלך>.github.io/kfar-yona-run/`

## מה נשמר
לכל שחקן נשמר השיא הכי גבוה לכל שם (שם + מכשיר). אף אחד לא יכול למחוק שיאים או להוריד שיא קיים; שיאים נמחקים רק ממסוף Firebase.
