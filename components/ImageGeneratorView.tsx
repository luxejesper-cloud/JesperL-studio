import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Icon } from './Icon';
import { AppMode } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const ImageGeneratorView: React.FC<{ setMode: (mode: AppMode) => void }> = ({ setMode }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setImageUrl(null);
    setError(null);
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        setImageUrl(`data:image/jpeg;base64,${base64ImageBytes}`);
      } else {
        setError('Image generation failed. Please try again.');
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

  return (
    <div className="p-4 md:p-8 flex flex-col h-full relative">
       <button onClick={() => setMode(AppMode.CREATION_HUB)} className="absolute top-4 left-4 z-10 p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors">
            <Icon className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></Icon>
        </button>
      <h1 className={`text-4xl font-bold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r ${headerGradient}`}>
        Image Generator
      </h1>
      <div className="w-full max-w-2xl mx-auto flex-grow flex flex-col">
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generateImage()}
            placeholder="e.g., A photorealistic image of a cat wearing sunglasses"
            className={`w-full p-4 pr-20 bg-gray-800 border-2 border-gray-700 rounded-lg focus:outline-none focus:ring-2 border-transparent ${ringColor}`}
            disabled={isLoading}
          />
          <button
            onClick={generateImage}
            disabled={isLoading}
            className={`absolute top-1/2 right-3 transform -translate-y-1/2 px-4 py-2 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors ${buttonColor}`}
          >
             <Icon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`}>
               {isLoading ? 
                <path d="M12,4a8,8,0,0,1,7.89,6.7A1.53,1.53,0,0,0,21.38,12h0a1.5,1.5,0,0,0,1.48-1.75,11,11,0,0,0-21.72,0A1.5,1.5,0,0,0,2.62,12h0a1.53,1.53,0,0,0,1.49-1.3A8,8,0,0,1,12,4Z"/>
                :
                <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
               }
            </Icon>
          </button>
        </div>
        <div className="mt-8 flex-grow flex items-center justify-center bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700">
          {isLoading && (
            <div className="text-center p-4">
              <div className={`w-16 h-16 border-4 border-dashed rounded-full animate-spin mx-auto ${spinnerColor}`}></div>
              <p className="mt-4 text-lg">Generating...</p>
            </div>
          )}
          {error && <p className="text-red-400 text-center p-4">{error}</p>}
          {imageUrl && (
            <img src={imageUrl} alt={prompt} className="max-w-full max-h-full rounded-lg object-contain" />
          )}
          {!isLoading && !error && !imageUrl && (
             <div className="text-center text-gray-500 p-4">
              <Icon className="w-24 h-24 mx-auto text-gray-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </Icon>
              <p>Your generated image will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
