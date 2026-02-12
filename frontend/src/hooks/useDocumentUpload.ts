import { useState } from 'react';
import { api, ApiError } from '../services/api';
import { useAppContext } from '../context/AppContext';

export function useDocumentUpload() {
  const { state, dispatch } = useAppContext();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (file: File) => {
    dispatch({ type: 'SET_FILE', payload: file });
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const handleUpload = async () => {
    if (!state.document.file) {
      dispatch({ type: 'SET_ERROR', payload: 'No file selected' });
      return null;
    }

    setIsUploading(true);
    dispatch({ type: 'SET_STATUS', payload: 'uploading' });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Step 1: Get presigned URL
      const presignedResponse = await api.uploadPresigned({
        fileName: state.document.file.name,
        fileType: state.document.file.type,
        fileSize: state.document.file.size,
      });

      // Step 2: Upload to S3 with progress tracking
      await api.uploadToS3(
        presignedResponse.uploadUrl,
        state.document.file,
        (progress) => {
          dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: progress });
        }
      );

      // Step 3: Store S3 key
      dispatch({ type: 'SET_S3_KEY', payload: presignedResponse.s3Key });

      setIsUploading(false);
      return presignedResponse.s3Key;
    } catch (error) {
      setIsUploading(false);
      dispatch({ type: 'SET_STATUS', payload: 'error' });

      if (error instanceof ApiError) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: 'Failed to upload document. Please try again.',
        });
      }

      return null;
    }
  };

  const handleRemoveFile = () => {
    dispatch({ type: 'RESET' });
  };

  return {
    file: state.document.file,
    uploadProgress: state.document.uploadProgress,
    isUploading,
    handleFileSelect,
    handleUpload,
    handleRemoveFile,
  };
}
