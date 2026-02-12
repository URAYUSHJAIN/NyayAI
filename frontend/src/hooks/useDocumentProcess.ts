import { useState } from 'react';
import { api, ApiError } from '../services/api';
import { useAppContext } from '../context/AppContext';

export function useDocumentProcess() {
  const { state, dispatch } = useAppContext();
  const [isProcessing, setIsProcessing] = useState(false);

  const processDocument = async (s3Key: string) => {
    setIsProcessing(true);
    dispatch({ type: 'SET_STATUS', payload: 'processing' });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await api.processDocument({ s3Key });

      dispatch({ type: 'SET_RESULTS', payload: response });
      setIsProcessing(false);

      return response;
    } catch (error) {
      setIsProcessing(false);
      dispatch({ type: 'SET_STATUS', payload: 'error' });

      if (error instanceof ApiError) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: 'Failed to process document. Please try again.',
        });
      }

      return null;
    }
  };

  return {
    isProcessing,
    processDocument,
    results: state.results,
    status: state.document.status,
  };
}
