# Revvy

A static indoor cycling app for FTMS smart trainers and Bluetooth heart rate monitors. No build step, API key, account or backend is needed.

## Ride

1. Open the app in Chrome on Android or a desktop with Bluetooth. For a demo, press **Start ride** without connecting a trainer. The ± buttons change simulated power. Demo activities are labeled in History.
2. For a live ride, wake the KICKR CORE, disconnect other trainer apps, and open **Devices**. Connect the trainer and optionally enable **Broadcast Heart Rate** on a Garmin watch and pair it as a heart rate monitor. Watch data alone does not measure power or drive the ride.
3. Set combined rider and bike weight in the gear menu. Pick a route. In **Ride setup**, choose **Simulation** for terrain resistance or **ERG** for a target power. ERG ignores grade for virtual speed. Adjust the target in 10 W steps during the ride.
4. Press **Start ride**. The first line shows power, cadence, heart rate, grade or target, speed, distance and active time. The elevation marker follows distance. Each kilometer compares elapsed time with your best recorded split for that course and mode.
5. Use **Pause → Finish ride** to stop early. Download the TCX from the summary before closing it. The last 100 summaries, bookmarks and weight stay in this browser. Samples stay in memory only. TCX includes simulated distance and elevation, not GPS positions.

Trainer control needs HTTPS or localhost and Web Bluetooth. Ordinary iOS Safari does not provide it. Pair devices before starting. Start at an easy load. FTMS grades are limited to −5% through +12%, and power targets are bounded by the trainer's reported range. Loss of control, 10 seconds without power readings or hiding the page pauses the ride. Revvy requests neutral resistance and pause while connected. If the connection drops, check the trainer's load before resuming.

## Video

Every built-in course loads a YouTube video automatically. If the player reports an error, Revvy tries the alternate video before switching to the virtual road. YouTube access and embedding permissions may vary. No footage is bundled.

| Course | Default | Alternate |
|---|---|---|
| Sella Ronda | [Virtual Cycling Workouts](https://youtu.be/3wED7BS-BXM) | [GoproTraveller](https://youtu.be/Dk1wSJFIXvo) |
| Lake Plansee | [Plansee and Heiterwang](https://youtu.be/iZ80TX_oGlE) | [Three lakes](https://youtu.be/hOz6M1Y8JgE) |
| Passo Gardena | [GCN climb workout](https://youtu.be/tKD6t--jsLQ) | [Corvara climb and descent](https://youtu.be/CMxGUXJdTWE) |
| Passo Pordoi | [Bike the World](https://youtu.be/ciqSOFjoofM) | [Climb and descent toward Arabba](https://youtu.be/05kqm6LZ7Uw) |
| Alta Badia | [Arabba to Corvara highlights](https://youtu.be/3PoVuOILLwM) | [Passo Campolongo](https://youtu.be/2ypD42tHXY8) |

Default playback estimates a recording speed from route distance and video duration. These scenic videos cover the area but can include different starts, directions, edits or training overlays. Grade follows the GPS profile, so it may differ from the picture. For exact footage timing, use a paired local recording and GPX.

- Select **YouTube video** for an embeddable cycling URL or **Local video** for a browser-compatible recording. Local files stay on the device. Videos start muted and loop. For best results use continuous first-person footage without cuts and enter the recording speed in km/h. Playback follows virtual speed, with periodic position correction. YouTube supports only discrete rates. Blocked or unavailable streams fall back to the virtual road.
- For variable-speed footage, select **Local video** and supply the matching GPX in the same form. Start the clip at the first track point. Use a continuous recording with timestamps and elevations, including any stops. This replaces the selected course with a temporary profile, sampled at 50 m intervals, and uses the track times to map distance to video time. Choose another route or reload to leave the imported course. Video selections reset on reload.

## Hosting

In [GitHub Pages settings](https://github.com/bigreddog/Revvy/settings/pages) choose **Deploy from a branch**, select **main** and **/(root)**, then save. Once published, visit <https://bigreddog.github.io/Revvy/>.

For local development run `python3 -m http.server 8000` here and open <http://localhost:8000/>. Use HTTP serving because the app uses native JavaScript modules. Run the tests with Node 24 using `node --test tests/*.mjs`.

## Sources

The profiles come from [Yahooligan's implementation branch](https://github.com/bigreddog/yahooligan/tree/interactive-virtual-trainer-implementation-9714638404665484110/data/routes/source). Passo Gardena, Passo Pordoi and Alta Badia are sections of the Sella Ronda track. Distance and ascent are approximations. The cover images are generated illustrations of the destinations. Bluetooth, its tests and TCX support are adapted from Yahooligan. Barlow and Barlow Condensed use the [SIL Open Font License](assets/OFL.txt).
