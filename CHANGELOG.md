# Changelog

Entries start with the first release; `release-pr.yml` writes each one from
the Conventional Commits since the previous tag.

## [0.4.0](https://github.com/chrisgriffin/weather-star/compare/v0.3.1...v0.4.0) (2026-12-25)

### Features

* **app:** the title card shows for at least five seconds ([#172](https://github.com/chrisgriffin/weather-star/issues/172)) ([5853586](https://github.com/chrisgriffin/weather-star/commit/585358603e4f7fb84360246667f116e14582bb4f))

### Bug Fixes

* **app:** ask for a hung point again instead of waiting on it ([#170](https://github.com/chrisgriffin/weather-star/issues/170)) ([5c86220](https://github.com/chrisgriffin/weather-star/commit/5c8622006d03c0aebad7369d8dc8e9a6907d0160))
* **badge:** drop the backgrounds that repeat the base ([9641576](https://github.com/chrisgriffin/weather-star/commit/96415768713aa86695a8c26c95a08d75f32c6c0e))

### Performance Improvements

* **app:** no music download until it plays, one fetch per forecast point ([#170](https://github.com/chrisgriffin/weather-star/issues/170)) ([eec030d](https://github.com/chrisgriffin/weather-star/commit/eec030de7b7b2fec7675a7c3c6435a61ed879c1c))
* **app:** show the title card only while the weather loads ([#172](https://github.com/chrisgriffin/weather-star/issues/172)) ([7cf3810](https://github.com/chrisgriffin/weather-star/commit/7cf38104bcafbe15c3b2673cdcd6a29025d6164c))

### Documentation

* **claude:** trim CLAUDE.md under its 6000-byte budget ([d0a789e](https://github.com/chrisgriffin/weather-star/commit/d0a789e99fc8b4fd2a7733c733b207052d9a8cb3))
* **components:** say how to set the Figma file key by hand ([8fc03b0](https://github.com/chrisgriffin/weather-star/commit/8fc03b02f1a2e46abf9336dc8be43c1485d9eeb2))
* link the README to the project's page on chrisgriffin.io ([2f7ecfa](https://github.com/chrisgriffin/weather-star/commit/2f7ecfa94ee52217bac7cd695a526f73ab9dff31))
* say specs/ holds work in flight, and cite the template's issue in ADR-003 ([9105a35](https://github.com/chrisgriffin/weather-star/commit/9105a351fe5bca08cb0aa2d7bd45096d6695f1d1))
* **specs:** spec for moving the drift gate to design-delta 0.32.0 ([#188](https://github.com/chrisgriffin/weather-star/issues/188)) ([054eb3d](https://github.com/chrisgriffin/weather-star/commit/054eb3d167e7eb819bd1056c7715496cbcededd8))
* **specs:** spec for moving the drift gate to design-delta 0.32.1 ([#192](https://github.com/chrisgriffin/weather-star/issues/192)) ([e3f31ce](https://github.com/chrisgriffin/weather-star/commit/e3f31ce94c0555a41b0759e2a04d65287c702734))
* **specs:** spec for removing unused paths ([#179](https://github.com/chrisgriffin/weather-star/issues/179)) ([a1d6bfa](https://github.com/chrisgriffin/weather-star/commit/a1d6bfaf02a757582bf6f27470d7b2134048ed0f))
* **specs:** spec for stale doc claims ([#180](https://github.com/chrisgriffin/weather-star/issues/180)) ([6183952](https://github.com/chrisgriffin/weather-star/commit/61839525cd3cf90e55db3e8963a3336f0f25518a))
* **specs:** spec for the Code Connect placeholder comments ([#190](https://github.com/chrisgriffin/weather-star/issues/190)) ([9c473d5](https://github.com/chrisgriffin/weather-star/commit/9c473d522373cec656cfb7b6b49c6f78e6ca4000))
* **specs:** spec for the README project page link ([#186](https://github.com/chrisgriffin/weather-star/issues/186)) ([1000db4](https://github.com/chrisgriffin/weather-star/commit/1000db4d0304ae0b23b6c4763a0a53ce959a8521))
* **specs:** spec the shared token shape ([#194](https://github.com/chrisgriffin/weather-star/issues/194)) ([b896e11](https://github.com/chrisgriffin/weather-star/commit/b896e1196b7e202dc231bee0b54a2cdd7326d448))
* **specs:** tick the finished tasks ([#188](https://github.com/chrisgriffin/weather-star/issues/188)) ([6a80b70](https://github.com/chrisgriffin/weather-star/commit/6a80b708710d9495c5824b98bcfd69838456f377))
* tick the finished tasks ([#194](https://github.com/chrisgriffin/weather-star/issues/194)) ([5565b43](https://github.com/chrisgriffin/weather-star/commit/5565b436b8b27cc0239c3724f341064147030741))

### Code Refactoring

* **app:** drop the fixed radar zoom, savePlace's null path and panel-light ([#179](https://github.com/chrisgriffin/weather-star/issues/179)) ([b31042c](https://github.com/chrisgriffin/weather-star/commit/b31042c87e8443195912b5a9ebbd788d79868009))
* remove every copied block of code jscpd finds ([4d73e7c](https://github.com/chrisgriffin/weather-star/commit/4d73e7cf616186762cd6e2439d1d0d1bc352ea8d))

### Build System

* **deps:** bump postcss-selector-parser from 7.1.7 to 7.2.1 ([5337bcb](https://github.com/chrisgriffin/weather-star/commit/5337bcbbe54abefa415791be656a23b89c00ca4b))

## [0.3.1](https://github.com/chrisgriffin/weather-star/compare/v0.3.0...v0.3.1) (2026-12-17)

### Bug Fixes

* **app:** center the gusts on their row so they stay level as the rows stretch ([#159](https://github.com/chrisgriffin/weather-star/issues/159)) ([c4433bd](https://github.com/chrisgriffin/weather-star/commit/c4433bd9f94a689971fe4db1416590cd5d714ffd))
* **app:** pad Current Conditions' text off the panel's edges ([#159](https://github.com/chrisgriffin/weather-star/issues/159)) ([97f282b](https://github.com/chrisgriffin/weather-star/commit/97f282b2250a138ced37c505be7b84987bccb019))

### Documentation

* rewrite the README and docs for people ([#161](https://github.com/chrisgriffin/weather-star/issues/161)) ([2a6ee14](https://github.com/chrisgriffin/weather-star/commit/2a6ee14f643fd15fd0e65fe2311aa25de745bc96))

## [0.3.0](https://github.com/chrisgriffin/weather-star/compare/v0.2.1...v0.3.0) (2026-12-17)

### Features

* **app:** a Fullscreen button between Play/Pause and Settings ([2c1c950](https://github.com/chrisgriffin/weather-star/commit/2c1c950d611de7bd5f7daaf8e3d9dcf709294832))
* **app:** a Location field with the locate icon before it ([e682ac8](https://github.com/chrisgriffin/weather-star/commit/e682ac8bcd59a9738653d681527df6d24f629ba7))
* **app:** Google Analytics on the production site ([#156](https://github.com/chrisgriffin/weather-star/issues/156)) ([9932a90](https://github.com/chrisgriffin/weather-star/commit/9932a90b2e6c844fbdbd4ae0be911d744e870962))
* **radar:** draw Canada, Mexico and nearby islands as land, lakes as water ([30a7b5f](https://github.com/chrisgriffin/weather-star/commit/30a7b5fb6492259862584679496123a6805549c5))

### Bug Fixes

* **app:** keep the location row inside the Settings panel ([#149](https://github.com/chrisgriffin/weather-star/issues/149)) ([9381c24](https://github.com/chrisgriffin/weather-star/commit/9381c249d47b3bfd07461cdece1e553ad35bfbb7))
* **radar:** fill the seam between the states and the neighbors as land ([cfce705](https://github.com/chrisgriffin/weather-star/commit/cfce7053108df23e6afd2c75b485063c245b1a9c))

## [0.2.1](https://github.com/chrisgriffin/weather-star/compare/v0.2.0...v0.2.1) (2026-12-16)

### Bug Fixes

* **app:** hide only the crawler copy, never the stage ([8c4936d](https://github.com/chrisgriffin/weather-star/commit/8c4936d16b845b689c50f4ecfd5713dc4c88ea0a))
* **app:** no flash of white text before the loading card ([f5ccc79](https://github.com/chrisgriffin/weather-star/commit/f5ccc796e79f5d5c0c12f709d7603d25d169f77f)), closes [#145](https://github.com/chrisgriffin/weather-star/issues/145)

## [0.2.0](https://github.com/chrisgriffin/weather-star/compare/v0.1.0...v0.2.0) (2026-12-16)

### Features

* **app:** close the Settings panel from an x at its top ([d148be3](https://github.com/chrisgriffin/weather-star/commit/d148be36d9048081e4f20adc1c4e9224accb0576)), closes [#132](https://github.com/chrisgriffin/weather-star/issues/132) [#141](https://github.com/chrisgriffin/weather-star/issues/141)

## 0.1.0 (2026-12-16)

### Features

* add the app shell and publish it beside the Storybook ([e18596c](https://github.com/chrisgriffin/weather-star/commit/e18596cdc180738340cc6a3039f295583d0be2ce))
* **app:** a CRT television's picture over the display, with a setting to turn it off ([9891552](https://github.com/chrisgriffin/weather-star/commit/98915526ef8356bb1d42851a0101113c549953f1)), closes [#118](https://github.com/chrisgriffin/weather-star/issues/118)
* **app:** a favicon from the retro logo, VW in its blue box ([26bf1a4](https://github.com/chrisgriffin/weather-star/commit/26bf1a4a9535133aa630bf30eb71ddfe36e925f8)), closes [#138](https://github.com/chrisgriffin/weather-star/issues/138)
* **app:** a Settings panel for units, the clock and the location ([0ec503c](https://github.com/chrisgriffin/weather-star/commit/0ec503cf7ed799b21aa0997aaac214c2af5c8969)), closes [#94](https://github.com/chrisgriffin/weather-star/issues/94)
* **app:** add Local Radar: live NEXRAD loop over the states, with nearby cities' icons and temperatures ([15ef7ad](https://github.com/chrisgriffin/weather-star/commit/15ef7ada35e12e0dafa983662710d193799c6c63))
* **app:** an ad for Chris Griffin among the bar's fake ads ([9d3a716](https://github.com/chrisgriffin/weather-star/commit/9d3a716d24fb06afb3e66b7ff494514ce14fc5dc)), closes [#134](https://github.com/chrisgriffin/weather-star/issues/134)
* **app:** Chris Griffin's ad sells Y2K-compliant design systems ([584dc37](https://github.com/chrisgriffin/weather-star/commit/584dc37d943d134a5184f72ed9e667ad83d5dc1f))
* **app:** dev controls to step through and pause the screens ([4e6f38b](https://github.com/chrisgriffin/weather-star/commit/4e6f38b8794899e3657a55091ba8a2fa7b288966)), closes [#78](https://github.com/chrisgriffin/weather-star/issues/78)
* **app:** draw the Extended Forecast day columns as a banded 8-bit gradient ([9f9b64c](https://github.com/chrisgriffin/weather-star/commit/9f9b64c582b569b32754aea9ce9e7d855d6bcb63))
* **app:** each title card arc casts a soft shadow on the footage ([26794af](https://github.com/chrisgriffin/weather-star/commit/26794af76e16752124290195fe60b0cf3a0698f0))
* **app:** funnier ads, and a footer crediting Chris Griffin ([bea10e3](https://github.com/chrisgriffin/weather-star/commit/bea10e391b5173034cbc11f72ffd5f6343a3f0c9)), closes [#127](https://github.com/chrisgriffin/weather-star/issues/127)
* **app:** icon buttons for Settings and the music, always in sight ([e01a231](https://github.com/chrisgriffin/weather-star/commit/e01a231598009d7039a1621709e67c945a712658))
* **app:** load current conditions from api.weather.gov ([ed5a4eb](https://github.com/chrisgriffin/weather-star/commit/ed5a4ebbaecdd54eb9f37b86dc36e3391bb57465))
* **app:** logo box in the era's cable-logo style ([d5cc729](https://github.com/chrisgriffin/weather-star/commit/d5cc729bb17e235c9c36cc0eae926c2078039222)), closes [#106](https://github.com/chrisgriffin/weather-star/issues/106)
* **app:** name the app VaporSTAR 101010 ([0e61738](https://github.com/chrisgriffin/weather-star/commit/0e617388045be69429c6dce6b795ad5219235c94)), closes [#92](https://github.com/chrisgriffin/weather-star/issues/92)
* **app:** name the app VaporWeather 9000 ([a36fb6b](https://github.com/chrisgriffin/weather-star/commit/a36fb6b2d14896b8c7b82f9a7de49b436f8c5509)), closes [#98](https://github.com/chrisgriffin/weather-star/issues/98)
* **app:** open on a Local Forecast title card while the weather loads ([937b138](https://github.com/chrisgriffin/weather-star/commit/937b138a4514b4763c80da542e2c5c3f089b831c))
* **app:** play background music, with a Play/Pause button beside Settings ([8bf9a8f](https://github.com/chrisgriffin/weather-star/commit/8bf9a8f2f0159774061e608925de2f33d7d65288)), closes [#125](https://github.com/chrisgriffin/weather-star/issues/125)
* **app:** real time-lapse footage and the broadcasts' fade-in on the title card ([4750231](https://github.com/chrisgriffin/weather-star/commit/47502310e5c202e5c69b998e3fc4a58a9a3e36e2)), closes [#102](https://github.com/chrisgriffin/weather-star/issues/102)
* **app:** run the bottom bar as an ad marquee, and type out the weather lines on Current Conditions ([9bbb1dd](https://github.com/chrisgriffin/weather-star/commit/9bbb1dd7be31564272aad6a10a0ded6640617646))
* **app:** run the bottom bar like the broadcasts: condition lines and crawling local ads ([ee61296](https://github.com/chrisgriffin/weather-star/commit/ee61296b321ddb85307b1ea5461561a6722b4b56))
* **app:** search and AI-search metadata for the page ([0a8eabb](https://github.com/chrisgriffin/weather-star/commit/0a8eabbbe04ed0ec2bc23d4017565da306286551)), closes [#100](https://github.com/chrisgriffin/weather-star/issues/100)
* **app:** serve the app at vaporweather9000.chrisgriffin.io ([ea9546a](https://github.com/chrisgriffin/weather-star/commit/ea9546aafbaad6f83cf53469c36f597b7388f5eb)), closes [#136](https://github.com/chrisgriffin/weather-star/issues/136)
* **app:** set Local Radar's city labels large, as the broadcasts' maps did ([939a83e](https://github.com/chrisgriffin/weather-star/commit/939a83e898e232376cfffd6c5e4bc5dcb8c629c1)), closes [#129](https://github.com/chrisgriffin/weather-star/issues/129)
* **app:** set the map's city labels in Courier ([acb1fc8](https://github.com/chrisgriffin/weather-star/commit/acb1fc8108a95b23e8440edfe87b048bd23dce9c))
* **app:** set the map's city labels in tall, tight lettering like the broadcasts' ([6d263c8](https://github.com/chrisgriffin/weather-star/commit/6d263c89ef7de548b3d5d5210bc359a9d75b1875))
* **app:** show Current Conditions in the broadcast frame, scaled to the window ([61d3fa7](https://github.com/chrisgriffin/weather-star/commit/61d3fa7358838456ba34a3f75db7603cd5e835a3))
* **app:** subtle icon buttons in the corner, always in sight ([1b86657](https://github.com/chrisgriffin/weather-star/commit/1b866579caec4b817e7c450d69d254d153a5027b)), closes [#131](https://github.com/chrisgriffin/weather-star/issues/131)
* **app:** the broadcast frame fills the window's shape ([a2605e9](https://github.com/chrisgriffin/weather-star/commit/a2605e99dcd46360739ad0d00c2a48195478720e)), closes [#112](https://github.com/chrisgriffin/weather-star/issues/112)
* **app:** the CRT glows like a tube and its text stays legible ([65abe05](https://github.com/chrisgriffin/weather-star/commit/65abe05699372af457db93f1bf00996847d4d608))
* **app:** the CRT reads as a real tube: an analog signal filter and a phosphor mask ([9513e0e](https://github.com/chrisgriffin/weather-star/commit/9513e0e3db47ddb453a7f9403ee3ff6e4d4c8f3e))
* **app:** the CRT scanlines are imperfect: uneven lines and moving grain ([70a7ec8](https://github.com/chrisgriffin/weather-star/commit/70a7ec8d04c55200fd6f47d20aa5d9dff04ef9d2))
* **app:** the hum bar eases into and out of each stretch of its roll ([12da5e4](https://github.com/chrisgriffin/weather-star/commit/12da5e4749468d3edb3c05f65deb656118f9a61e))
* **app:** the hum bar rolls at random, never the same way twice ([39c4055](https://github.com/chrisgriffin/weather-star/commit/39c40552257823738a8c39c1eb2baa8d8bed84e3))
* **app:** the logo reads The VaporWare 101010 ([1aa3150](https://github.com/chrisgriffin/weather-star/commit/1aa3150402d2cf2acbf45b68972ef906ed70746e)), closes [#96](https://github.com/chrisgriffin/weather-star/issues/96)
* **app:** the picture comes on like a CRT television powering up ([601c030](https://github.com/chrisgriffin/weather-star/commit/601c0308cf23f98a3ca3bc873cbc3c6ad6633bd8)), closes [#120](https://github.com/chrisgriffin/weather-star/issues/120)
* **app:** the rolling band is a CRT hum bar, uneven and alive ([da09255](https://github.com/chrisgriffin/weather-star/commit/da0925596b5d8ebdd71aa1033d27b8c604a25204))
* **app:** the title card's arcs, title and logo carry the broadcasts' shading ([3b4d3fd](https://github.com/chrisgriffin/weather-star/commit/3b4d3fd33b025e69c165fd547a28265f928177f0)), closes [#116](https://github.com/chrisgriffin/weather-star/issues/116)
* **app:** tone the CRT down ([b58610e](https://github.com/chrisgriffin/weather-star/commit/b58610ea1c48fa5c39781178efe1bd050ae30c1a))
* **components:** add BroadcastFrame, the frame every forecast screen shares ([20a5767](https://github.com/chrisgriffin/weather-star/commit/20a576766823166f6ab466ef68b86b1b9bb667d8))
* deploy previews from the fleet's shared body, production from main ([a6d9920](https://github.com/chrisgriffin/weather-star/commit/a6d9920504fd4347899e8c04f6da080d9a971fba)), closes [#110](https://github.com/chrisgriffin/weather-star/issues/110)
* give the Current Conditions screen its broadcast look ([1b2177e](https://github.com/chrisgriffin/weather-star/commit/1b2177e6431621667711e989f0b52fccbedecc7f))
* host the app on Netlify ([d4581f2](https://github.com/chrisgriffin/weather-star/commit/d4581f22b3b78e7122b4f69a1d73cc8207f52a00)), closes [#104](https://github.com/chrisgriffin/weather-star/issues/104)
* let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font ([b4bf8a8](https://github.com/chrisgriffin/weather-star/commit/b4bf8a869afd9395e7f94f080eb468ce0f630dbc))
* start from a design system made by the create command ([dfe7498](https://github.com/chrisgriffin/weather-star/commit/dfe749823a991578bf1ae023399dabcbb8fdd964)), closes [#1](https://github.com/chrisgriffin/weather-star/issues/1)
* **tokens:** add the broadcast palette and the VT323 pixel font ([20b747b](https://github.com/chrisgriffin/weather-star/commit/20b747ba65c693015b7662fb4249c354029b1676))

### Bug Fixes

* **app:** a load-time browser answer never overrides Use my location ([b546549](https://github.com/chrisgriffin/weather-star/commit/b54654979f93c5ae7cacb4a8f7e7709c3edc7512))
* **app:** a window drag neither refetches the radar nor jumps the cycle ([741503b](https://github.com/chrisgriffin/weather-star/commit/741503b480150195d2002ee61272ce68706bac0e))
* **app:** blank sky strip above the band and a double line atop the bar ([18f3ade](https://github.com/chrisgriffin/weather-star/commit/18f3adec3635beb06f9a2284e862eefe765b6ee4)), closes [#64](https://github.com/chrisgriffin/weather-star/issues/64)
* **app:** center VW in the favicon's box ([45ed842](https://github.com/chrisgriffin/weather-star/commit/45ed8427ed98fcf843ed4afffbe4264ff0046753))
* **app:** compare pressure in whole hundredths, and only against a reading from three hours back ([a16b3a1](https://github.com/chrisgriffin/weather-star/commit/a16b3a1cb41bcef9d12287c9f0a1e993c66e8fc8))
* **app:** each line-wander seed holds 0.5s, not 0.5s over all six ([4fd7fa5](https://github.com/chrisgriffin/weather-star/commit/4fd7fa532f638fb5d6e63566d6a4e962338b82b6))
* **app:** edge the Extended Forecast's columns in the broadcasts' three lines ([754a8f5](https://github.com/chrisgriffin/weather-star/commit/754a8f5312cba36047f7db7564ba60776e95b23e)), closes [#70](https://github.com/chrisgriffin/weather-star/issues/70)
* **app:** fade the Travel Forecast's blue smoothly instead of in hard bands ([637a3e6](https://github.com/chrisgriffin/weather-star/commit/637a3e6f5aa84e29fdfcb0c6920bf0f67b883a02)), closes [#68](https://github.com/chrisgriffin/weather-star/issues/68)
* **app:** fall back to the default when the location prompt goes unanswered ([83bcf96](https://github.com/chrisgriffin/weather-star/commit/83bcf96702fd0d3db51b208a7fa36c528041b8b6))
* **app:** hold the paused screen by its key when pages change around it ([12791d0](https://github.com/chrisgriffin/weather-star/commit/12791d0f56e88416cf39a6eae20f97b7084ebc4e))
* **app:** keep radar city labels whole and clear of the legend, keyed by place ([785cffe](https://github.com/chrisgriffin/weather-star/commit/785cffefae92ae8b0d975604d8204a2d102c1de8))
* **app:** keep the bar's place across the radar, size it for 36px, and fit long sky and forecast words ([dbf761e](https://github.com/chrisgriffin/weather-star/commit/dbf761e4767890fbb3dbada275acd468f1b553fc))
* **app:** keep the browser's position as the place, so later visits open on it ([0f26297](https://github.com/chrisgriffin/weather-star/commit/0f2629792e304bb02677bbd0db74a3e76e164d75)), closes [#121](https://github.com/chrisgriffin/weather-star/issues/121)
* **app:** keep the corner buttons' focus ring inside the footer strip ([bb7629c](https://github.com/chrisgriffin/weather-star/commit/bb7629c336361115eb80afc5dc41c662f68a8cf7))
* **app:** keep the footer in a strip under the screen, off the bar ([a6895be](https://github.com/chrisgriffin/weather-star/commit/a6895beba6d3f170a79324e1ef5e336e6d79dc9a))
* **app:** keep the imperial forecast on screen while the metric one loads ([2e3da4b](https://github.com/chrisgriffin/weather-star/commit/2e3da4bccdd70a47aee4529b0190515bef938fe5))
* **app:** keep the screen's scale positive in a window under the footer strip ([852295d](https://github.com/chrisgriffin/weather-star/commit/852295d67ea42e61a7f915842600565e43a13ff1))
* **app:** label the radar's center city before its bigger neighbors ([d26fa1d](https://github.com/chrisgriffin/weather-star/commit/d26fa1daeb1a23f1b7340c1235b67f88d3a69a2d))
* **app:** lay every screen out to the broadcasts' own measure ([34cd23d](https://github.com/chrisgriffin/weather-star/commit/34cd23dd7b0e42403160ea3d02a6e832c292ab00)), closes [#66](https://github.com/chrisgriffin/weather-star/issues/66)
* **app:** line up the credit and the Settings corner ([39d7c35](https://github.com/chrisgriffin/weather-star/commit/39d7c3532ce44bb1e91ac133c40b039df0f5d701))
* **app:** logo falls back to a condensed face; ring, rim and corner are em tokens ([1b990d0](https://github.com/chrisgriffin/weather-star/commit/1b990d0e2134b03474c839210ccf41959f72d066))
* **app:** match the broadcasts' panel glow, edge-to-edge radar and solid radar areas ([88abe6f](https://github.com/chrisgriffin/weather-star/commit/88abe6f55bbd17bcd351d7777f3ec2eb3bebb4c2))
* **app:** one logo, box and text, in Roboto Condensed Black on every screen ([dd0ddf6](https://github.com/chrisgriffin/weather-star/commit/dd0ddf60002248e4f47db7c2179d3069b2ffc8ab)), closes [#108](https://github.com/chrisgriffin/weather-star/issues/108)
* **app:** page a still ad through the bar and follow the reduced-motion setting ([7c5d7b2](https://github.com/chrisgriffin/weather-star/commit/7c5d7b26b35be4a42f9235c426b394075caee75c))
* **app:** pick the bar's lines and marquee up where they left off ([1c4003b](https://github.com/chrisgriffin/weather-star/commit/1c4003b529f8d0ce16664e2dd14e37662e5d4f1a))
* **app:** report a location that cannot be found instead of loading forever ([3814867](https://github.com/chrisgriffin/weather-star/commit/3814867403984c57fd62255120b34f3beaae64b6))
* **app:** retry a failed first weather load after 15s, 30s, then every 60s ([ecae5de](https://github.com/chrisgriffin/weather-star/commit/ecae5deecaa72e6470c40c40ccdd1f513532b87e)), closes [#113](https://github.com/chrisgriffin/weather-star/issues/113)
* **app:** return focus to Settings, and keep the music from doubling or stalling ([9fdb79f](https://github.com/chrisgriffin/weather-star/commit/9fdb79f61e93d7677b88e1a49848484e38b1df2d))
* **app:** round each reading once, in the viewer's units ([486e1b5](https://github.com/chrisgriffin/weather-star/commit/486e1b5f255ec695b18e0d3ffc25c7a3e4a178b5))
* **app:** run the hum bar's durations on semantic tokens ([90c8c9b](https://github.com/chrisgriffin/weather-star/commit/90c8c9b681393e063d96bef7dc4ff8cf12f457d7))
* **app:** set the footer's credit as plain white text ([a013d95](https://github.com/chrisgriffin/weather-star/commit/a013d95751700ee0c4de8a2061d09fa7dac1b4b2))
* **app:** show "Weather unavailable" on the title card, not only to a screen reader ([baef6e1](https://github.com/chrisgriffin/weather-star/commit/baef6e12104d9cab4ecadb0509a76e78b57c965a))
* **app:** show "Weather unavailable" when a screen throws, not a blank page ([1a067cd](https://github.com/chrisgriffin/weather-star/commit/1a067cdb0dbe566cf6df3ab6473f0ee74b7b33bd)), closes [#88](https://github.com/chrisgriffin/weather-star/issues/88)
* **app:** show Play once a track fails, and reload the list on Play after every track failed ([8db8fa6](https://github.com/chrisgriffin/weather-star/commit/8db8fa6bc1d19bcec74cd0abfeede0f64337bd58))
* **app:** spread the logo box's drop shadow past its rim ([34a2330](https://github.com/chrisgriffin/weather-star/commit/34a2330a4a61c25080c06a8a8528a2b1a281f6a4))
* **app:** survive blocked storage, keep arrow keys in fields, and date the extended days ([734a23a](https://github.com/chrisgriffin/weather-star/commit/734a23abac33d6da0be3c9f4f4c3fa462ffd521d))
* **app:** the settings dialog scrolls rather than rising past a short window's top ([f289299](https://github.com/chrisgriffin/weather-star/commit/f2892999745c63199602d2359c1b40212a1f93c9))
* **app:** the stage's fit box stays inside the window while a resize settles ([f773108](https://github.com/chrisgriffin/weather-star/commit/f7731087cdb196f54ab6fcaf86c5ebbd8d97f48a))
* **app:** the warm arc's gradient lights the arc itself ([73b01e2](https://github.com/chrisgriffin/weather-star/commit/73b01e215c113c18f9a249dc721a21ce797e8190))
* **app:** time out a weather load after 30s so a hung request cannot stop reloads ([7fb5c99](https://github.com/chrisgriffin/weather-star/commit/7fb5c990d85fbd054cb5a0118fd630317672ef48))
* **app:** title card follows reduced motion live; delays are motion tokens ([55d8fd6](https://github.com/chrisgriffin/weather-star/commit/55d8fd6955ee023a5c7076c364a9e6e7f7645726))
* **app:** try the next station when the nearest is offline, and tell no sky from a clear one ([bd7e66e](https://github.com/chrisgriffin/weather-star/commit/bd7e66e46eb302267c5be4f174458f0948f540dc))
* **broadcast-frame:** declare the header's block-start padding in its contract ([7ca1e24](https://github.com/chrisgriffin/weather-star/commit/7ca1e24132868e2f8444171b22786b134f8acf78))
* **broadcast-frame:** end a plain-string ticker in an ellipsis too ([492f7bf](https://github.com/chrisgriffin/weather-star/commit/492f7bff3fe2d716680364565f35702312e12b92))
* **broadcast-frame:** narrow the header's gaps so "Extended Forecast" fits one line ([a7e921d](https://github.com/chrisgriffin/weather-star/commit/a7e921d20c117e0a5a7218b6ec479ca9cd7d8f2f)), closes [#80](https://github.com/chrisgriffin/weather-star/issues/80)
* **broadcast-frame:** reserve the stretched clock's added width so a long title wraps short of it ([dec5938](https://github.com/chrisgriffin/weather-star/commit/dec5938eb7a87b50134a8949b7f394c1b04270ce))
* **broadcast-frame:** stretch the clock to the broadcasts' width, over the band ([b62971f](https://github.com/chrisgriffin/weather-star/commit/b62971f9612f05b6972958d16671dee0a404bd3b)), closes [#72](https://github.com/chrisgriffin/weather-star/issues/72)
* **ci:** grant the evaluator gate checks: read ([05b43c7](https://github.com/chrisgriffin/weather-star/commit/05b43c74e5f81c6ef14fcb5969c2b0730d3fed11))
* **ci:** hold the Release PR stub to RELEASE_PR_TOKEN ([b26f8d0](https://github.com/chrisgriffin/weather-star/commit/b26f8d03872841fa870329bfb64afe2af66a020f))
* **ci:** test the fleet stubs and name them in CLAUDE.md ([ec00d1b](https://github.com/chrisgriffin/weather-star/commit/ec00d1babb7fedda8c403851c1c525038c5696e0))
* **ci:** the gate stub names the gate job's five grants ([e93fb6e](https://github.com/chrisgriffin/weather-star/commit/e93fb6ec5f88186b01a56db4387f75db7a05d65f))
* **deps:** clear the high and critical npm advisories ([5048e81](https://github.com/chrisgriffin/weather-star/commit/5048e810232eb63ed3e7e440e5d50667a57d036d))
* **deps:** keep the lock entry npm ci on Node 22 needs ([c8e5eea](https://github.com/chrisgriffin/weather-star/commit/c8e5eeabc9730de87b98c16eec341683847efe03))
* **deps:** override minimatch 10.x to 11.0.10 so Dependabot's security update can pass ([e8b6513](https://github.com/chrisgriffin/weather-star/commit/e8b651349786ebfefb4ce01422dcf604b0eea520))
* **deps:** override the Storybook docgen plugin's glob to ^14.0.6 ([c3996b1](https://github.com/chrisgriffin/weather-star/commit/c3996b1823c4d5e5452c8d91c9de0dea494bff2f))
* **deps:** restore the yaml-to-momoa lock entry npm 11 dropped ([3cb1914](https://github.com/chrisgriffin/weather-star/commit/3cb1914606213a9e8be5289110b56a80c8fed459))
* **deps:** sync package-lock.json after merging develop ([b7052c4](https://github.com/chrisgriffin/weather-star/commit/b7052c4e852aa7ce71da569139f418b3dd728181))
* **scripts:** build the tokens before dev, build and Storybook, so a fresh checkout runs ([42d90d9](https://github.com/chrisgriffin/weather-star/commit/42d90d9745734f2a76139601782e17c2b2d2c493))
* **test:** build the tokens before npm test runs ([#123](https://github.com/chrisgriffin/weather-star/issues/123)) ([94a3d41](https://github.com/chrisgriffin/weather-star/commit/94a3d41dadc964853b50bb080e896a006d426008))
* **test:** build the tokens in vitest's global setup ([#127](https://github.com/chrisgriffin/weather-star/issues/127)) ([77c8444](https://github.com/chrisgriffin/weather-star/commit/77c8444f163de8e773b859b894723a7cff3be0a6))
* **test:** name the two minimatch ^10 dependents left after [#32](https://github.com/chrisgriffin/weather-star/issues/32) ([b528843](https://github.com/chrisgriffin/weather-star/commit/b5288439528dc4ea45fe39701627d27344670d56))
* **tokens:** darken the day columns' top band so the day name reads ([6a4eea6](https://github.com/chrisgriffin/weather-star/commit/6a4eea638e9abace674036abd0a262733942e0ba))
* **weather:** await each station's trend inside the fall-through try ([03b9f84](https://github.com/chrisgriffin/weather-star/commit/03b9f84e4be50c9d5d5416995b1a1ea42f605c30))
* **weather:** count only VCTS among vicinity weather groups ([c55bcfd](https://github.com/chrisgriffin/weather-star/commit/c55bcfdc727cde356dc034d73d76c48f380748b2))
* **weather:** name the METAR's weather apart from the service's presentWeather ([fdb509c](https://github.com/chrisgriffin/weather-star/commit/fdb509c8b33983ff110f21cf4ec2e4da1391248e)), closes [#84](https://github.com/chrisgriffin/weather-star/issues/84)
* **weather:** read what the decoded observation drops from its METAR ([4dbafca](https://github.com/chrisgriffin/weather-star/commit/4dbafcac07f963c20bc58d6fbb6a8d13e29b6fcc)), closes [#82](https://github.com/chrisgriffin/weather-star/issues/82)
* **weather:** try the five nearest stations for a temperature ([84505a2](https://github.com/chrisgriffin/weather-star/commit/84505a20b9c52ab2e79cb8f12bdb18c23fc2209d)), closes [#76](https://github.com/chrisgriffin/weather-star/issues/76)
* **weather:** try the next station when the nearest posts no temperature ([9131c67](https://github.com/chrisgriffin/weather-star/commit/9131c67f6f779fee3ea965fb931ad4dddcf39fbc)), closes [#74](https://github.com/chrisgriffin/weather-star/issues/74)

### Reverts

* **app:** keep the Settings opener and its idle fade as develop has them ([4b2d5cb](https://github.com/chrisgriffin/weather-star/commit/4b2d5cb3de8d9a66b9c61d7fc2019c0c2a9a36e4))

### Documentation

* bring CLAUDE.md under its 6000-byte budget ([f8c5d1d](https://github.com/chrisgriffin/weather-star/commit/f8c5d1d981e15e655d0dcf1b89413dbafa69424c))
* **claude-md:** name the Knip run the gate does after npm run verify ([c389569](https://github.com/chrisgriffin/weather-star/commit/c3895694621b56907a667e74bdd112c7579b6c7a))
* **claude-md:** trim the Pages deploy line back under the 6000-byte budget ([9f912f5](https://github.com/chrisgriffin/weather-star/commit/9f912f5c9344b32d11eb9c02fbf90a47da5fddb0))
* **claude:** fit CLAUDE.md's typecheck line under its 6000-byte budget ([#127](https://github.com/chrisgriffin/weather-star/issues/127)) ([98bf8c6](https://github.com/chrisgriffin/weather-star/commit/98bf8c63e6576cd6301d863a101446f29cd7b2a4))
* **claude:** take the fleet's shared CLAUDE.md shape ([3222389](https://github.com/chrisgriffin/weather-star/commit/3222389acaee4c2b1373eee4928667dbbead840d))
* describe the Current Conditions screen, its data and the frame ([b0e642e](https://github.com/chrisgriffin/weather-star/commit/b0e642e347712426c1e9e3df4cde22349b7913ae))
* name issue-filing.md where CLAUDE.md pointed at the retired conventions doc ([8a2f466](https://github.com/chrisgriffin/weather-star/commit/8a2f466258d5f9ea86f08b84440841c4607a65cd))
* **releasing:** say when a missing RELEASE_PR_TOKEN fails the run ([07722f7](https://github.com/chrisgriffin/weather-star/commit/07722f79df371a2bdbd17ce7947cf9186b8bad3b))
* **spec:** add the app shell and publish it beside the Storybook ([1daeafd](https://github.com/chrisgriffin/weather-star/commit/1daeafd0fb7f54d588321f2e375e5d300d7d8445))
* **spec:** banded gradient in the Extended Forecast day columns ([002e0ca](https://github.com/chrisgriffin/weather-star/commit/002e0ca798bc4522c492690a317bce151b937cc1))
* **spec:** bottom bar marquee and typed-out weather lines ([2d51919](https://github.com/chrisgriffin/weather-star/commit/2d51919d17114bda1f76eabb2fc90af24f5d6683))
* **spec:** build the tokens before dev, build and Storybook ([0998de5](https://github.com/chrisgriffin/weather-star/commit/0998de5b1db38783bea6f48f23f64adf01062e50))
* **spec:** carry the Runnable line's result in its exit code ([41b478c](https://github.com/chrisgriffin/weather-star/commit/41b478c300c44d4a31a2cea9d6902008b01a704e))
* **spec:** correct the advisory spec's diff criterion and cross-spawn range ([1abacf0](https://github.com/chrisgriffin/weather-star/commit/1abacf028048f41694bc42aa686abbeb8f97a26a))
* **spec:** fleet stubs ([#13](https://github.com/chrisgriffin/weather-star/issues/13)) ([91908df](https://github.com/chrisgriffin/weather-star/commit/91908df256922f35979577f815c8b9e3392361da))
* **spec:** give the Current Conditions screen its broadcast look ([e9d3474](https://github.com/chrisgriffin/weather-star/commit/e9d34744f5f6c6caca3242c2ce9d511af7a99e84))
* **spec:** give the owner every CLAUDE.md in CODEOWNERS ([5f04f7d](https://github.com/chrisgriffin/weather-star/commit/5f04f7dbb82bd8bb9e59e8d9dbb84d29a412e900))
* **spec:** join each Markdown paragraph onto one line ([cb7bb93](https://github.com/chrisgriffin/weather-star/commit/cb7bb93139bcd7976d12bb64147374095c298544))
* **spec:** let the viewer set the place, cycle the local forecast screens, and go back to a bitmap font ([8020e98](https://github.com/chrisgriffin/weather-star/commit/8020e988c8c2e9fe143132e9c5b4468faf4cb167))
* **spec:** Local Radar screen ([e6cac9f](https://github.com/chrisgriffin/weather-star/commit/e6cac9f5a45459bf5fde54a754ac3d965c56395f))
* **spec:** narrow CODEOWNERS to the paths that wait for the owner ([b86b0a6](https://github.com/chrisgriffin/weather-star/commit/b86b0a6d303472f13cd6b52ce4ee5f1e06e57080))
* **spec:** open on a Local Forecast title card while the weather loads ([8cf44e5](https://github.com/chrisgriffin/weather-star/commit/8cf44e572592632862f1362e53ee7487487d5da8))
* **spec:** Release PR failure on develop ([#16](https://github.com/chrisgriffin/weather-star/issues/16)) ([5403376](https://github.com/chrisgriffin/weather-star/commit/54033763b9f5b6a314e3f797fee457ceaef66c4b))
* **spec:** run the bottom bar like the broadcasts ([b098680](https://github.com/chrisgriffin/weather-star/commit/b0986805b1a8efe22edab15b5e0a85c418366eba))
* **spec:** spec the broadcast frame and the Current Conditions screen ([#43](https://github.com/chrisgriffin/weather-star/issues/43)) ([06265ab](https://github.com/chrisgriffin/weather-star/commit/06265ab7da263409bb77cbafa3f8532e5ba37813))
* **spec:** weather-star installs with no high or critical npm advisory ([a8fe8f2](https://github.com/chrisgriffin/weather-star/commit/a8fe8f20d6f3c9d2b604d365d3a021f290d73729))
* **testing:** the settings test reads back the CRT choice too ([8432783](https://github.com/chrisgriffin/weather-star/commit/84327831120d957205ab18d1b343407f1ed5623c))
* **test:** name v1.1.0 as the first config with proseWrap never ([3d7c143](https://github.com/chrisgriffin/weather-star/commit/3d7c14363e9d024c930676548d360f8a7de174cc))
* trim CLAUDE.md under its 6000-byte budget ([a2de198](https://github.com/chrisgriffin/weather-star/commit/a2de1982ca136c86e9fe6c49c10b5225acbf4e04))

### Code Refactoring

* **app:** the corner icons are Button's new ghost variant ([7537338](https://github.com/chrisgriffin/weather-star/commit/75373384e152bb0be503e53c389b406598ee5199))

### Build System

* **deps-dev:** bump vite from 8.3.6 to 8.4.4 ([33ac9b5](https://github.com/chrisgriffin/weather-star/commit/33ac9b56575de1e638d54dd8fc30e5d57d4fd95c))
