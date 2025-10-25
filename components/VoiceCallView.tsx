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

export const VoiceCallView: React.FC<{ endCall: () => void; activeAssistant: Assistant; }> = ({ endCall, activeAssistant }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState('Connecting...');
  const [userTranscription, setUserTranscription] = useState('');
  const [modelTranscription, setModelTranscription] = useState('');
  
  const callDuration = useRef(0);
  const callTimer = useRef<number | null>(null);
  const [displayTime, setDisplayTime] = useState('00:00');

  const streamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!isMounted) return;
        streamRef.current = stream;
        
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

        const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        let nextStartTime = 0;
        const sources = new Set<AudioBufferSourceNode>();

        sessionPromiseRef.current = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {
              if (!isMounted) return;
              setStatus('Connected');
              callTimer.current = window.setInterval(() => {
                  callDuration.current++;
                  const minutes = Math.floor(callDuration.current / 60).toString().padStart(2, '0');
                  const seconds = (callDuration.current % 60).toString().padStart(2, '0');
                  setDisplayTime(`${minutes}:${seconds}`);
              }, 1000);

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
                sessionPromiseRef.current?.then((session: any) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContext.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              if (!isMounted) return;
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
              if(message.serverContent?.interrupted){
                for(const source of sources){
                    source.stop();
                }
                sources.clear();
                nextStartTime = 0;
              }
            },
            onerror: (e: ErrorEvent) => {
              console.error('API Error:', e);
              setStatus('Error');
            },
            onclose: () => {
              setStatus('Disconnected');
            },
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
        console.error('Error starting call:', err);
        setStatus('Failed to connect');
      }
    };

    startCall();

    return () => {
      isMounted = false;
      if (callTimer.current) clearInterval(callTimer.current);
      streamRef.current?.getTracks().forEach(track => track.stop());
      sessionPromiseRef.current?.then((session: any) => session.close());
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

  return (
    <div className="bg-gray-900 h-full w-full flex flex-col items-center justify-between p-8 text-white">
      <div className="text-center">
        <div className={`w-32 h-32 bg-gradient-to-br ${activeAssistant.gradient} rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg`}>
          {activeAssistant.avatar}
        </div>
        <h1 className="text-3xl font-bold">{activeAssistant.name}</h1>
        <p className="text-gray-400 mt-2 text-lg">{status} - {displayTime}</p>
      </div>

      <div className="w-full max-w-2xl h-48 bg-black bg-opacity-20 rounded-lg p-4 overflow-y-auto text-lg flex flex-col justify-end">
          <p className="text-gray-400">{modelTranscription}</p>
          <p className="text-white font-semibold">{userTranscription}</p>
      </div>

      <div className="flex items-center space-x-8">
        <button onClick={toggleMute} className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>
          <Icon className="w-8 h-8">
            {isMuted ? 
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l-2.25 2.25M19.5 12l2.25-2.25M12.75 6.036m0 0a5.036 5.036 0 0 1 5.036 5.036m-5.036-5.036a5.036 5.036 0 0 0-5.036 5.036m5.036-5.036H12.75m0 0V4.5m0 1.5V6m0-1.5a2.25 2.25 0 0 0-2.25 2.25v.75m2.25-3-2.25 2.25" /> 
            : 
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 9.75v-1.5a6 6 0 0 0-6-6m-6 6a6 6 0 0 0 6-6m-6 6H3.75m16.5 0H20.25m-16.5 0a6 6 0 0 1 6-6m6 6a6 6 0 0 0 6-6" />
            }
          </Icon>
        </button>
        <button onClick={endCall} className="p-5 bg-red-600 rounded-full hover:bg-red-700 transition-colors">
          <Icon className="w-10 h-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
          </Icon>
        </button>
      </div>
    </div>
  );
};
