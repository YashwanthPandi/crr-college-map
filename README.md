# CRR College Map

Free Windows software for college offices. Draw a campus in 3D, keep rooms in order by building and floor, find a room by its number, and make posters for events. It works offline and comes with a draft map of Sir C.R. Reddy College of Engineering, Vatluru, Eluru.

This is an unofficial alumni project. Names are a draft and some parts are approximate.

Download page: https://crrmap.yashwanth.co.in/

## Install

Download `CRR-College-Map-Setup-….exe` from the [latest release](https://github.com/YashwanthPandi/crr-college-map/releases/latest) and open it. Windows may warn that the publisher is unknown, because the app isn't code signed.

The app looks for a new version here when it starts and every 6 hours. It downloads the update, then asks before restarting. Names typed in the app are kept.

## Release an update

1. Change the files in `app/` and commit them to `main`.
   - `map.html`: the college map
   - `make.html`: the map maker
   - `site/` holds the download page. `tools/build_site.py` adds the menu to the website copies of the maps. Both go online by themselves after a commit
2. Open **Actions**, choose **Release an update**, then **Run workflow**.
3. Pick `patch` for a small change and run it.

GitHub builds the app, opens it on Windows to check that both maps draw, and publishes it only if that works. Every installed copy then gets the update.

To withdraw a bad update, release a fixed version with a higher number. Installed copies never go back to an older one.

Anyone who can push to this repository can send software to everyone who has the app. Turn on two-factor sign-in and don't add people you don't trust.

## Run it on your own computer

```
npm install
npm start
```

## Credits

Map data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). Campus roads, grounds and newer buildings were traced by eye from satellite photos and need checking against a site plan. 3D drawing uses [three.js](https://threejs.org) (MIT). The app uses [Electron](https://electronjs.org) (MIT).
