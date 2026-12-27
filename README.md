# Revvy

A static indoor cycling app for FTMS smart trainers and Bluetooth heart rate monitors. No build step, API key, account or backend is needed.

## Ride

1. Open the app in Chrome on Android or a desktop with Bluetooth. For a demo, press **Start ride** without connecting a trainer. The ± buttons change simulated power. Demo activities are labeled in History.
2. For a live ride, wake the KICKR CORE, disconnect other trainer apps, and open **Devices**. Connect the trainer and optionally enable **Broadcast Heart Rate** on a Garmin watch and pair it as a heart rate monitor. Watch data alone does not measure power or drive the ride.
3. Set combined rider and bike weight in the gear menu. Pick a route. In **Ride setup**, choose **Simulation** for terrain resistance or **ERG** for a target power. ERG ignores grade for virtual speed. Adjust the target in 10 W steps during the ride.
4. Press **Start ride**. The first line shows power, cadence, heart rate, grade or target, speed, distance and active time. The elevation marker follows distance. Each kilometer compares elapsed time with your best recorded split for that course and mode.
5. Use **Pause → Finish ride** to stop early. Download the TCX from the summary before closing it. The last 100 summaries, bookmarks and weight stay in this browser. Samples stay in memory only. TCX includes simulated distance and elevation, not GPS positions.

Trainer control needs HTTPS or localhost and Web Bluetooth. Ordinary iOS Safari does not provide it. Pair devices before starting. Start at an easy load. FTMS grades are limited to −5% through +12%, and power targets are bounded by the trainer's reported range. Loss of control, 10 seconds without power readings or hiding the page pauses the ride. Revvy requests neutral resistance and pause while connected. If the connection drops, check the trainer's load before resuming.

## GPS video rides

Select **Routes → GPS video** and leave **Ride setup → Scenery** on **Route default**. The films play directly from this site with no YouTube dependency or separate downloads.

| Ride | Terrain | Distance | Climbing | Recording time |
|---|---|---:|---:|---:|
| Menglon, France | Orchard loop under Mount Glandasse | 12.0 km | 154 m | 29:43 |
| Col de Grimone, France | Sustained climb to the pass | 8.6 km | 428 m | 45:38 |
| Lahn Valley, Germany | Opening river path section via Kernbach and Caldern | 9.5 km | ~27 m | 20:00 |

The footage and track data by **Fred Van Gestel** are licensed for **noncommercial use** under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See [media credits and the original recordings](rides/README.md). The web copies are 480p MP4, approximately 30 MB per five minutes. Browsing the catalog loads stills only.

Revvy interpolates between GPS time checkpoints and elevation markers, so short changes of gradient and speed are approximate. The Lahn Valley ride is the first 20 minutes of a longer film. To use the full recording and denser GPS data, download the author's original ZIP, extract it, then choose its MP4 and GPX together under **Local video** in a browser with AV1 support.

## Video speed

The button beside **+5 min** shows the current mode. **SIM** follows your riding speed. Tap it to switch to **1×**, which plays at normal speed even if you stop pedaling. Tap again to return to your position on the course. The status line shows the rate reported by the player. YouTube may offer only a few rates, so SIM can also play at 1×. Pausing stops playback in either mode. The toggle affects video only. Terrain, trainer resistance and workout data still follow the bike. Each ride starts in synchronized mode.

## Skip forward

Tap **+5 min** during a ride or **Skip forward 5 min** while paused. Each press advances five minutes of the recording. The virtual road uses 25 km/h as a reference. The button is disabled if the jump would reach or pass the finish.

In simulation mode, resistance can change immediately. Pause first to preview the new grade before resuming. ERG preserves the power target. Distance ridden, active time and elevation gain exclude the jump. TCX altitude is offset after a jump to avoid an artificial climb or descent. Skipped rides are marked in History and excluded from split comparisons.

## Original YouTube routes

The five original courses load YouTube automatically. If the player reports an error, Revvy tries the alternate video before switching to the virtual road. YouTube access and embedding permissions may vary. No YouTube footage is bundled.

| Course | Default | Alternate |
|---|---|---|
| Sella Ronda | [Virtual Cycling Workouts](https://youtu.be/3wED7BS-BXM) | [GoproTraveller](https://youtu.be/Dk1wSJFIXvo) |
| Lake Plansee | [Plansee and Heiterwang](https://youtu.be/iZ80TX_oGlE) | [Three lakes](https://youtu.be/hOz6M1Y8JgE) |
| Passo Gardena | [GCN climb workout](https://youtu.be/tKD6t--jsLQ) | [Corvara climb and descent](https://youtu.be/CMxGUXJdTWE) |
| Passo Pordoi | [Bike the World](https://youtu.be/ciqSOFjoofM) | [Climb and descent toward Arabba](https://youtu.be/05kqm6LZ7Uw) |
| Alta Badia | [Arabba to Corvara highlights](https://youtu.be/3PoVuOILLwM) | [Passo Campolongo](https://youtu.be/2ypD42tHXY8) |

Default playback estimates a recording speed from route distance and video duration. These scenic videos cover the area but can include different starts, directions, edits or training overlays. Grade follows the GPS profile, so it may differ from the picture. For exact footage timing, use a paired local recording and GPX.

- Select **YouTube video** for an embeddable cycling URL or **Local video** for a browser-compatible recording. Local files stay on the device. Videos start muted and loop. For best results use continuous first-person footage without cuts and enter the recording speed in km/h. Playback follows virtual speed, with periodic position correction. YouTube supports only discrete rates. Blocked or unavailable streams fall back to the virtual road.
- For variable-speed footage, select **Local video** and supply the matching GPX in the same form. Start the clip at the first track point. Use a continuous recording with timestamps and elevations, including any stops. This replaces the selected course with a temporary profile, sampled at 50 m intervals, and uses the track times to map distance to video time. Choose another route or reload to leave the imported course. Changing routes or reloading restores default scenery.

## Hosting

In [GitHub Pages settings](https://github.com/bigreddog/Revvy/settings/pages) choose **Deploy from a branch**, select **main** and **/(root)**, then save. Once published, visit <https://bigreddog.github.io/Revvy/>.

For local development use a server that supports MP4 byte ranges such as `npx http-server . -p 8000` and open <http://localhost:8000/>. Use HTTP serving because the app uses native JavaScript modules. Run the tests with Node 24 using `node --test tests/*.mjs`.

## Sources

The original five profiles come from [Yahooligan's implementation branch](https://github.com/bigreddog/yahooligan/tree/interactive-virtual-trainer-implementation-9714638404665484110/data/routes/source). Passo Gardena, Passo Pordoi and Alta Badia are sections of the Sella Ronda track. Distance and ascent are approximations. The original five covers are generated illustrations. GPS video covers are stills from the actual films. Bluetooth, its tests and TCX support are adapted from Yahooligan. Barlow and Barlow Condensed use the [SIL Open Font License](assets/OFL.txt).
