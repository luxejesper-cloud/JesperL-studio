import React, { useState } from 'react';
import { AppMode, Assistant } from './types';
import { ChatView } from './components/ChatView';
import { VideoCallView } from './components/VideoCallView';
import { VoiceCallView } from './components/VoiceCallView';
import { CallsView } from './components/CallsView';
import { GamesView } from './components/GamesView';
import { Icon } from './components/Icon';
import { CreationHubView } from './components/CreationHubView';
import { ImageGeneratorView } from './components/ImageGeneratorView';
import { VideoGeneratorView } from './components/VideoGeneratorView';
import { AssistantSelectionView } from './components/AssistantSelectionView';
import { HomeView } from './components/HomeView';

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  const activeColor = 'text-blue-500';
  const hoverColor = 'hover:text-blue-400';
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full py-2 transition-colors duration-200 ${
        isActive ? activeColor : `text-gray-500 ${hoverColor}`
      }`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
};

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);
  const [activeAssistant, setActiveAssistant] = useState<Assistant | null>(null);

  const renderContent = () => {
    if (!activeAssistant) {
      return <AssistantSelectionView onSelect={setActiveAssistant} />;
    }
    switch (mode) {
      case AppMode.CHAT:
        return <ChatView activeAssistant={activeAssistant} />;
      case AppMode.CALLS_HOME:
        return <CallsView setMode={setMode} />;
      case AppMode.VIDEO_CALL:
        return <VideoCallView activeAssistant={activeAssistant} endCall={() => setMode(AppMode.HOME)} />;
      case AppMode.VOICE_CALL:
        return <VoiceCallView activeAssistant={activeAssistant} endCall={() => setMode(AppMode.HOME)} />;
      case AppMode.GAMES:
        return <GamesView setMode={setMode} />;
      case AppMode.CREATION_HUB:
        return <CreationHubView setMode={setMode} />;
      case AppMode.IMAGE_GEN:
        return <ImageGeneratorView setMode={setMode} />;
      case AppMode.VIDEO_GEN:
        return <VideoGeneratorView setMode={setMode} />;
      case AppMode.HOME:
      default:
        return <HomeView setMode={setMode} activeAssistant={activeAssistant} onSwitchAssistant={() => setActiveAssistant(null)} />;
    }
  };

  const isCallActive = mode === AppMode.VIDEO_CALL || mode === AppMode.VOICE_CALL;

  return (
    <div className="h-screen w-screen flex flex-col font-sans">
      <main className="flex-grow overflow-hidden">
        {renderContent()}
      </main>

      {activeAssistant && !isCallActive && (
        <nav className="flex justify-around bg-gray-900 border-t border-gray-800">
          <NavItem label="Home" icon={<Icon><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></Icon>} isActive={mode === AppMode.HOME} onClick={() => setMode(AppMode.HOME)} />
          <NavItem label="Chat" icon={<Icon><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0zm4.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0zm4.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.056 3 12s4.03 8.25 9 8.25z" /></Icon>} isActive={mode === AppMode.CHAT} onClick={() => setMode(AppMode.CHAT)} />
          <NavItem label="Calls" icon={<Icon><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></Icon>} isActive={mode === AppMode.CALLS_HOME} onClick={() => setMode(AppMode.CALLS_HOME)} />
          <NavItem label="Create" icon={<Icon><path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9.375 5.375a.75.75 0 0 1-1.125-1.063l.158-.177a.75.75 0 0 1 1.125 1.063l-.158.177Z" /></Icon>} isActive={[AppMode.CREATION_HUB, AppMode.IMAGE_GEN, AppMode.VIDEO_GEN].includes(mode)} onClick={() => setMode(AppMode.CREATION_HUB)} />
          <NavItem label="Games" icon={<Icon><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5a.75.75 0 0 0-.75.75v13.5c0 .414.336.75.75.75h16.5a.75.75 0 0 0 .75-.75V5.25a.75.75 0 0 0-.75-.75H3.75Z" /><path d="M11.25 6v12m-6-7.5h12m-12 4.5h12m-12 0h.008v.008H5.25V15zm.75 0h.008v.008H6v-2.25zm.75 0h.008v.008H6.75V15zm4.5-3.75h.008v.008H11.25v-2.25zm.75 0h.008v.008H12v-2.25zm.75 0h.008v.008H12.75V12zm4.5 3h.008v.008H17.25V15zm.75 0h.008v.008H18v-2.25zm.75 0h.008v.008H18.75V15z" /></Icon>} isActive={mode === AppMode.GAMES} onClick={() => setMode(AppMode.GAMES)} />
        </nav>
      )}
    </div>
  );
};

export default App;
