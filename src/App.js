import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import BarChartIcon from "@mui/icons-material/BarChart";
import { Grid, FormControl, InputLabel, MenuItem, Select } from "@mui/material";

const CameraFeed = ({ id, peopleCount, videoUrl }) => (
  <div className="camera-feed-card">
    <div>CAMERA {id}</div>
    <video
      className="video-placeholder"
      width="100%"
      height="250"
      autoPlay
      muted
      loop
      playsInline
      style={{ borderRadius: "8px", objectFit: "cover" }}
    >
      <source src={videoUrl} type="video/mp4" />
    </video>
    <div className="people-count-box">People: {peopleCount}</div>
  </div>
);

const PeopleInsideContent = ({ count, capacity }) => {
  const percentage = Math.min((count / capacity) * 100, 100);
  return (
    <>
      <span className="value-large green">{count}</span>
      <div className="progress-bar-bg">
        <div
          className="progress-bar-fill"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </>
  );
};

const TotalMetricsContent = ({ entries, exit, total }) => (
  <div className="total-metrics">
    <div className="metric-entry">
      ENTRIES <span className="value green">{entries}</span>
    </div>
    <div className="metric-exit">
      EXIT <span className="value red">{exit}</span>
    </div>
    <div className="metric-net">
      TOTAL <span className="value blue">{total}</span>
    </div>
  </div>
);

const SummaryCard = ({ title, content, type, count }) => (
  <div className={`summary-cards ${type || ""}`}>
    <div
      className="card-header"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "9px",
      }}
    >
      <h3 style={{ margin: "0px" }} className="card-title">
        {title}
      </h3>
      {count !== undefined && (
        <h3 style={{ margin: "0px" }} className="card-count">
          {count}
        </h3>
      )}
    </div>
    <div className="separator" style={{ marginTop: "20px" }}></div>
    {content}
  </div>
);

const App = () => {
  const dateOptions = ["2025-10-28", "2025-10-29", "2025-10-30", "2025-10-31"];
  const config = { width: 1920, height: 1080, blurRadius: 60, intensity: 2.0, opacity: 0.9 };

  const canvasRef = useRef(null);
  const timeDisplayRef = useRef(null);
  const [hour, setHour] = useState(0);
  const [allDetections, setAllDetections] = useState([]);
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://192.168.1.18:8002/dashboard");
        setData(res.data.data);
        console.log("kkkkkkkkkk", res.data.data.cam1
)
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  const fetchByDate = async (date) => {
    try {
      const res = await axios.post(`http://192.168.1.18:8002/fetch_by_date?date=${date}`, { date });
      setChartData(res?.data?.data?.datas || []);
    } catch (err) {
      console.error("Error fetching data by date:", err);
    }
  };
    



  useEffect(() => {
    if (allDetections.length > 0) {
      const filtered = filterDetectionsByHour(hour);
      generateHeatmap(filtered);
      updateTimeDisplay(hour);
    }
  }, [hour, allDetections]);
  
  if (!data) return <div style={{ textAlign: "center", padding: "50px" }}>Loading Dashboard...</div>;
 

 
  const handleCameraChange = (camera) => {
    setSelectedCamera(camera);
    setSelectedDate("");
    setSelectedTime("");
    setChartData(data[camera]?.datas || []);
  };

  const handleDateChange = async (date) => {
    setSelectedDate(date);
    setSelectedCamera("");
    setSelectedTime("");
    await fetchByDate(date);
  };

  const handleTimeChange = (time) => {
    setSelectedTime(time);
    setSelectedCamera("");
    setSelectedDate("");
    const allCams = Object.values(data);
    const filtered = allCams.flatMap((cam) =>
      cam.datas ? cam.datas.filter((d) => d.time === time) : []
    );
    setChartData(filtered);
  };

  const selectedCamData =
    selectedCamera && data[selectedCamera]
      ? data[selectedCamera]
      : Object.values(data)[0];

  const cameraInfo = selectedCamData?.camera_info?.[0];
  const barData =
    selectedTime
      ? chartData.filter((d) => d.time === selectedTime)
      : chartData.length > 0
      ? chartData
      : selectedCamData.datas;

  // 🔹 Heatmap logic
 

  const generateRandomDataWithTime = (count) => {
    const data = [];
    
    for (let i = 0; i < count; i++) {
      data.push({
        centroid_x: Math.random() * config.width,
        centroid_y: Math.random() * config.height,
        timestamp: Math.floor(Math.random() * 24),
      });
    }
    return data;
  };

  const filterDetectionsByHour = (hour) =>
    allDetections.filter((d) => d.timestamp === hour);

  const getHeatColor = (value) => {
    value = Math.max(0, Math.min(1, value));
    let r, x, y;
    if (value < 0.15) {
      const t = value / 0.15;
      r = 0;
      x = 0;
      y = Math.floor(50 + 205 * t);
    } else if (value < 0.35) {
      const t = (value - 0.15) / 0.2;
      r = 0;
      x = Math.floor(255 * t);
      y = 255;
    } else if (value < 0.55) {
      const t = (value - 0.35) / 0.2;
      r = 0;
      x = 255;
      y = Math.floor(255 * (1 - t));
    } else if (value < 0.75) {
      const t = (value - 0.55) / 0.2;
      r = Math.floor(255 * t);
      x = 255;
      y = 0;
    } else if (value < 0.9) {
      const t = (value - 0.75) / 0.15;
      r = 255;
      x = Math.floor(255 - 127 * t);
      y = 0;
    } else {
      const t = (value - 0.9) / 0.1;
      r = 255;
      x = Math.floor(128 * (1 - t));
      y = 0;
    }
    return { r, x, y };
  };

  const generateHeatmap = (detections) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = config.width;
    canvas.height = config.height;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, config.width, config.height);
    if (!detections || detections.length === 0) return;
    const gridSize = 4;
    const cols = Math.ceil(config.width / gridSize);
    const rows = Math.ceil(config.height / gridSize);
    const heatData = new Float32Array(rows * cols);
    detections.forEach((detection) => {
      const x = detection.centroid_x;
      const y = detection.centroid_y;
      const cx = Math.floor(x / gridSize);
      const cy = Math.floor(y / gridSize);
      const radius = Math.ceil(config.blurRadius / gridSize);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= radius) {
              const gaussian = Math.exp(
                -(dist * dist) / (2 * (radius / 2.5) * (radius / 2.5))
              );
              heatData[ny * cols + nx] += gaussian * config.intensity;
            }
          }
        }
      }
    });
    let maxHeat = 0;
    for (let i = 0; i < heatData.length; i++) {
      if (heatData[i] > maxHeat) maxHeat = heatData[i];
    }
    const imageData = ctx.createImageData(config.width, config.height);
    const pixels = imageData.data;
    for (let y = 0; y < config.height; y++) {
      for (let x = 0; x < config.width; x++) {
        const gx = Math.floor(x / gridSize);
        const gy = Math.floor(y / gridSize);
        const heat = heatData[gy * cols + gx];
        const normalized = maxHeat > 0 ? Math.pow(heat / maxHeat, 0.8) : 0;
        if (normalized > 0.01) {
          const color = getHeatColor(normalized);
          const idx = (y * config.width + x) * 4;
          pixels[idx] = color.r;
          pixels[idx + 1] = color.g;
          pixels[idx + 2] = color.b;
          pixels[idx + 3] = Math.floor(255 * config.opacity * normalized);
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);
  };

  const updateTimeDisplay = (hour) => {
    if (timeDisplayRef.current) {
      const start = hour.toString().padStart(2, "0") + ":00";
      const end = (hour + 1).toString().padStart(2, "0") + ":00";
      timeDisplayRef.current.textContent = `${start} - ${end}`;
    }
  };

  const svgWidth = 30;
  const svgHeight = 50;
  const margin = 10;
  const cols = Math.ceil(Math.sqrt(chartData.length));
  const rows = Math.ceil(chartData.length / cols);
  const cellWidth = (svgWidth - 2 * margin) / cols;
  const cellHeight = (svgHeight - 2 * margin) / rows;

  return (
    <div className="dashboard-container">
      {/* HEADER */}
      <Grid container spacing={2} alignItems="center" style={{ marginBottom: "10px" }}>
        <Grid item xs={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Camera</InputLabel>
            <Select value={selectedCamera} onChange={(e) => handleCameraChange(e.target.value)}>
              {Object.keys(data).map((key) => (
                <MenuItem key={key} value={key}>
                  {key.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Date</InputLabel>
            <Select value={selectedDate} onChange={(e) => handleDateChange(e.target.value)}>
              {dateOptions.map((date) => (
                <MenuItem key={date} value={date}>
                  {date}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Time</InputLabel>
            <Select value={selectedTime} onChange={(e) => handleTimeChange(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {selectedCamData.datas.map((d) => (
                <MenuItem key={d.time} value={d.time}>
                  {d.time}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={3} style={{ textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "600" }}>Multi-Tracking People</h1>
        </Grid>
      </Grid>

      {/* LAYOUT */}
      <div className="main-layout-grid">
        {/* LEFT COLUMN */}
        <div className="left-column">
          <div className="camera-row">
            <CameraFeed
              key={cameraInfo.id}
              id={cameraInfo.id}
              peopleCount={cameraInfo.peopleCount}
              videoUrl={cameraInfo.videoUrl}
            />
          </div>

          <div className="people-flow-chart card">
            <h3>People Flow</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={40}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#8884d8" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bottom-metrics-row">
            <div className="entries-breakdown card">
              <h3
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  margin: 0,
                  alignItems: "center",
                }}
              >
                Entries
                <BarChartIcon style={{ fontSize: 40, color: "blue" }} />
              </h3>
              <div className="separator"></div>
              <div className="small-metrics">
                <span className="small-metrics-value green">{selectedCamData.entries}</span>
                <span className="small-metrics-value red">{selectedCamData.exits}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="right-column">
          <div className="heatmap-cards cards">
            <div className="container">
              <div className="header">
                <h1>🔥 Person Detection Heatmap</h1>
              </div>

              <div className="canvas-wrapper">
                <canvas ref={canvasRef}></canvas>
                <div className="stats-overlay">
                  <div className="stat-item">
                    <span className="stat-label">Hour:</span>
                    <span className="stat-value">{hour}:00</span>
                  </div>
                </div>
              </div>

              <div className="legend">
                <div className="legend-title">Detection Intensity Scale</div>
                <div className="legend-bar">
                  <span className="legend-label">Low</span>
                  <div className="legend-gradient"></div>
                  <span className="legend-label">High</span>
                </div>
              </div>

              <div className="time-filter">
                <div className="filter-header">
                  <div className="filter-title">⏰ Time Filter</div>
                  <div className="time-display" ref={timeDisplayRef}>
                    00:00 - 01:00
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="23"
                  value={hour}
                  onChange={(e) => setHour(parseInt(e.target.value))}
                />
                <div className="time-labels">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:59</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ height: "333px", borderRadius: "10px" }}>
            <SummaryCard
              title="TOTAL"
              content={
                <TotalMetricsContent
                  entries={selectedCamData.entries}
                  exit={selectedCamData.exits}
                  total={selectedCamData.peopleInside}
                />
              }
            />
            <SummaryCard
              title="PEOPLE INSIDE"
              type="people-inside-card"
              count={selectedCamData.entries}
              content={
                <PeopleInsideContent
                  count={selectedCamData.peopleInside}
                  capacity={selectedCamData.maxCapacity}
                />
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
