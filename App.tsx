
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FullMap from './components/FullMap';
import GeminiAssistant from './components/GeminiAssistant';
import SettingsTray from './components/SettingsTray';
import PairingDialog from './components/PairingDialog';
import { AppState, AppId, NavigationState, MusicState } from './types';

const App: React.FC = () => {
  const [currentApp, setCurrentApp] = useState<AppState>('dashboard');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPairingOpen, setIsPairingOpen] = useState(false);
  const [isPaired, setIsPaired] = useState(true); // Default to true as per current UI, but now stateful
  const [time, setTime] = useState(new Date());
  
  // Centralized Car State
  const [navigation, setNavigation] = useState<NavigationState>({
    destination: 'Infinite Loop',
    eta: '12:45 PM',
    distance: '0.2 mi',
    nextTurn: 'Infinite Loop'
  });

  const [music, setMusic] = useState<MusicState>({
    title: 'Midnight City',
    artist: 'M83',
    isPlaying: true
  });
  
  const [activeWidgets, setActiveWidgets] = useState<AppId[]>(['music', 'calendar', 'weather']);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAssistantAction = (type: string, data: any) => {
    if (type === 'NAVIGATE') {
      setNavigation({
        destination: data.location,
        eta: 'Calculating...',
        distance: '-- mi',
        nextTurn: data.location
      });
      setCurrentApp('maps');
    } else if (type === 'MUSIC') {
      if (data.action === 'play') {
        setMusic(prev => ({ ...prev, isPlaying: true, title: data.query || prev.title }));
      } else if (data.action === 'pause') {
        setMusic(prev => ({ ...prev, isPlaying: false }));
      }
    } else if (type === 'OPEN_APP') {
      setCurrentApp(data.app as AppState);
    }
  };

  const handleMusicAction = (action: 'play' | 'pause' | 'skip-next' | 'skip-prev') => {
    if (action === 'play') setMusic(prev => ({ ...prev, isPlaying: true }));
    else if (action === 'pause') setMusic(prev => ({ ...prev, isPlaying: false }));
    else if (action === 'skip-next' || action === 'skip-prev') {
      // Simple mock for track skipping
      const tracks = ['Midnight City', 'Starboy', 'Blinding Lights', 'The Less I Know The Better'];
      const currentIndex = tracks.indexOf(music.title);
      let nextIndex = action === 'skip-next' ? currentIndex + 1 : currentIndex - 1;
      if (nextIndex >= tracks.length) nextIndex = 0;
      if (nextIndex < 0) nextIndex = tracks.length - 1;
      
      setMusic(prev => ({ 
        ...prev, 
        title: tracks[nextIndex],
        artist: tracks[nextIndex] === 'Midnight City' ? 'M83' : 'Various Artists',
        isPlaying: true 
      }));
    }
  };

  const renderContent = () => {
    switch (currentApp) {
      case 'dashboard':
        return (
          <Dashboard 
            onAppClick={setCurrentApp} 
            activeWidgets={activeWidgets} 
            navigation={navigation}
            music={music}
            onMusicAction={handleMusicAction}
          />
        );
      case 'maps':
        return <FullMap navigation={navigation} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-2xl font-semibold bg-gray-900/50 backdrop-blur-xl">
            <div className="w-24 h-24 rounded-3xl bg-white/10 flex items-center justify-center mb-4">
               <span className="text-4xl">📱</span>
            </div>
            {currentApp.charAt(0).toUpperCase() + currentApp.slice(1)} App View
            <button 
              onClick={() => setCurrentApp('dashboard')}
              className="mt-8 px-6 py-3 glass rounded-full text-lg font-medium hover:bg-white/20 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="relative h-screen w-screen bg-black flex overflow-hidden select-none">
      <Sidebar 
        currentApp={currentApp} 
        setCurrentApp={setCurrentApp} 
        time={time}
        isPaired={isPaired}
        onAssistantToggle={() => setIsAssistantOpen(true)}
        onSettingsToggle={() => setIsSettingsOpen(true)}
        onPairingClick={() => setIsPairingOpen(true)}
      />

      <main className="flex-1 h-full relative">
        {renderContent()}
      </main>

      {isSettingsOpen && (
        <SettingsTray 
          activeWidgets={activeWidgets} 
          onUpdate={setActiveWidgets} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}

      {isAssistantOpen && (
        <GeminiAssistant 
          onClose={() => setIsAssistantOpen(false)} 
          onActionTriggered={handleAssistantAction}
        />
      )}

      {isPairingOpen && (
        <PairingDialog 
          onClose={() => setIsPairingOpen(false)} 
          onSuccess={() => setIsPaired(true)}
        />
      )}

      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600 rounded-full blur-[150px]" />
      </div>
    </div>
  );
};

export default App;
