type Mediasoup = {
  createWorker: (options: {
    logLevel: 'debug' | 'warn' | 'error';
    rtcMinPort: number;
    rtcMaxPort: number;
  }) => Promise<MediasoupWorker>;
}

type MediasoupWorker = {
  createRouter: (
    options: { mediaCodecs?: typeof DEFAULT_AUDIO_MEDIA_CODECS }
  ) => Promise<MediasoupRouter>;
}

type MediasoupRouter = {
  createWebRtcTransport: (options: {
    listenInfos: Array<{
      protocol: 'udp' | 'tcp';
      ip: string;
      announcedAddress: string;
    }>;
    preferUdp: boolean;
  }) => Promise<MediasoupTransport>;
}

type MediasoupTransport = {
  on: (event: string, handler: Function) => MediasoupTransport;
}


const DEFAULT_AUDIO_MEDIA_CODECS = [
  {
    kind: 'audio' as const,
    mimeType: 'audio/opus',
    clockRate: 48000,
    channels: 2,
    parameters: {
      useinbandfec: 1,
    },
    rtcpFeedback: [{ type: 'transport-cc' }],
  },
];


type CreateLocalMediasoupServerOptions = {
  mediaCodecs?: typeof DEFAULT_AUDIO_MEDIA_CODECS;
  rtcMinPort?: number;
  rtcMaxPort?: number;
  listenIp?: string;
};


export async function createLocalMediasoupServer(
  mediasoup: Mediasoup,
  {
    mediaCodecs = DEFAULT_AUDIO_MEDIA_CODECS,
    rtcMinPort = 40000,
    rtcMaxPort = 40100,
    listenIp = '127.0.0.1',
  }: CreateLocalMediasoupServerOptions = {},
)
{
  const worker = await mediasoup.createWorker({
    logLevel: 'warn',
    rtcMinPort,
    rtcMaxPort,
  });

  const router = await worker.createRouter({ mediaCodecs });

  const transportOptions = {
    listenInfos: [
      { protocol: 'udp' as const, ip: listenIp, announcedAddress: listenIp },
      { protocol: 'tcp' as const, ip: listenIp, announcedAddress: listenIp },
    ],
    preferUdp: true,
  };

  const sendTransport = await router.createWebRtcTransport(transportOptions);
  const recvTransport = await router.createWebRtcTransport(transportOptions);

  return {
    worker,
    router,
    sendTransport,
    recvTransport,
  };
}
