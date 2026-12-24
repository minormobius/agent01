# The Other Bank

[Listen and mix](https://ances.mino.mobi/#song). Each bar lasts 3.5 seconds. Four bars of 7/8 fit the fourteen seconds between contractions. The recurring D–E–F figure spells Miri’s call, “Come in”. After sixteen bars the phrase returns with a different entrance and guitar pattern. On the third pass the tune drops an octave.

| Bank | What to listen for |
| --- | --- |
| The jaw | A fingerpicked cradle song with a high piano answer. |
| The cuts | Lower piano, more space on the guitar, more reflected sound. |
| The lower sea | Two plucks in most bars, with a long call between them. Entering the current or signalling home asks the whale to answer. |

## Print the music

From `ances/`, run `npm ci` and `npm test`. Use these commands to print a one-minute journey, a minute on the lower sea or just the whale.

```sh
npm run soundtrack -- crossing.wav
npm run soundtrack -- open-water.wav 2 16
npm run soundtrack -- whale.wav suite 16 whale
```

The arguments are the output path, arrangement (`suite` or `0` through `2` in the table’s order), length in bars (1–96) and part (`all`, `piano`, `guitar` or `whale`). The default suite leaves town at 14 seconds, reaches the main channel at 28 and returns to the jaw at 49. It plays 16 bars plus a five-second tail. Individual parts retain their mix levels and align at sample zero. Each file is stereo, 44.1 kHz, 16-bit PCM. Studio’s soft ceiling engages above 0.6, so very loud custom arrangements may differ when summed.

On a phone, choose a bank and set the sliders, then tap **Render mix** and **Save WAV**. This plays through the first sixteen bars for that bank from scratch. The file includes scheduled calls. You can call the whale live during playback without changing the file. A change of bank or level clears the current export. The three levels are stored on this device only, outside the AT Protocol swim record.

## Write another score

1. Edit [song/main.rt](../rattle/song/main.rt). The score runs through the same [Rattle compiler and scalar backend](../rattle/README.md) as the simulation. `piano_pitch` and `guitar_string` return zero for a rest. A sounding guitar note needs an actual string (1 is high E) and a playable MIDI pitch. The two instruments take different velocity units.
2. Run `npm run rattle:song` to compile the score, regenerate the browser module and run the tests. Keep `song.mir.json`, `song.wasm` and `index.html` with the source. The normal build only needs the stored MIR and the Studio files already in the checkout.
3. [perform.js](perform.js) turns a bar into timed notes and writes the 40-byte Studio records to pfstream. Both [the live worker](worker.js) and [the command line](render.mjs) feed the same block renderer. Use `phrase(score, barIndex, scene, pressure)` for the note list. Use `instrument().render(blockCount, { scene, wave, levels })` for interleaved Float32 audio and timed pitch events. Keep the instrument instance between calls to retain ringing strings, reverberation, breath and score position.
4. [whale.js](whale.js) can run separately with `new Whale(score, sampleRate)`. Call `sing(kind, seconds)` with kind 0, 1 or 2, then read one sample at a time with `next(pressure)`. Rattle shapes the pitch, pressure response and harmonic envelope. The host integrates phase, generates the partials and adds seeded breath noise. This voice is imaginary. No whale recordings are used.

## Instruments and credits

The build imports [Studio’s streaming instruments](../../studio/vendor/pfsynth/) and [its signal processing](../../studio/cycle/music.js). John O’Laughlin’s [pfsynth](https://github.com/olaugh/pfsynth) models the piano and guitar strings. Its [MIT notice](../../studio/vendor/pfsynth/LICENSE) ships in the HTML.

The guitar body is a Manuel Contreras, Madrid, 1971. Robert Mores, [measured guitars, g34.wav](https://zenodo.org/records/4604577), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original impulse response is normalized, convolved with the modelled strings and placed in a stereo room. Please carry that credit with recordings that use the guitar.
