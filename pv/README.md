# 《星汐之歌》宣传 PV

成片为 48 秒、16:9、30 fps，H.264 视频搭配 48 kHz 立体声 AAC。影片使用中文画面文字、配乐和环境音，无配音。

仓库包含 [4:3 宣传封面](../星汐之歌-PV封面-4x3.jpg)、[16:9 宣传封面](../星汐之歌-PV封面.jpg)、制作脚本和原始素材。按下方步骤可在项目根目录生成 1080p 正片 `星汐之歌-PV.mp4` 和 720p 分享版 `星汐之歌-PV-720p.mp4`。

## 制作

| 时间 | 镜头 |
| --- | --- |
| 00–08 秒 | 黄昏的晚钟港，潮钟停摆 |
| 08–19 秒 | 岚与弥音穿过港口和森林，点亮晶窟石阵 |
| 19–24 秒 | 第二封漂流信 |
| 24–36 秒 | 白鹿、翼龙、王城与双人合击 |
| 36–42 秒 | 潮王的抉择 |
| 42–48 秒 | 游戏标题 |

探索镜头直接调用游戏引擎绘制，并为宣传片编排角色路线和跟拍镜头。战斗从游戏页面逐帧录制，使用预设队伍状态，叠加镜头震动、光效和双人合击特写。配乐取材自游戏旋律，为本片重新编曲、合成和混音。宣传用插画、运镜和追加特效仅用于本片。

## 重新制作

请在项目根目录使用 Node.js、Chrome、playwright-core 和安装了 numpy、av、imageio-ffmpeg 的 Python。字幕使用 Windows 的楷体和宋体。

```sh
node pv/capture.cjs
node pv/render.cjs
python pv/score.py
python pv/export.py
```

临时文件在 pv/work 中生成。只检查分镜可将第二步替换成 `node pv/render.cjs --preview`。最后一步会重新输出两份视频及 16:9 封面，随后逐帧解码验证时长与画幅。

单独运行 `node pv/cover.cjs` 可直接从游戏标题画和标志导出 1920 × 1440 的 4:3 封面，无需渲染视频。

## 插画及提示词

片尾沿用[原游戏标题画](../assets/title.png)，生成信息见[标题插画记录](../assets/ART.md)。以下四幅宣传插画由内置 image_gen 工具生成。

### [晚钟港](../assets/port-pv.png)

Use case: illustration-story. Full bleed 16:9 landscape original Japanese fantasy pixel art game trailer opening establishing shot. A tiny gorgeous European fantasy fishing port at a sunset that never ends. Cinematic low angle from the pier looking into the distance. Towering white stone lighthouse with two red stripes, red roof and warm glowing gold beacon on the left third, small red tile roofed cottages nestled around its base. Dark wooden docks, fishing boats and coiled ropes at the bottom left, charming lanterns. A wide glittering expanse of ocean toward the horizon at the center right, the last tiny gold sliver of the sun reflects on glassy calm water, silhouettes of a few tiny faraway stranded sailing ships. Enormous luminous peach and gold cumulus clouds grow up the right edge, lavender sky going deep cobalt blue toward the top with the first faint stars. Strong contrasts between inky blue shadows and vivid golden highlights. Masterful readable clusters of crisp square pixels, as if drawn at 640x360 in a premium modern 16-bit JRPG. Subtle atmospheric depth. No characters, no letters, no text, no frame, no UI.

### [岚与弥音](../assets/heroes-pv.png)

Use case: illustration-story. An original Japanese pixel art JRPG widescreen cinematic promo illustration. Two striking young adult adventurers at sunset, waist up close up double portrait composition from slightly below, both gazing ahead determinedly to the right. The hero on left foreground, spiky raven black hair with navy highlights, amber eyes, a fluttering long bright RED scarf billowing to the LEFT, dark blue tunic with fine gold edging and brown leather shoulder belts, hand gripping a sword hilt. Heroine on right slightly behind: silver-white very long flowing hair blowing to the LEFT, warm golden circlet, beautiful turquoise eyes, deep teal blue-green traveling cloak over a white and gold dress, holding an enchanted gold circular sun staff. The wind catches their capes. Beyond them the ocean, blue violet twilight sky with majestic peach and golden glowing cumulus clouds lit by the sunset. Golden magic sparks on the wind. Dramatic gold rim lighting on their hair and faces. Expressive, confident, poignant, high contrast lighting. Faces centered at 36% and 66% of the width, both faces at about 38% height. Keep the bottom 20% darker. Beautiful premium hand-placed 16-bit pixel art, sharp anime style faces with clearly readable square pixels and crisp stepped edges and lush vibrant hues, as if drawn at 640x360. Full bleed 16:9. No text, no writing, no typography, no split, no borders, no UI.

### [漂流信](../assets/letter-pv.png)

Use case: illustration-story. Original 16-bit fantasy pixel art JRPG cinematic insert shot, full bleed wide 16:9 frame. Close-up of a single small cream ivory paper envelope sealed with round red wax imprinted with a gold four-pointed star floating magically on perfectly still dark sapphire water at night. Very fine engraved Art Nouveau golden border around the envelope. We look from above at an angle, the water extends to every edge of the frame. A few concentric glowing ripples radiate out from the envelope in luminous electric turquoise. Scattered tiny sparks of floating golden stardust below and above the water. Some delicate white jasmine petals. Enchanting reflections of moonlight. The envelope is the clear focus, centered at x=50%, y=34%, its width is about a quarter of the picture. Keep the bottom third of the image quiet, very dark, open blue liquid for overlaid text later. Delicate luminous lighting, striking contrast, saturated palette. Beautiful retro Japanese hand-crafted game pixel art with readable clusters of tiny sharp deliberate square pixels, as if drawn at 640x360. No text, lettering, typography, people, frames, borders or UI.

### [潮王与潮钟](../assets/king-pv.png)

Use case: illustration-story. Full bleed wide horizontal 16:9 original retro pixel art fantasy JRPG cutscene. A single haunting moment in an opulent belltower in a fantasy city high above a dark sapphire ocean of clouds and the silver sea at night. A regal lonely king, fully clothed in near-black armor with gilded pointed shoulder pauldrons, long torn deep violet royal cape, sharp elegant golden crown. He stands on the far RIGHT third with his back toward the viewer, head bowed, his red-glowing sword pointing at the ground. In front of him, suspended under the gothic arch on the upper right is a giant antique brass church bell engraved with golden stars, a prominent long jagged branching crack down the bell through which golden light shines, wisps of gold embers. Overlook distant moonlit fairytale white spires. LEFT 50% reserved for text added later, keep it restrained and DARK deep midnight indigo blue sky with faint mist and distant sea. Grand scale. Strong cool rim lighting with vivid gold highlights. Wistful atmospheric and mysterious rather than gory. Beautiful hand placed pixel illustration, crisp square pixel clusters and detailed 16-bit anime inspired shading as if drawn at 640x360. No text, no border, no logo or GUI.
