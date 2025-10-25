import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { Icon } from './Icon';
import { Assistant } from '../types';

// Audio Encoding/Decoding functions
const decode = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const encode = (bytes: Uint8Array): string => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


export const VideoCallView: React.FC<{ endCall: () => void; activeAssistant: Assistant; }> = ({ endCall, activeAssistant }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [userTranscription, setUserTranscription] = useState('');
  const [modelTranscription, setModelTranscription] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<any>(null);
  
  const houseImageUrl = 'https://images.unsplash.com/photo-1565538815242-1937a5ce8995?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';

  useEffect(() => {
    let isMounted = true;
    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!isMounted) return;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

        const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        let nextStartTime = 0;
        const sources = new Set<AudioBufferSourceNode>();

        sessionPromiseRef.current = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {
              const source = inputAudioContext.createMediaStreamSource(stream);
              const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
              scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                 const l = inputData.length;
                const int16 = new Int16Array(l);
                for (let i = 0; i < l; i++) {
                  int16[i] = inputData[i] * 32768;
                }
                const pcmBlob: Blob = {
                  data: encode(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                };
                sessionPromiseRef.current?.then((session:any) => session.sendRealtimeInput({ media: pcmBlob }));
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContext.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
               if (message.serverContent?.inputTranscription) {
                setUserTranscription(prev => prev + message.serverContent.inputTranscription.text);
              }
              if (message.serverContent?.outputTranscription) {
                setModelTranscription(prev => prev + message.serverContent.outputTranscription.text);
              }
               if (message.serverContent?.turnComplete) {
                setUserTranscription('');
              }
              const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
              if (base64Audio) {
                 setModelTranscription('');
                 const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                 nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                 const source = outputAudioContext.createBufferSource();
                 source.buffer = audioBuffer;
                 source.connect(outputAudioContext.destination);
                 source.start(nextStartTime);
                 nextStartTime += audioBuffer.duration;
                 sources.add(source);
                 source.onended = () => sources.delete(source);
              }
            },
            onerror: (e) => console.error('API Error:', e),
            onclose: () => console.log('Connection closed'),
          },
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: activeAssistant.voiceName } } },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: activeAssistant.systemInstruction,
          },
        });
      } catch (err) {
        console.error('Error starting video call:', err);
      }
    };
    startCall();

    return () => {
      isMounted = false;
      streamRef.current?.getTracks().forEach(track => track.stop());
      sessionPromiseRef.current?.then((session:any) => session.close());
    };
  }, [activeAssistant]);
  
  const toggleMute = () => {
    if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach(track => {
            track.enabled = !track.enabled;
            setIsMuted(!track.enabled);
        });
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
        streamRef.current.getVideoTracks().forEach(track => {
            track.enabled = !track.enabled;
            setIsVideoOff(!track.enabled);
        });
    }
  };

  const backgroundStyle = activeAssistant.id === 'askly' 
    ? { backgroundImage: `url('${houseImageUrl}')` } 
    : {};

  const backgroundClass = activeAssistant.id === 'askly' 
    ? 'bg-cover bg-center'
    : `bg-gradient-to-br ${activeAssistant.gradient}`;

  return (
    <div
      className={`relative h-full w-full text-white ${backgroundClass}`}
      style={backgroundStyle}
    >
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      
      {/* User Video */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute top-4 right-4 w-1/4 max-w-[200px] rounded-lg shadow-lg border-2 border-gray-700 transition-opacity z-20 ${isVideoOff ? 'opacity-0' : 'opacity-100'}`}
      ></video>
      <div className={`absolute top-4 right-4 w-1/4 max-w-[200px] h-auto aspect-[3/4] rounded-lg shadow-lg border-2 border-gray-700 bg-gray-800 flex items-center justify-center transition-opacity z-10 ${isVideoOff ? 'opacity-100' : 'opacity-0'}`}>
        <Icon className="w-12 h-12 text-gray-500"><path d="M12 11.25a3.375 3.375 0 100 6.75 3.375 3.375 0 000-6.75zM12.75 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" /></Icon>
      </div>

      {/* User Transcription */}
       <div className="absolute top-4 left-4 p-4 max-w-sm z-10">
            <p className="text-left text-white font-semibold text-lg drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{userTranscription}</p>
        </div>
        
      {/* Model Transcription */}
      <div className="absolute bottom-24 left-0 right-0 px-4 z-10 pointer-events-none">
        <p className="text-center text-white text-xl font-semibold drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            {modelTranscription}
        </p>
      </div>

      {/* Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center space-x-4 bg-black bg-opacity-50 p-3 rounded-full z-10">
         <button onClick={toggleMute} className={`p-3 rounded-full transition-colors ${isMuted ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>
          <Icon className="w-6 h-6">{isMuted ? <path d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l-2.25 2.25M19.5 12l2.25-2.25M12.75 6.036m0 0a5.036 5.036 0 0 1 5.036 5.036m-5.036-5.036a5.036 5.036 0 0 0-5.036 5.036m5.036-5.036H12.75m0 0V4.5m0 1.5V6m0-1.5a2.25 2.25 0 0 0-2.25 2.25v.75m2.25-3-2.25 2.25" /> : <path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 9.75v-1.5a6 6 0 0 0-6-6m-6 6a6 6 0 0 0 6-6m-6 6H3.75m16.5 0H20.25m-16.5 0a6 6 0 0 1 6-6m6 6a6 6 0 0 0 6-6" />}</Icon>
        </button>
         <button onClick={toggleVideo} className={`p-3 rounded-full transition-colors ${isVideoOff ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>
          <Icon className="w-6 h-6">{isVideoOff ? <path d="m15.75 10.5-3.75-3.75m0 0-3.75 3.75m3.75-3.75V15m-4.5 3.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" /> : <path d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />}</Icon>
        </button>
        <button onClick={endCall} className="p-4 bg-red-600 rounded-full hover:bg-red-700 transition-colors">
          <Icon className="w-8 h-8"><path d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></Icon>
        </button>
      </div>
    </div>
  );
};
