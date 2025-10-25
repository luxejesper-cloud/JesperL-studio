import React from 'react';
import { AppMode } from '../types';
import { Icon } from './Icon';

interface CreationHubViewProps {
  setMode: (mode: AppMode) => void;
}

export const CreationHubView: React.FC<CreationHubViewProps> = ({ setMode }) => {
  const headerGradient = 'from-blue-400 to-cyan-500';
  const iconColor = 'text-cyan-400';
  const hoverShadow = 'hover:shadow-cyan-500/20';
  
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 text-center bg-gray-900 text-white">
      <h1 className={`text-4xl font-bold mb-12 bg-clip-text text-transparent bg-gradient-to-r ${headerGradient}`}>
        Creation Hub
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
        <button
          onClick={() => setMode(AppMode.IMAGE_GEN)}
          className={`bg-gray-800 p-8 rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:bg-gray-700 ${hoverShadow} transform hover:-translate-y-2 flex flex-col items-center`}
        >
          <Icon className={`w-20 h-20 ${iconColor} mb-4`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </Icon>
          <h2 className="text-2xl font-semibold">Image Generator</h2>
          <p className="text-gray-400 mt-1">Create stunning images from text</p>
        </button>
        <button
          onClick={() => setMode(AppMode.VIDEO_GEN)}
          className={`bg-gray-800 p-8 rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:bg-gray-700 ${hoverShadow} transform hover:-translate-y-2 flex flex-col items-center`}
        >
          <Icon className={`w-20 h-20 ${iconColor} mb-4`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
          </Icon>
          <h2 className="text-2xl font-semibold">Video Generator</h2>
          <p className="text-gray-400 mt-1">Bring ideas to life with video</p>
        </button>
      </div>
    </div>
  );
};
