import React, { useState, useEffect } from "react";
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
import {
  Grid,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";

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
  const dateOptions = [
    "2025-10-28",
    "2025-10-29",
    "2025-10-30",
    "2025-10-31",
  ];

  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  console.log("mm", chartData);

  // 🔹 Fetch main dashboard data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://192.168.1.18:8002/dashboard");
        console.log("res",res.data.data)
        setData(res.data.data);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  // 🔹 Fetch data by date
  const fetchByDate = async (date) => {
    try {
      const res = await axios.post("http://192.168.1.18:8002/fetch_by_date?date=2025-10-31", {
        date,
      });
      console.log("kkk", res.data.data);
      setChartData(res?.data?.data?.datas || []);
    } catch (err) {
      console.error("Error fetching data by date:", err);
    }
  };

  if (!data)
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading Dashboard...
      </div>
    );

  // 🔹 Handle camera change
  const handleCameraChange = (camera) => {
    setSelectedCamera(camera);
    setSelectedDate("");
    setSelectedTime("");
    setChartData(data[camera]?.datas || []);
  };

  // 🔹 Handle date change
  const handleDateChange = async (date) => {
    setSelectedDate(date);
    setSelectedCamera("");
    setSelectedTime("");
    await fetchByDate(date);
  };

  // 🔹 Handle time change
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

  // 🔹 Determine which camera data to show
  const selectedCamData =
    selectedCamera && data[selectedCamera]
      ? data[selectedCamera]
      : Object.values(data)[0];

   const cameraInfo = selectedCamData?.camera_info?.[0]; // ✅ FIXED: correct field name
  const barData = selectedTime
    ? chartData.filter((d) => d.time === selectedTime)
    : chartData.length > 0
    ? chartData
    : selectedCamData.datas;

  // 🔹 Heatmap logic
  const getRadius = (count) => Math.max(5, Math.min(15, (count - 20) / 2));
  const getColor = (count) => {
    const min = 0;
    const max = 100;
    const normalized = Math.min(Math.max((count - min) / (max - min), 0), 1);
    const r = normalized < 0.5 ? normalized * 2 * 255 : 255;
    const g = normalized < 0.5 ? 255 : (1 - (normalized - 0.5) * 2) * 255;
    const b = normalized < 0.5 ? 255 : 0;
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  };

  const svgWidth = 60;
  const svgHeight = 70;
  const margin = 10;
  const cols = Math.ceil(Math.sqrt(barData.length));
  const rows = Math.ceil(barData.length / cols);
  const cellWidth = (svgWidth - 2 * margin) / cols;
  const cellHeight = (svgHeight - 2 * margin) / rows;

  return (
    <div className="dashboard-container">
      {/* 🔹 Header & Filters */}
      <Grid container spacing={2} alignItems="center" style={{ marginBottom: "10px" }}>
        <Grid item xs={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Camera</InputLabel>
            <Select
              value={selectedCamera}
              onChange={(e) => handleCameraChange(e.target.value)}
            >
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
            <Select
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
            >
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
            <Select
              value={selectedTime}
              onChange={(e) => handleTimeChange(e.target.value)}
            >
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
          <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "600" }}>
            Multi-Tracking People
          </h1>
        </Grid>
      </Grid>

      {/* 🔹 Main Layout */}
      <div className="main-layout-grid">
        {/* LEFT COLUMN */}
        <div className="left-column">
          <CameraFeed
            key={cameraInfo.id}
            id={cameraInfo.id}
            peopleCount={cameraInfo.peopleCount}
            videoUrl={cameraInfo.videoUrl}
          />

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
                    <Cell key={`cell-${index}`} fill={getColor(entry.count)} />  
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="right-column">
          <div className="heatmap-cards cards">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              width="100%"
              height="100%"
              style={{ marginTop: "40px", display: "block", borderRadius: "10px" }}
            >
              <defs>
                <filter id="blurFilter">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
                </filter>
              </defs>
              {barData.map((p, i) => {
                const col = i % cols;
                const row = Math.floor(i / cols);
                const cx = margin + cellWidth / 2 + col * cellWidth;
                const cy = margin + cellHeight / 2 + row * cellHeight;
                const r = getRadius(p.count);
                const color = getColor(p.count);
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={r} fill={color} filter="url(#blurFilter)" />
                    <text
                      x={cx}
                      y={cy + r + 5}
                      textAnchor="middle"
                      fontSize="4"
                      fill="#000"
                      fontWeight="bold"
                    >
                      {p.count}
                    </text>
                    <text
                      x={cx}
                      y={cy + r + 10}
                      textAnchor="middle"
                      fontSize="3.5"
                      fill="#666"
                    >
                      {p.time}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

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
  );
};

export default App;
