---
marp: true
theme: default
paginate: true
class: invert
style: |
  section {
    background: #0B1020;
    color: #F4F7FF;
    font-family: Aptos, Inter, system-ui, sans-serif;
  }
  h1 { color: #F4F7FF; font-size: 2.2em; }
  h2 { color: #4FE3C1; }
  strong { color: #51A7FF; }
  code { background: #050A16; color: #CFE3FF; }
  pre { background: #050A16; border: 1px solid #263454; border-radius: 10px; }
  table { font-size: 0.75em; }
  blockquote { border-left: 4px solid #FFB86B; color: #CFE3FF; }
---

# mediasoup-client-wrtc

**Running mediasoup-client from Node.js for headless WebRTC integration
testing**

WebRTC.ventures monthly tech share Jesús Leganés-Combarro

> Teladoc needs Node.js-based integration tests for media-node: WebSocket
> signaling, synthetic participants, produce/consume flows and CI-friendly
> validation.

---

## The testing gap

`mediasoup-client` is normally used from browsers. But media-node tests need
clients that can run headlessly from Node.js.

```mermaid
flowchart LR
  Browser[Browser client\nreal WebRTC APIs] --> MN[media-node\nroom + signaling]
  Test[Node test suite\nVitest / CI / Docker] --> Missing{Missing bridge\nWebRTC APIs in Node}
  Missing --> MN
```

**Without a Node WebRTC client** We can test WebSocket contracts, but not the
full WebRTC transport lifecycle from the client side.

**With a synthetic Node participant** We can create send/recv transports,
produce audio, consume media, validate frames and run the same scenario against
external media-node instances.

---

## The handler: browser WebRTC shape, Node runtime

`mediasoup-client` already abstracts browser differences through handlers.
`mediasoup-client-wrtc` plugs a `wrtc`-compatible runtime into that same model.

```mermaid
flowchart LR
  Device[Device\nmediasoup-client API] --> Handler[handlerFactory\nWrtcHandler.createFactory]
  Handler --> WRTC[@roamhq/wrtc\nRTCPeerConnection\nMediaStream]
  WRTC --> MS[mediasoup\nWebRtcTransport\nProducer / Consumer]
```

```ts
import { Device } from "mediasoup-client";
import WrtcHandler from "mediasoup-client-wrtc";

const handlerFactory = WrtcHandler.createFactory(wrtc);
const device = new Device({ handlerFactory });

await device.load({ routerRtpCapabilities });
```

---

## What works today

Progressive examples and testing helpers:

| Example                                      | What it proves                                                                      |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `01-load-device.ts`                          | Boots `Device` in Node, detects RTP capabilities, checks `canProduce()`             |
| `02-produce-consume-audio-mock.ts`           | Fake signaling, real client-side transport lifecycle, synthetic audio track         |
| `03-produce-consume-audio-real-mediasoup.ts` | Local Worker + Router, real WebRtcTransports, Producer → Consumer → frames received |

Helpers exported from `/testing`:

```ts
createWrtcDevicePair;
attachTransportConnectHandler;
createSyntheticAudioTrack;
createAudioSink;
createLocalMediasoupServer;
cleanupMediaActions;
runMainTask;
```

---

## Why it matters

```mermaid
flowchart LR
  Vitest[Vitest\nintegration suite] --> Participants[Node participants\nsynthetic sender / receiver]
  Participants --> MediaNode[media-node\nreal WebSocket signaling]
  MediaNode --> Path[media path\nproduce / consume\nassert behavior]
```

**For Teladoc** Integration tests can target local, Docker, staging or CI
environments without browsers or fake UIs.

**For WebRTC.ventures** Reusable test tooling for mediasoup projects: bots,
synthetic participants, media smoke tests and protocol regression checks.

**For the ecosystem** A small open-source package that fills a real gap: using
`mediasoup-client` from Node.js applications and automated tests.

---

## Next: turn the PoC into leverage

1. **media-node integration** Use the real WebSocket signaling protocol and
   target a running media-node from env config.

2. **Vitest suite** Separate unit and integration tests, keep `.ts` sources
   only, split helpers from `describe()` / `it()`.

3. **publishable package** Keep `mediasoup-client-wrtc` generic: handler in root
   export, optional `/testing` helpers for examples.

4. **blog + forum** Write the article once the integration lands, then share on
   company blog, personal blog and mediasoup forum.

```text
mediasoup-client-wrtc
  .        -> WrtcHandler
  ./testing -> helpers for examples + Vitest
```
