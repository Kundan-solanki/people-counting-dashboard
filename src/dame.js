import React, { useState, useEffect } from "react";

// --- NEW COMPREHENSIVE HEATMAP DATA ---
// This data simulates movement/activity logged over a 4-hour period (9:00 - 13:00)
// The 'x' and 'y' coordinates are suitable for a 500x500 visualization area.
const heatmapData = [
  // --- Cluster 1: Morning (9:00 - 10:30) - Top Left/Center ---
  { id: 1, timestamp: "09:00", x: 120, y: 150, r: 25, color: "rgba(255, 69, 0, 0.7)" },
  { id: 2, timestamp: "09:15", x: 135, y: 170, r: 22, color: "rgba(255, 80, 0, 0.6)" },
  { id: 3, timestamp: "09:30", x: 150, y: 190, r: 28, color: "rgba(255, 60, 0, 0.8)" },
  { id: 4, timestamp: "09:45", x: 165, y: 175, r: 20, color: "rgba(255, 90, 0, 0.5)" },
  { id: 5, timestamp: "10:00", x: 180, y: 160, r: 25, color: "rgba(255, 69, 0, 0.7)" },
  { id: 6, timestamp: "10:15", x: 190, y: 170, r: 23, color: "rgba(255, 75, 0, 0.65)" },
  { id: 7, timestamp: "10:30", x: 200, y: 180, r: 29, color: "rgba(255, 55, 0, 0.85)" },

  // --- Cluster 2: Mid-Morning (10:45 - 12:00) - Center/Right ---
  { id: 8, timestamp: "10:45", x: 350, y: 250, r: 20, color: "rgba(100, 150, 255, 0.5)" },
  { id: 9, timestamp: "11:00", x: 365, y: 240, r: 27, color: "rgba(80, 140, 255, 0.75)" },
  { id: 10, timestamp: "11:15", x: 380, y: 230, r: 24, color: "rgba(90, 160, 255, 0.6)" },
  { id: 11, timestamp: "11:30", x: 395, y: 220, r: 21, color: "rgba(110, 130, 255, 0.55)" },
  { id: 12, timestamp: "11:45", x: 400, y: 210, r: 26, color: "rgba(70, 150, 255, 0.8)" },
  { id: 13, timestamp: "12:00", x: 405, y: 200, r: 28, color: "rgba(60, 160, 255, 0.85)" },

  // --- Cluster 3: Lunch/Afternoon (12:15 - 13:00) - Bottom Left ---
  { id: 14, timestamp: "12:15", x: 100, y: 400, r: 30, color: "rgba(50, 200, 50, 0.9)" }, // High intensity
  { id: 15, timestamp: "12:30", x: 115, y: 410, r: 27, color: "rgba(60, 180, 60, 0.75)" },
  { id: 16, timestamp: "12:45", x: 130, y: 420, r: 24, color: "rgba(70, 160, 70, 0.6)" },
  { id: 17, timestamp: "13:00", x: 145, y: 430, r: 21, color: "rgba(80, 140, 80, 0.5)" },
];

// Helper to convert HH:MM string to a float hour (e.g., 9:30 -> 9.5)
const toHour = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
};

// Helper to convert float hour back to HH:MM string for display
const formatHour = (floatHour) => {
  const h = Math.floor(floatHour);
  // Calculate minutes: 0.5 * 60 = 30
  const m = (floatHour - h) * 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const MAX_TIME = 13;
const MIN_TIME = 9;

const App = () => {
  // We only need the start time for a single-sided filter
  const [startHour, setStartHour] = useState(MIN_TIME);
  const [filteredData, setFilteredData] = useState(heatmapData); // Use new data

  useEffect(() => {
    const result = heatmapData.filter((item) => {
      // *** IMPORTANT CHANGE: Filter on item.timestamp now ***
      const hour = toHour(item.timestamp);
      // Filtering logic: only keep items whose time is >= the selected startHour
      return hour >= startHour;
    });
    setFilteredData(result);
  }, [startHour]); // Reruns filter whenever startHour changes

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-inter antialiased">
      <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-8 mt-4">
        📊 Heatmap Activity Filter
      </h2>

      {/* Single Range Filter Control Section */}
      <div className="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl">
        <div className="text-lg font-semibold text-gray-700 mb-4 text-center">
          Viewing Activity <span className="text-indigo-600 font-bold">From {formatHour(startHour)} Onward</span> (Latest Data: {formatHour(MAX_TIME)})
        </div>

        <div className="flex flex-col items-center gap-4">
          <label className="w-full text-sm font-medium text-gray-600">
            Select Start Time:
          </label>
          <input
            type="range"
            min={MIN_TIME}
            max={MAX_TIME}
            step="0.25" // Changed step to 0.25 for 15-minute intervals
            value={startHour}
            onChange={(e) => setStartHour(parseFloat(e.target.value))}
            className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer range-lg accent-indigo-600"
          />
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-700 mt-10 mb-5 max-w-5xl mx-auto">
        Results ({filteredData.length} Heatmap Points)
      </h3>

      {/* Scrollable Time Data Display */}
      <div className="max-w-5xl mx-auto flex overflow-x-auto space-x-4 p-4 pb-6 scrollbar-thin scrollbar-thumb-indigo-300 scrollbar-track-indigo-100">
        {filteredData.length > 0 ? (
          filteredData.map((item, index) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-52 bg-white rounded-xl shadow-lg p-5 border-t-4 border-indigo-500 hover:shadow-xl transition transform hover:scale-[1.02] cursor-pointer"
            >
              <div className="text-2xl mb-2 flex justify-between items-center">
                <span>🔥</span>
                <span className="text-xs font-mono text-gray-400">ID: {item.id}</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900 truncate">Time: {item.timestamp}</h4>
              <p className="text-gray-700 font-mono text-sm mt-2">
                Coordinates: <span className="font-semibold text-indigo-600">({item.x}, {item.y})</span>
              </p>
              <p className="text-gray-700 font-mono text-sm mt-1">
                Radius (r): <span className="font-semibold text-indigo-600">{item.r}</span>
              </p>
              <p className="text-gray-700 font-mono text-sm mt-1">
                Intensity:
                <span 
                  className="inline-block w-4 h-4 ml-2 rounded-full align-middle" 
                  style={{backgroundColor: item.color}}
                  title={item.color}
                ></span>
              </p>
            </div>
          ))
        ) : (
          <div className="w-full text-center py-10 bg-white rounded-xl shadow-lg text-gray-500 italic">
            No heatmap data available after {formatHour(startHour)}. Try adjusting the start time earlier.
          </div>
        )}
      </div>
    </div>
  );
};

export default App;