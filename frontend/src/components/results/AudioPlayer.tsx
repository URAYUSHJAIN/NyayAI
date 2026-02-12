import React, { useRef, useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { formatDuration } from '../../utils/formatting';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface AudioPlayerProps {
    audioUrl: string | null;
    isGenerating: boolean;
    onGenerate: () => void;
    language: 'en' | 'hi';
}

export function AudioPlayer({
    audioUrl,
    isGenerating,
    onGenerate,
    language,
}: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
        const handleLoadedMetadata = () => setDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [audioUrl]);

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const audio = audioRef.current;
        if (!audio) return;

        const newTime = parseFloat(e.target.value);
        audio.currentTime = newTime;
        setCurrentTime(newTime);
    };

    if (!audioUrl && !isGenerating) {
        return (
            <Card className="animate-slide-up">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-secondary-100 to-primary-100 rounded-lg flex items-center justify-center">
                            <svg
                                className="w-6 h-6 text-secondary-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.828 2.828"
                                />
                            </svg>
                        </div>
                        <div>
                            <h4 className="font-semibold text-neutral-900">Listen to Explanation</h4>
                            <p className="text-sm text-neutral-600">
                                Generate audio in {language === 'en' ? 'English' : 'Hindi'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onGenerate}
                        className="gradient-button"
                        aria-label="Generate audio"
                    >
                        Generate Audio
                    </button>
                </div>
            </Card>
        );
    }

    if (isGenerating) {
        return (
            <Card className="animate-slide-up">
                <div className="flex items-center justify-center py-4">
                    <LoadingSpinner message="Generating audio..." />
                </div>
            </Card>
        );
    }

    return (
        <Card className="animate-slide-up">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-secondary-100 to-primary-100 rounded-lg flex items-center justify-center">
                        <svg
                            className="w-6 h-6 text-secondary-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.828 2.828"
                            />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900">Audio Explanation</h4>
                        <p className="text-sm text-neutral-600">
                            {language === 'en' ? 'English' : 'Hindi'} narration
                        </p>
                    </div>
                </div>

                <audio ref={audioRef} src={audioUrl || undefined} preload="metadata" />

                <div className="flex items-center gap-4">
                    <button
                        onClick={togglePlayPause}
                        className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? (
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M5 4h3v12H5V4zm7 0h3v12h-3V4z" />
                            </svg>
                        ) : (
                            <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                            </svg>
                        )}
                    </button>

                    <div className="flex-1">
                        <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={currentTime}
                            onChange={handleSeek}
                            className="w-full h-2 bg-neutral-200 rounded-full appearance-none cursor-pointer"
                            style={{
                                background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${(currentTime / duration) * 100
                                    }%, #e5e5e5 ${(currentTime / duration) * 100}%, #e5e5e5 100%)`,
                            }}
                        />
                        <div className="flex justify-between text-xs text-neutral-600 mt-1">
                            <span>{formatDuration(Math.floor(currentTime))}</span>
                            <span>{formatDuration(Math.floor(duration))}</span>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
