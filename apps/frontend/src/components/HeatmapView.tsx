import { useEffect, useState } from 'react';
import { HeatmapPoint } from '../types/api';

export default function HeatmapView() {
  const [url, setUrl] = useState('');
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalClicks, setTotalClicks] = useState(0);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });
  const [availableUrls, setAvailableUrls] = useState<string[]>([]);
  const [loadingUrls, setLoadingUrls] = useState(true);

  useEffect(() => {
    // Set container size based on viewport
    const updateSize = () => {
      setContainerSize({
        width: Math.min(1200, window.innerWidth - 64),
        height: Math.min(800, window.innerHeight - 300),
      });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    // Fetch available URLs
    const fetchUrls = async () => {
      try {
        setLoadingUrls(true);
        const response = await fetch('/api/heatmap/urls');
        const data = await response.json();
        if (data.success && data.urls.length > 0) {
          setAvailableUrls(data.urls);
          // Auto-select and load first URL if none selected
          if (!url && data.urls[0]) {
            setUrl(data.urls[0]);
            // Auto-fetch heatmap for first URL
            const firstUrl = data.urls[0];
            try {
              setLoading(true);
              const heatmapResponse = await fetch(`/api/heatmap?url=${encodeURIComponent(firstUrl)}`);
              const heatmapData = await heatmapResponse.json();
              if (heatmapData.success) {
                setHeatmapData(heatmapData.points || []);
                setTotalClicks(heatmapData.totalClicks || 0);
              }
            } catch (err) {
              console.error('Failed to auto-load heatmap:', err);
            } finally {
              setLoading(false);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch URLs:', err);
      } finally {
        setLoadingUrls(false);
      }
    };
    fetchUrls();
  }, []);

  const fetchHeatmap = async (urlToFetch?: string) => {
    const targetUrl = urlToFetch || url;
    if (!targetUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/heatmap?url=${encodeURIComponent(targetUrl)}`);
      const data = await response.json();

      if (data.success) {
        setHeatmapData(data.points || []);
        setTotalClicks(data.totalClicks || 0);
      } else {
        setError(data.error || 'Failed to fetch heatmap data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHeatmap();
  };

  // Normalize coordinates to container size
  // Assuming coordinates are relative to viewport, we'll scale them
  const maxX = Math.max(...heatmapData.map((p) => p.x), 0);
  const maxY = Math.max(...heatmapData.map((p) => p.y), 0);

  const scaleX = maxX > 0 ? containerSize.width / maxX : 1;
  const scaleY = maxY > 0 ? containerSize.height / maxY : 1;

  // Use the smaller scale to maintain aspect ratio
  const scale = Math.min(scaleX, scaleY, 1); // Don't scale up, only down

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Heatmap</h2>
        {availableUrls.length > 0 && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800 mb-2 font-medium">
              Available URLs with click data:
            </p>
            <div className="flex flex-wrap gap-2">
              {availableUrls.map((availableUrl) => (
                <button
                  key={availableUrl}
                  onClick={() => {
                    setUrl(availableUrl);
                    // Auto-load when clicking a URL
                    fetchHeatmap(availableUrl);
                  }}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${
                    url === availableUrl
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'
                  }`}
                >
                  {availableUrl.length > 60 ? `${availableUrl.substring(0, 60)}...` : availableUrl}
                </button>
              ))}
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex gap-4">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={loadingUrls ? 'Loading URLs...' : 'Enter page URL or select from above'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : 'Load Heatmap'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">Error: {error}</p>
        </div>
      )}

      {heatmapData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <p className="text-sm text-gray-600">
              Total clicks: <span className="font-semibold">{totalClicks}</span> |{' '}
              Unique positions: <span className="font-semibold">{heatmapData.length}</span>
            </p>
          </div>
          <div
            className="border-2 border-gray-300 rounded-lg relative bg-gray-50"
            style={{
              width: `${containerSize.width}px`,
              height: `${containerSize.height}px`,
              maxWidth: '100%',
            }}
          >
            {heatmapData.map((point, index) => {
              const x = point.x * scale;
              const y = point.y * scale;
              const size = Math.max(8, Math.min(30, point.count * 2));
              const opacity = Math.min(1, 0.3 + point.count / 10);

              return (
                <div
                  key={index}
                  className="absolute rounded-full bg-red-500 border-2 border-red-700"
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    width: `${size}px`,
                    height: `${size}px`,
                    transform: 'translate(-50%, -50%)',
                    opacity,
                    cursor: 'pointer',
                  }}
                  title={`${point.count} click${point.count !== 1 ? 's' : ''} at (${point.x}, ${point.y})`}
                />
              );
            })}
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Note: Click positions are scaled to fit the container. Hover over dots to see click counts.
          </p>
        </div>
      )}

      {!loading && heatmapData.length === 0 && url && !error && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No click data found for this URL</p>
        </div>
      )}
    </div>
  );
}

