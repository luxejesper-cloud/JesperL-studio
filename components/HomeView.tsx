import React from 'react';
import { AppMode, Assistant } from '../types';
import { Icon } from './Icon';

interface HomeViewProps {
    setMode: (mode: AppMode) => void;
    activeAssistant: Assistant;
    onSwitchAssistant: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ setMode, activeAssistant, onSwitchAssistant }) => {
    const shadow = 'shadow-blue-500/20';
    const iconColor = 'text-blue-400';

    return (
      <div className="flex flex-col h-full p-4 text-center">
        <div className="absolute top-4 right-4">
             <button
                onClick={onSwitchAssistant}
                className="p-3 bg-gray-800 rounded-lg text-left hover:bg-gray-700 transition-colors flex items-center space-x-2 text-sm"
            >
                <Icon className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" /></Icon>
                <span>Switch Assistant</span>
            </button>
        </div>
        <div className="flex-grow flex flex-col items-center justify-center">
            <div className={`w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br ${activeAssistant.gradient} rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl ${shadow}`}>
              {activeAssistant.avatar}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">Welcome to {activeAssistant.name}</h2>
            <p className="text-gray-400 max-w-md mb-8">
              {activeAssistant.longDescription}
            </p>
            <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
            <button
                onClick={() => setMode(AppMode.CHAT)}
                className="p-4 bg-gray-800 rounded-lg text-left hover:bg-gray-700 transition-colors flex items-center space-x-3"
            >
                <Icon className={`w-8 h-8 ${iconColor}`}>
                <path d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM4.067 14.65A7.501 7.501 0 0012 19.5a7.501 7.501 0 007.933-4.85c-.172.034-.349.05-.533.05h-14.8c-.184 0-.361-.016-.533-.05z" clipRule="evenodd" />
                </Icon>
                <div>
                    <h3 className="font-semibold">Start Chatting</h3>
                    <p className="text-sm text-gray-400">Have a conversation</p>
                </div>
            </button>
            </div>
        </div>
         <div className="pb-4">
          <p className="text-sm text-gray-500">
            Developed by JesperL, a talented young AI developer.
          </p>
        </div>
      </div>
    );
};
