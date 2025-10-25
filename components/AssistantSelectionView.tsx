import React from 'react';
import { Assistant, assistants } from '../assistants';

interface AssistantSelectionViewProps {
  onSelect: (assistant: Assistant) => void;
}

const AssistantCard: React.FC<{ assistant: Assistant; onSelect: () => void }> = ({ assistant, onSelect }) => {
    return (
        <div 
            onClick={onSelect}
            className={`bg-gray-800 p-6 rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:bg-gray-700 hover:shadow-cyan-500/20 transform hover:-translate-y-2 flex flex-col items-center text-center`}
        >
            <div className={`w-24 h-24 bg-gradient-to-br ${assistant.gradient} rounded-full mb-4 flex items-center justify-center shadow-lg`}>
                {assistant.avatar}
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">{assistant.name}</h3>
            <p className="text-gray-400">{assistant.description}</p>
        </div>
    );
};

export const AssistantSelectionView: React.FC<AssistantSelectionViewProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 text-center bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-500">
        Choose Your Assistant
      </h1>
      <p className="text-gray-400 max-w-lg mb-12">Select an AI personality to begin your conversation.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
        {assistants.map(assistant => (
            <AssistantCard key={assistant.id} assistant={assistant} onSelect={() => onSelect(assistant)} />
        ))}
      </div>
    </div>
  );
};
