import { useState } from 'react';
import { api, ApiError } from '../services/api';
import { useAppContext } from '../context/AppContext';

export function useAudio() {
  const { state, dispatch } = useAppContext();
  const [isGenerating, setIsGenerating] = useState(false);

  const generateAudio = async (text: string, language: 'en' | 'hi') => {
    setIsGenerating(true);

    try {
      const response = await api.generateAudio({
        text,
        language,
      });

      dispatch({ type: 'SET_AUDIO_URL', payload: response.audioUrl });
      setIsGenerating(false);

      return response.audioUrl;
    } catch (error) {
      setIsGenerating(false);

      if (error instanceof ApiError) {
        console.error('Audio generation failed:', error.message);
      } else {
        console.error('Audio generation failed:', error);
      }

      // Don't set error in global state, just log it
      // Audio failure shouldn't block the user
      return null;
    }
  };

  return {
    audioUrl: state.results.audioUrl,
    isGenerating,
    generateAudio,
  };
}
