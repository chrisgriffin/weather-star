# Changelog

Entries start with the first release; `release-pr.yml` writes each one from
the Conventional Commits since the previous tag.

## 0.1.0 (2026-12-11)

### Features

* add the app shell and publish it beside the Storybook ([e18596c](https://github.com/chrisgriffin/weather-star/commit/e18596cdc180738340cc6a3039f295583d0be2ce))
* **app:** load current conditions from api.weather.gov ([ed5a4eb](https://github.com/chrisgriffin/weather-star/commit/ed5a4ebbaecdd54eb9f37b86dc36e3391bb57465))
* **app:** show Current Conditions in the broadcast frame, scaled to the window ([61d3fa7](https://github.com/chrisgriffin/weather-star/commit/61d3fa7358838456ba34a3f75db7603cd5e835a3))
* **components:** add BroadcastFrame, the frame every forecast screen shares ([20a5767](https://github.com/chrisgriffin/weather-star/commit/20a576766823166f6ab466ef68b86b1b9bb667d8))
* start from a design system made by the create command ([dfe7498](https://github.com/chrisgriffin/weather-star/commit/dfe749823a991578bf1ae023399dabcbb8fdd964)), closes [#1](https://github.com/chrisgriffin/weather-star/issues/1)
* **tokens:** add the broadcast palette and the VT323 pixel font ([20b747b](https://github.com/chrisgriffin/weather-star/commit/20b747ba65c693015b7662fb4249c354029b1676))

### Bug Fixes

* **app:** fall back to the default when the location prompt goes unanswered ([83bcf96](https://github.com/chrisgriffin/weather-star/commit/83bcf96702fd0d3db51b208a7fa36c528041b8b6))
* **app:** report a location that cannot be found instead of loading forever ([3814867](https://github.com/chrisgriffin/weather-star/commit/3814867403984c57fd62255120b34f3beaae64b6))
* **app:** try the next station when the nearest is offline, and tell no sky from a clear one ([bd7e66e](https://github.com/chrisgriffin/weather-star/commit/bd7e66e46eb302267c5be4f174458f0948f540dc))
* **ci:** grant the evaluator gate checks: read ([05b43c7](https://github.com/chrisgriffin/weather-star/commit/05b43c74e5f81c6ef14fcb5969c2b0730d3fed11))
* **ci:** hold the Release PR stub to RELEASE_PR_TOKEN ([b26f8d0](https://github.com/chrisgriffin/weather-star/commit/b26f8d03872841fa870329bfb64afe2af66a020f))
* **ci:** test the fleet stubs and name them in CLAUDE.md ([ec00d1b](https://github.com/chrisgriffin/weather-star/commit/ec00d1babb7fedda8c403851c1c525038c5696e0))
* **ci:** the gate stub names the gate job's five grants ([e93fb6e](https://github.com/chrisgriffin/weather-star/commit/e93fb6ec5f88186b01a56db4387f75db7a05d65f))
* **deps:** clear the high and critical npm advisories ([5048e81](https://github.com/chrisgriffin/weather-star/commit/5048e810232eb63ed3e7e440e5d50667a57d036d))
* **deps:** keep the lock entry npm ci on Node 22 needs ([c8e5eea](https://github.com/chrisgriffin/weather-star/commit/c8e5eeabc9730de87b98c16eec341683847efe03))
* **deps:** override minimatch 10.x to 11.0.10 so Dependabot's security update can pass ([e8b6513](https://github.com/chrisgriffin/weather-star/commit/e8b651349786ebfefb4ce01422dcf604b0eea520))
* **deps:** override the Storybook docgen plugin's glob to ^14.0.6 ([c3996b1](https://github.com/chrisgriffin/weather-star/commit/c3996b1823c4d5e5452c8d91c9de0dea494bff2f))
* **deps:** restore the yaml-to-momoa lock entry npm 11 dropped ([3cb1914](https://github.com/chrisgriffin/weather-star/commit/3cb1914606213a9e8be5289110b56a80c8fed459))
* **test:** name the two minimatch ^10 dependents left after [#32](https://github.com/chrisgriffin/weather-star/issues/32) ([b528843](https://github.com/chrisgriffin/weather-star/commit/b5288439528dc4ea45fe39701627d27344670d56))

### Documentation

* **claude:** take the fleet's shared CLAUDE.md shape ([3222389](https://github.com/chrisgriffin/weather-star/commit/3222389acaee4c2b1373eee4928667dbbead840d))
* describe the Current Conditions screen, its data and the frame ([b0e642e](https://github.com/chrisgriffin/weather-star/commit/b0e642e347712426c1e9e3df4cde22349b7913ae))
* name issue-filing.md where CLAUDE.md pointed at the retired conventions doc ([8a2f466](https://github.com/chrisgriffin/weather-star/commit/8a2f466258d5f9ea86f08b84440841c4607a65cd))
* **releasing:** say when a missing RELEASE_PR_TOKEN fails the run ([07722f7](https://github.com/chrisgriffin/weather-star/commit/07722f79df371a2bdbd17ce7947cf9186b8bad3b))
* **spec:** add the app shell and publish it beside the Storybook ([1daeafd](https://github.com/chrisgriffin/weather-star/commit/1daeafd0fb7f54d588321f2e375e5d300d7d8445))
* **spec:** carry the Runnable line's result in its exit code ([41b478c](https://github.com/chrisgriffin/weather-star/commit/41b478c300c44d4a31a2cea9d6902008b01a704e))
* **spec:** correct the advisory spec's diff criterion and cross-spawn range ([1abacf0](https://github.com/chrisgriffin/weather-star/commit/1abacf028048f41694bc42aa686abbeb8f97a26a))
* **spec:** fleet stubs ([#13](https://github.com/chrisgriffin/weather-star/issues/13)) ([91908df](https://github.com/chrisgriffin/weather-star/commit/91908df256922f35979577f815c8b9e3392361da))
* **spec:** give the owner every CLAUDE.md in CODEOWNERS ([5f04f7d](https://github.com/chrisgriffin/weather-star/commit/5f04f7dbb82bd8bb9e59e8d9dbb84d29a412e900))
* **spec:** join each Markdown paragraph onto one line ([cb7bb93](https://github.com/chrisgriffin/weather-star/commit/cb7bb93139bcd7976d12bb64147374095c298544))
* **spec:** narrow CODEOWNERS to the paths that wait for the owner ([b86b0a6](https://github.com/chrisgriffin/weather-star/commit/b86b0a6d303472f13cd6b52ce4ee5f1e06e57080))
* **spec:** Release PR failure on develop ([#16](https://github.com/chrisgriffin/weather-star/issues/16)) ([5403376](https://github.com/chrisgriffin/weather-star/commit/54033763b9f5b6a314e3f797fee457ceaef66c4b))
* **spec:** spec the broadcast frame and the Current Conditions screen ([#43](https://github.com/chrisgriffin/weather-star/issues/43)) ([06265ab](https://github.com/chrisgriffin/weather-star/commit/06265ab7da263409bb77cbafa3f8532e5ba37813))
* **spec:** weather-star installs with no high or critical npm advisory ([a8fe8f2](https://github.com/chrisgriffin/weather-star/commit/a8fe8f20d6f3c9d2b604d365d3a021f290d73729))
* **test:** name v1.1.0 as the first config with proseWrap never ([3d7c143](https://github.com/chrisgriffin/weather-star/commit/3d7c14363e9d024c930676548d360f8a7de174cc))
