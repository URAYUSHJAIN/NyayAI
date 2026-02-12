import { useEffect, lazy, Suspense } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Container } from './components/layout/Container';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { UploadZone } from './components/upload/UploadZone';
import { FilePreview } from './components/upload/FilePreview';
import { UploadProgress } from './components/upload/UploadProgress';
import { ErrorMessage } from './components/common/ErrorMessage';
import { Button } from './components/common/Button';
import { useDocumentUpload } from './hooks/useDocumentUpload';
import { useDocumentProcess } from './hooks/useDocumentProcess';
import { useTranslation } from './hooks/useTranslation';
import { useAudio } from './hooks/useAudio';

// Lazy load heavy components
const Hero = lazy(() => import('./components/home/Hero').then(m => ({ default: m.Hero })));
const Features = lazy(() => import('./components/home/Features').then(m => ({ default: m.Features })));
const HowItWorks = lazy(() => import('./components/home/HowItWorks').then(m => ({ default: m.HowItWorks })));
const Stats = lazy(() => import('./components/home/Stats').then(m => ({ default: m.Stats })));
const ExplanationCard = lazy(() => import('./components/results/ExplanationCard').then(m => ({ default: m.ExplanationCard })));
const DeadlinesList = lazy(() => import('./components/results/DeadlinesList').then(m => ({ default: m.DeadlinesList })));
const ActionsList = lazy(() => import('./components/results/ActionsList').then(m => ({ default: m.ActionsList })));
const LanguageToggle = lazy(() => import('./components/results/LanguageToggle').then(m => ({ default: m.LanguageToggle })));
const AudioPlayer = lazy(() => import('./components/results/AudioPlayer').then(m => ({ default: m.AudioPlayer })));

function AppContent() {
    const { state, dispatch } = useAppContext();
    const {
        file,
        uploadProgress,
        isUploading,
        handleFileSelect,
        handleUpload,
        handleRemoveFile,
    } = useDocumentUpload();

    const { isProcessing, processDocument, results } = useDocumentProcess();

    const { language, translation, isTranslating, translateToHindi, toggleLanguage } =
        useTranslation();

    const { audioUrl, isGenerating, generateAudio } = useAudio();

    // Auto-process after upload
    useEffect(() => {
        if (state.document.s3Key && state.document.status === 'uploading') {
            processDocument(state.document.s3Key);
        }
    }, [state.document.s3Key, state.document.status, processDocument]);

    const handleUploadClick = async () => {
        const s3Key = await handleUpload();
        if (s3Key) {
            // Processing will be triggered by useEffect
        }
    };

    const handleTranslateClick = () => {
        if (language === 'en' && results.explanation) {
            const explanation = JSON.parse(results.explanation);
            const textToTranslate = `${explanation.summary}\n\n${explanation.sections
                .map((s: any) => `${s.title}\n${s.content}`)
                .join('\n\n')}`;
            translateToHindi(textToTranslate, 'doc-id');
        } else {
            toggleLanguage();
        }
    };

    const handleGenerateAudio = () => {
        const textToConvert =
            language === 'hi' && translation
                ? translation
                : results.explanation
                    ? JSON.parse(results.explanation).summary
                    : '';

        if (textToConvert) {
            generateAudio(textToConvert, language);
        }
    };

    const handleRetry = () => {
        dispatch({ type: 'RESET' });
    };

    const isComplete = state.document.status === 'complete';
    const showLanding = state.document.status === 'idle' && !file;
    const showUpload = !file || state.document.status === 'idle';
    const showProgress = isUploading || isProcessing;

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            <main className="flex-1">
                {/* Landing Page */}
                {showLanding && (
                    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><LoadingSpinner size="lg" /></div>}>
                        <Hero />
                        <Features />
                        <HowItWorks />
                        <Stats />
                    </Suspense>
                )}

                {/* Upload & Results Section */}
                <Container>
                    {/* Error Display */}
                    {state.ui.error && (
                        <div className="mb-6">
                            <ErrorMessage
                                message={state.ui.error}
                                onRetry={handleRetry}
                                onDismiss={() => dispatch({ type: 'SET_ERROR', payload: null })}
                            />
                        </div>
                    )}

                    {/* Upload Section on Landing Page */}
                    {showLanding && (
                        <div id="upload" className="max-w-2xl mx-auto py-16">
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-bold text-neutral-900 mb-2">
                                    Try It Now
                                </h2>
                                <p className="text-neutral-600">
                                    Upload your first document and see the magic happen
                                </p>
                            </div>
                            <UploadZone
                                onFileSelect={handleFileSelect}
                                disabled={isUploading || isProcessing}
                            />
                        </div>
                    )}

                    {/* Upload Section (after file selected) */}
                    {showUpload && !showLanding && (
                        <div id="upload" className="max-w-2xl mx-auto py-8">
                            <UploadZone
                                onFileSelect={handleFileSelect}
                                disabled={isUploading || isProcessing}
                            />
                        </div>
                    )}

                    {/* File Preview & Upload Button */}
                    {file && !showProgress && !isComplete && (
                        <div className="max-w-2xl mx-auto space-y-4 py-8">
                            <FilePreview file={file} onRemove={handleRemoveFile} />
                            <div className="flex justify-center">
                                <Button onClick={handleUploadClick} size="lg">
                                    Process Document
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Progress */}
                    {showProgress && (
                        <div className="max-w-2xl mx-auto py-8">
                            <UploadProgress
                                progress={uploadProgress}
                                status={isUploading ? 'uploading' : 'processing'}
                            />
                        </div>
                    )}

                    {/* Results */}
                    {isComplete && results.explanation && (
                        <Suspense fallback={<div className="flex items-center justify-center py-8"><LoadingSpinner /></div>}>
                            <div className="space-y-6 py-8">
                                {/* Language Toggle & Audio */}
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <LanguageToggle
                                        language={language}
                                        onToggle={handleTranslateClick}
                                        disabled={isTranslating}
                                    />
                                    <Button
                                        variant="outline"
                                        onClick={handleRetry}
                                        className="flex items-center gap-2"
                                    >
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                            />
                                        </svg>
                                        Upload New Document
                                    </Button>
                                </div>

                                {/* Explanation */}
                                <ExplanationCard
                                    explanation={
                                        language === 'hi' && translation
                                            ? { summary: translation, sections: [] }
                                            : JSON.parse(results.explanation)
                                    }
                                    language={language}
                                />

                                {/* Deadlines & Actions */}
                                <div className="grid md:grid-cols-2 gap-6">
                                    <DeadlinesList deadlines={results.deadlines} />
                                    <ActionsList actions={results.actions} />
                                </div>

                                {/* Audio Player */}
                                <AudioPlayer
                                    audioUrl={audioUrl}
                                    isGenerating={isGenerating}
                                    onGenerate={handleGenerateAudio}
                                    language={language}
                                />
                            </div>
                        </Suspense>
                    )}
                </Container>
            </main>

            <Footer />
        </div>
    );
}

function App() {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
}

export default App;
