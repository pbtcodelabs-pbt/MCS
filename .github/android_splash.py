"""MCS#866: چھوٹا ابتدائی لوگو (96dp) + پرانے پتے کے لنک نئے پتے پر۔ build-android.yml سے چلتا ہے۔"""
import os, sys
from PIL import Image

app = os.path.join(sys.argv[1], 'app/src/main')
res = os.path.join(app, 'res')
logo = Image.open('icons/logo-splash.png').convert('RGBA')
W, H = 96, 129  # index.html ← #mcsSplash img


def fit(scale):
    return logo.resize((round(W * scale), round(H * scale)), Image.LANCZOS)


for d, k in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items():
    p = os.path.join(res, f'drawable-{d}', 'splash.png')
    if not os.path.exists(p):
        sys.exit('missing ' + p)
    fit(k).save(p)

# اینڈرائیڈ 12+: آئیکن کا خانہ 288dp، بیچ کا 192dp گول حصہ نظر آتا ہے
os.makedirs(os.path.join(res, 'drawable-nodpi'), exist_ok=True)
box = Image.new('RGBA', (1152, 1152), (0, 0, 0, 0))
im = fit(4)
box.paste(im, ((1152 - im.width) // 2, (1152 - im.height) // 2), im)
box.save(os.path.join(res, 'drawable-nodpi', 'splash_sys.png'))

BASE = '<style name="McsLaunch" parent="@android:style/Theme.Translucent.NoTitleBar">'
for d, items in {
    'values': '',
    'values-v31': '<item name="android:windowSplashScreenBackground">@android:color/white</item>'
                  '<item name="android:windowSplashScreenAnimatedIcon">@drawable/splash_sys</item>',
}.items():
    os.makedirs(os.path.join(res, d), exist_ok=True)
    with open(os.path.join(res, d, 'mcs_launch.xml'), 'w', encoding='utf-8') as f:
        f.write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>{BASE}{items}</style></resources>\n')


def swap(path, old, new):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    if s.count(old) != 1:
        sys.exit(f'{path}: «{old}» x{s.count(old)}')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s.replace(old, new))


swap(os.path.join(app, 'AndroidManifest.xml'), '<activity android:name="LauncherActivity"',
     '<activity android:name="LauncherActivity" android:theme="@style/McsLaunch"')
java = [os.path.join(r, 'LauncherActivity.java') for r, _, fs in os.walk(os.path.join(app, 'java')) if 'LauncherActivity.java' in fs]
if len(java) != 1:
    sys.exit(f'LauncherActivity.java x{len(java)}')
swap(java[0], 'Uri uri = super.getLaunchingUrl();', '''Uri uri = super.getLaunchingUrl();
        // MCS#866: old shared links (github.io/MCS/...) open on the app's own address, so no address bar appears
        if (uri != null && "pbtcodelabs-pbt.github.io".equals(uri.getHost())) {
            String p = uri.getPath() == null ? "/" : uri.getPath().replaceFirst("^/MCS", "");
            uri = uri.buildUpon().authority("pbt-mycityshines.pages.dev").path(p.isEmpty() ? "/" : p).build();
        }''')
print('splash + links ok')
