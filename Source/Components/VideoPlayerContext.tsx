import React, { createContext, useContext, useMemo, useState } from 'react';

export type VideoPlayerState = 'closed' | 'dialog' | 'fullscreen' | 'minimized';

type VideoPlayerContextValue = {
  videoUri: string | null;
  title: string | null;
  playerState: VideoPlayerState;
  openVideo: (uri: string, title?: string) => void;
  closeVideo: () => void;
  setPlayerState: (state: VideoPlayerState) => void;
};

const VideoPlayerContext = createContext<VideoPlayerContextValue | undefined>(
  undefined,
);

export function VideoPlayerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [playerState, setPlayerState] = useState<VideoPlayerState>('closed');

  const value = useMemo<VideoPlayerContextValue>(
    () => ({
      videoUri,
      title,
      playerState,
      openVideo: (uri, nextTitle) => {
        setVideoUri(uri);
        setTitle(nextTitle ?? null);
        setPlayerState('dialog');
      },
      closeVideo: () => {
        setVideoUri(null);
        setTitle(null);
        setPlayerState('closed');
      },
      setPlayerState,
    }),
    [playerState, title, videoUri],
  );

  return (
    <VideoPlayerContext.Provider value={value}>
      {children}
    </VideoPlayerContext.Provider>
  );
}

export function useVideoPlayer(): VideoPlayerContextValue {
  const context = useContext(VideoPlayerContext);

  if (!context) {
    throw new Error('useVideoPlayer must be used within a VideoPlayerProvider');
  }

  return context;
}
