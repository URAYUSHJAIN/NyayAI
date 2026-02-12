import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AppAction } from '../types/ui';
import { ProcessedDocument } from '../types/document';

const initialState: AppState = {
    document: {
        file: null,
        s3Key: null,
        uploadProgress: 0,
        status: 'idle',
    },
    results: {
        originalText: null,
        explanation: null,
        translation: null,
        deadlines: [],
        actions: [],
        audioUrl: null,
    },
    ui: {
        language: 'en',
        isAudioPlaying: false,
        error: null,
    },
};

function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'SET_FILE':
            return {
                ...state,
                document: {
                    ...state.document,
                    file: action.payload,
                    status: 'idle',
                },
                ui: {
                    ...state.ui,
                    error: null,
                },
            };

        case 'SET_UPLOAD_PROGRESS':
            return {
                ...state,
                document: {
                    ...state.document,
                    uploadProgress: action.payload,
                },
            };

        case 'SET_STATUS':
            return {
                ...state,
                document: {
                    ...state.document,
                    status: action.payload,
                },
            };

        case 'SET_S3_KEY':
            return {
                ...state,
                document: {
                    ...state.document,
                    s3Key: action.payload,
                },
            };

        case 'SET_RESULTS':
            return {
                ...state,
                results: {
                    ...state.results,
                    originalText: action.payload.originalText,
                    explanation: JSON.stringify(action.payload.explanation),
                    deadlines: action.payload.deadlines,
                    actions: action.payload.actions,
                },
                document: {
                    ...state.document,
                    status: 'complete',
                },
            };

        case 'SET_TRANSLATION':
            return {
                ...state,
                results: {
                    ...state.results,
                    translation: action.payload,
                },
            };

        case 'SET_AUDIO_URL':
            return {
                ...state,
                results: {
                    ...state.results,
                    audioUrl: action.payload,
                },
            };

        case 'SET_LANGUAGE':
            return {
                ...state,
                ui: {
                    ...state.ui,
                    language: action.payload,
                },
            };

        case 'SET_AUDIO_PLAYING':
            return {
                ...state,
                ui: {
                    ...state.ui,
                    isAudioPlaying: action.payload,
                },
            };

        case 'SET_ERROR':
            return {
                ...state,
                ui: {
                    ...state.ui,
                    error: action.payload,
                },
                document: {
                    ...state.document,
                    status: action.payload ? 'error' : state.document.status,
                },
            };

        case 'RESET':
            return initialState;

        default:
            return state;
    }
}

interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}
