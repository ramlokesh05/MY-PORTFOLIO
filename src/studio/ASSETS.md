# Film stills and motion

The Forkline and DevOps photographs are generated illustrations of locations and technical environments. See [the source PNGs and prompts](../../assets/locations/README.md). Run `node scripts/artwork.mjs` to export those two galleries at 3840 × 2160, create thumbnails and refresh the contact sheet. Expense Tracker and University Management retain their existing artwork. About overlays a violet, coral and gold print of the original profile.jpg. Hover or focus fades it to the original photograph.

Earlier photographs from Unsplash, cropped to 3840 × 2160.

- [forkline.webp · @plhnk](https://unsplash.com/photos/a-long-hallway-with-glass-doors-leading-to-another-room-s0XabTAKvak)
- [forkline-1.webp · @silverkblack](https://unsplash.com/photos/team-collaborating-around-a-computer-in-an-office-UikYLDQj9_I)
- [forkline-2.webp · @cdr6934](https://unsplash.com/photos/a-computer-screen-with-a-bunch-of-code-on-it-ieic5Tq8YMk)
- [forkline-3.webp · @tylergm](https://unsplash.com/photos/a-rack-of-electronic-equipment-in-a-dark-room-OnI_TNcIv9U)
- [forkline-4.webp · @jouwdan](https://unsplash.com/photos/blue-utp-cord-40XgDxBfYXM)
- [forkline-5.webp · @lukechesser](https://unsplash.com/photos/graphs-of-performance-analytics-on-a-laptop-screen-JKUTrJ4vK00)
- [forkline-6.webp · @underroot](https://unsplash.com/photos/yellow-and-black-train-on-rail-tracks-during-daytime-PJUbLL5g9BY)
- [devops.webp · @ffstop](https://unsplash.com/photos/smartphone-and-computer-monitors-with-code-6sAl6aQ4OWI)
- [devops-1.webp · @agk42](https://unsplash.com/photos/white-robot-near-brown-wall-2EJCSULRwC8)
- [devops-2.webp · @nickmorrison](https://unsplash.com/photos/macbook-pro-near-white-open-book-FHnnjk1Yj7Y)
- [devops-3.webp · @jakewalker](https://unsplash.com/photos/green-computer-code-on-screen-MPKQiDpMyqU)
- [devops-4.webp · @umby](https://unsplash.com/photos/blue-circuit-board-jXd2FSvcRr8)
- [devops-5.webp · @nguyendhn](https://unsplash.com/photos/person-writing-on-white-paper-qDgTQOYk6B8)
- [devops-6.webp · @getswello](https://unsplash.com/photos/a-laptop-screen-displays-data-analytics-charts-and-statistics-fDisDvdiqrQ)
- [expenses.webp · @squareinc/collections](https://unsplash.com/photos/person-holding-smartphone-beside-tablet-computer-Xn5FbEM9564)
- [expenses-1.webp · @towfiqu999999](https://unsplash.com/photos/payment-terminal-with-white-receipt-xkArbdUcUeE)
- [expenses-2.webp · @nicotitto](https://unsplash.com/photos/bunch-of-vegetables-D6Tu_L3chLE)
- [expenses-3.webp · @sasun1990](https://unsplash.com/photos/coins-falling-into-a-white-piggy-bank-eE4uRsnNCsI)
- [expenses-4.webp · @bash__profile](https://unsplash.com/photos/close-up-photo-of-monitor-displaying-graph-Wb63zqJ5gnE)
- [expenses-5.webp · @bima1456789](https://unsplash.com/photos/a-room-filled-with-rows-of-filing-cabinets-V-Xc5NC5ciU)
- [expenses-6.webp · @silverkblack](https://unsplash.com/photos/woman-using-credit-card-and-smartphone-for-online-shopping-QFK6FNH3_u4)
- [university.webp · @ashu_3101](https://unsplash.com/photos/rows-of-wooden-tables-in-a-grand-library-hall-ZDNgQLZGlPM)
- [university-1.webp · @javotrueba](https://unsplash.com/photos/woman-carrying-white-and-green-textbook-iQPr1XkF5F0)
- [university-2.webp · @benmullins](https://unsplash.com/photos/person-using-pencil-oXV3bzR7jxI)
- [university-3.webp · @gotburied](https://unsplash.com/photos/rows-of-books-on-shelves-in-a-library-pId93BwiG1M)
- [university-4.webp · @uns__nstudio](https://unsplash.com/photos/person-writing-on-brown-wooden-table-near-white-ceramic-mug-s9CC2SKySJM)
- [university-5.webp · @alexkixa](https://unsplash.com/photos/macro-photography-of-black-circuit-board-FO7JIlwjOtU)
- [university-6.webp · @mbuff](https://unsplash.com/photos/people-studying-in-a-large-ornate-library-with-bookshelves-4ajut4dkbk8)

The two reference typefaces are [Lay Grotesk Semibold](https://propagande.studio/static/fonts/LayGrotesk-Semibold-Web.woff2) and [Lay Grotesk Bold](https://propagande.studio/static/fonts/LayGrotesk-Bold-Web.woff2) from Propagande Studio. Check font usage rights before publishing.

The opening sequence uses a rotating wire band around the RL monogram. The band expands to uncover the live hero as the mark docks in the home link. A smaller version surrounds the footer contact button and tilts with the pointer. The lower left controls replay the opening and mute the interface sounds.

## Render Domino

Install the local render tools with `npm install --no-save --prefix node_modules/.reel-tools @napi-rs/canvas @ffmpeg-installer/ffmpeg` and `python -m pip install --target node_modules/.reel-tools/renderer moderngl glcontext numpy pillow`. The renderer needs OpenGL 3.3. Run `node scripts/domino.mjs --proof` for the storyboard or `node scripts/domino.mjs` for the master, HD film and poster. Use `npm run standalone` to embed the result in the offline site.

The 40-second 30 fps edit follows a single 201-piece track. The camera moves with the contact point, cranes over the 150+ tally and follows the spiral to a standing signature. The titles use individually animated Georgia and Lay glyphs. Rendering uses the Windows Georgia fonts and the supplied Piano Man Tom recording in Downloads. Set PIANO_RECORDING to the full path if the audio has moved. The edit starts three seconds earlier than the previous film and keeps its splice and tempo. The inlays use Font Awesome and Simple Icons through react-icons and a drawn Oracle mark.

Eight short branches lead to larger project and certification tiles. Between them, a 42 × 14 array of half-size dominoes reveals 150+ as it falls. The camera travels along the branches and rises over the array without cutting away. The lighting pass uses a shadow map, a height field for contact shading and a reflected view of the stage. The lens pass adds depth blur and camera motion blur.

The renderer exports impact times, distance, type and stereo position to cue `scripts/domino-foley.py`. That script cuts the brass recording generated with Sound in `assets/foley/brass.wav` into the two interface sounds and the film effects track. The film layers the impacts, room reflections and sweeps over the supplied piano. Run `node scripts/domino.mjs --encode-only` to remix a completed render and export the master, web copy and poster.
