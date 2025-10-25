import React from 'react';
import { AppMode } from '../types';
import { Icon } from './Icon';

interface CallsViewProps {
  setMode: (mode: AppMode) => void;
}

export const CallsView: React.FC<CallsViewProps> = ({ setMode }) => {
  const headerGradient = 'from-blue-400 to-cyan-500';
  const iconColor = 'text-cyan-400';
  const hoverShadow = 'hover:shadow-cyan-500/20';
  
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 text-center bg-gray-900 text-white">
      <h1 className={`text-4xl font-bold mb-12 bg-clip-text text-transparent bg-gradient-to-r ${headerGradient}`}>
        Make a Call
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
        <button
          onClick={() => setMode(AppMode.VOICE_CALL)}
          className={`bg-gray-800 p-8 rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:bg-gray-700 ${hoverShadow} transform hover:-translate-y-2 flex flex-col items-center`}
        >
          <Icon className={`w-20 h-20 ${iconColor} mb-4`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 9.75v-1.5a6 6 0 0 0-6-6m-6 6a6 6 0 0 0 6-6m-6 6H3.75m16.5 0H20.25m-16.5 0a6 6 0 0 1 6-6m6 6a6 6 0 0 0 6-6" />
          </Icon>
          <h2 className="text-2xl font-semibold">Voice Call</h2>
          <p className="text-gray-400 mt-1">Talk with Askly</p>
        </button>
        <button
          onClick={() => setMode(AppMode.VIDEO_CALL)}
          className={`bg-gray-800 p-8 rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:bg-gray-700 ${hoverShadow} transform hover:-translate-y-2 flex flex-col items-center`}
        >
          <Icon className={`w-20 h-20 ${iconColor} mb-4`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
          </Icon>
          <h2 className="text-2xl font-semibold">Video Call</h2>
          <p className="text-gray-400 mt-1">See and talk with Askly</p>
        </button>
      </div>
    </div>
  );
};
