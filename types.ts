
import React from 'react';

export type AppState = 'dashboard' | 'maps' | 'music' | 'phone' | 'settings' | 'messages';

export type AppId = 'music' | 'calendar' | 'weather' | 'messages' | 'phone' | 'home' | 'smart-tyre';

export interface NavigationState {
  destination: string;
  eta: string;
  distance: string;
  nextTurn: string;
}

export interface MusicState {
  title: string;
  artist: string;
  isPlaying: boolean;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface WidgetConfig {
  id: AppId;
  name: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
}
