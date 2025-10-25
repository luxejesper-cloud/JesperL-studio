import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Icon } from './Icon';
import { AppMode } from '../types';

const loadingMessages = [
  "Warming up the virtual cameras...",
  "Teaching pixels to dance...",
  "Rendering digital starlight...",
  "Assembling scenes frame by frame...",
  "Directing the AI movie...",
  "This can take a few minutes, hang tight!",
];

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result?.toString().split(',')[1];
        if (base64String) {
          resolve(base64String);
        } else {
          reject(new Error('Failed to convert blob to base64'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
};

export const VideoGeneratorView: React.FC<{ setMode: (mode: AppMode) => void }> = ({ setMode }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>(loadingMessages[0]);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<{ base64: string; mimeType: string; url: string } | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const checkApiKey = useCallback(async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const keyStatus = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(keyStatus);
    }
  }, []);

  useEffect(() => {
    checkApiKey();
    return () => {
        if (uploadedImage) {
            URL.revokeObjectURL(uploadedImage.url);
        }
    }
  }, [checkApiKey, uploadedImage]);

  useEffect(() => {
    let interval: number;
    if (isLoading) {
      interval = window.setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = loadingMessages.indexOf(prev);
          return loadingMessages[(currentIndex + 1) % loadingMessages.length];
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await blobToBase64(file);
        const objectUrl = URL.createObjectURL(file);
        setUploadedImage({ base64, mimeType: file.type, url: objectUrl });
        setError(null);
      } catch (err) {
        setError('Failed to read image file.');
        console.error(err);
      }
    }
  };
  
  const generateVideo = async () => {
    if (!prompt.trim() && !uploadedImage) {
      setError('Please enter a prompt or upload an image.');
      return;
    }
    
    await checkApiKey();
    if (!hasApiKey) {
        setError("Please select an API key to generate videos.");
        return;
    }

    setIsLoading(true);
    setVideoUrl(null);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const payload: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio,
        },
      };

      if (uploadedImage) {
        payload.image = {
          imageBytes: uploadedImage.base64,
          mimeType: uploadedImage.mimeType,
        };
      }

      let operation = await ai.models.generateVideos(payload);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        try {
            operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch(e: any) {
            if (e.message.includes("Requested entity was not found.")) {
                setHasApiKey(false);
                setError("Your API key is invalid. Please select a valid key and try again.");
                setIsLoading(false);
                return;
            }
            throw e;
        }
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      } else {
        setError('Video generation failed to produce a valid link.');
      }
    } catch (err: any) {
      console.error(err);
      setError(`An error occurred: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const headerGradient = 'from-blue-400 to-cyan-500';
  const buttonColor = 'bg-blue-600 hover:bg-blue-700';
  const ringColor = 'focus:ring-blue-500';
  const spinnerColor = 'border-blue-400';
  const linkColor = 'text-cyan-400 hover:text-cyan-300';
  
  if (!hasApiKey) { /* ... API key selection view ... */ }

  return (
    <div className="p-4 md:p-8 flex flex-col h-full relative overflow-y-auto">
       <button onClick={() => setMode(AppMode.CREATION_HUB)} className="absolute top-4 left-4 z-20 p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors">
            <Icon className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></Icon>
        </button>
      <h1 className={`text-4xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r ${headerGradient}`}>
        Video Generator
      </h1>
      <div className="w-full max-w-2xl mx-auto flex-grow flex flex-col">
        <div className="flex-grow flex items-center justify-center bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700 mb-4 min-h-[250px] relative">
            {isLoading && (
                <div className="text-center p-4">
                <div className={`w-16 h-16 border-4 border-dashed rounded-full animate-spin mx-auto ${spinnerColor}`}></div>
                <p className="mt-4 text-lg font-semibold">{loadingMessage}</p>
                </div>
            )}
            {error && <p className="text-red-400 text-center p-4">{error}</p>}
            {videoUrl && <video src={videoUrl} controls autoPlay loop className="max-w-full max-h-full rounded-lg" />}
            
            {!isLoading && !videoUrl && uploadedImage && (
                <div className="w-full h-full p-2 flex justify-center items-center">
                    <img src={uploadedImage.url} alt="Uploaded preview" className="max-w-full max-h-full object-contain rounded-md" />
                     <button onClick={() => setUploadedImage(null)} className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 hover:bg-opacity-75 z-10">
                        <Icon className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></Icon>
                    </button>
                </div>
            )}

            {!isLoading && !videoUrl && !uploadedImage && (
                <div className="text-center text-gray-500 p-4">
                    <Icon className="w-24 h-24 mx-auto text-gray-600"><path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" /></Icon>
                    <p>Your generated video will appear here.</p>
                </div>
            )}
        </div>

        <div className="space-y-4">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={uploadedImage ? "Add a prompt to animate your image..." : "e.g., A neon hologram of a cat driving..."}
                className={`w-full p-4 bg-gray-800 border-2 border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent resize-none ${ringColor}`}
                rows={2}
                disabled={isLoading}
            />
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                <button onClick={() => fileInputRef.current?.click()} disabled={isLoading} className="w-full sm:w-auto flex-shrink-0 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center gap-2">
                    <Icon className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z" /></Icon>
                    {uploadedImage ? 'Change Image' : 'Upload Image'}
                </button>

                <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-1">
                    <button onClick={() => setAspectRatio('16:9')} className={`px-3 py-1 rounded-md text-sm ${aspectRatio === '16:9' ? 'bg-blue-600' : 'hover:bg-gray-600'}`}>16:9</button>
                    <button onClick={() => setAspectRatio('9:16')} className={`px-3 py-1 rounded-md text-sm ${aspectRatio === '9:16' ? 'bg-blue-600' : 'hover:bg-gray-600'}`}>9:16</button>
                </div>
                
                <button onClick={generateVideo} disabled={isLoading} className={`w-full sm:flex-grow px-4 py-2 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-semibold ${buttonColor}`}>
                    <Icon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`}>
                    {isLoading ? <path d="M12,4a8,8,0,0,1,7.89,6.7A1.53,1.53,0,0,0,21.38,12h0a1.5,1.5,0,0,0,1.48-1.75,11,11,0,0,0-21.72,0A1.5,1.5,0,0,0,2.62,12h0a1.53,1.53,0,0,0,1.49-1.3A8,8,0,0,1,12,4Z"/> : <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />}
                    </Icon>
                    Generate
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
