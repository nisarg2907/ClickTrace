import { useState } from 'react';
import SessionsList from './components/SessionsList';
import SessionDetail from './components/SessionDetail';
import HeatmapView from './components/HeatmapView';

type View = 'sessions' | 'session-detail' | 'heatmap';

function App() {
  const [currentView, setCurrentView] = useState<View>('sessions');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const handleSessionSelect = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setCurrentView('session-detail');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">TrackFlow Analytics</h1>
            <nav className="flex gap-2">
              <button
                onClick={() => setCurrentView('sessions')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'sessions'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Sessions
              </button>
              <button
                onClick={() => setCurrentView('heatmap')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'heatmap'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Heatmap
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'sessions' && (
          <SessionsList onSessionSelect={handleSessionSelect} />
        )}
        {currentView === 'session-detail' && selectedSessionId && (
          <SessionDetail
            sessionId={selectedSessionId}
            onBack={() => setCurrentView('sessions')}
          />
        )}
        {currentView === 'heatmap' && <HeatmapView />}
      </main>
    </div>
  );
}

export default App;
