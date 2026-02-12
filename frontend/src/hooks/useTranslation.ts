import { useState } from 'react';
import { api, ApiError } from '../services/api';
import { useAppContext } from '../context/AppContext';

export function useTranslation() {
  const { state, dispatch } = useAppContext();
  const [isTranslating, setIsTranslating] = useState(false);

  const translateToHindi = async (text: string, documentId: string) => {
    if (state.results.translation) {
      // Already translated, just toggle language
      dispatch({ type: 'SET_LANGUAGE', payload: 'hi' });
      return;
    }

    setIsTranslating(true);

    try {
      const response = await api.translateText({
        documentId,
        text,
      });

      dispatch({ type: 'SET_TRANSLATION', payload: response.translatedText });
      dispatch({ type: 'SET_LANGUAGE', payload: 'hi' });

      setIsTranslating(false);
    } catch (error) {
      setIsTranslating(false);

      if (error instanceof ApiError) {
        console.error('Translation failed:', error.message);
      } else {
        console.error('Translation failed:', error);
      }

      // Don't set error in global state, just log it
      // Translation failure shouldn't block the user
    }
  };

  const toggleLanguage = () => {
    const newLanguage = state.ui.language === 'en' ? 'hi' : 'en';
    dispatch({ type: 'SET_LANGUAGE', payload: newLanguage });
  };

  return {
    language: state.ui.language,
    translation: state.results.translation,
    isTranslating,
    translateToHindi,
    toggleLanguage,
  };
}
