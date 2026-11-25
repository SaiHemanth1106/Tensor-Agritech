
import { useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import type { SelectChangeEvent } from "@mui/material";

import AgricultureIcon from "@mui/icons-material/Agriculture";
import GrassIcon from "@mui/icons-material/Grass";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";

// ============================================================
// TYPES
// ============================================================

type ViewType = "dashboard" | "crop" | "soil";

interface SoilRecord {
  region: string;
  nutrient: string;
  value: number;
  unit: string;
  date: string;
}

interface CropRecord {
  region: string;
  metric: string;
  value: number;
  date: string;
}

// ============================================================
// SAMPLE DATA
// Replace these arrays with API responses when endpoints
// and response formats are available.
// ============================================================

const soilRecords: SoilRecord[] = [
  { region: "Bukhara", nutrient: "Humus", value: 1.07, unit: "%", date: "2025-09-01" },
  { region: "Bukhara", nutrient: "Nitrogen", value: 10.12, unit: "mg/kg", date: "2025-09-01" },
  { region: "Bukhara", nutrient: "Phosphorous", value: 19.58, unit: "mg/kg", date: "2025-09-01" },
  { region: "Bukhara", nutrient: "Potassium", value: 125.14, unit: "mg/kg", date: "2025-09-01" },

  { region: "Navoy", nutrient: "Humus", value: 1.05, unit: "%", date: "2025-09-01" },
  { region: "Navoy", nutrient: "Nitrogen", value: 10.78, unit: "mg/kg", date: "2025-09-01" },
  { region: "Navoy", nutrient: "Phosphorous", value: 19.04, unit: "mg/kg", date: "2025-09-01" },
  { region: "Navoy", nutrient: "Potassium", value: 141.59, unit: "mg/kg", date: "2025-09-01" },

  { region: "Fergana", nutrient: "Humus", value: 1.07, unit: "%", date: "2025-09-01" },
  { region: "Fergana", nutrient: "Nitrogen", value: 10.11, unit: "mg/kg", date: "2025-09-01" },
  { region: "Fergana", nutrient: "Phosphorous", value: 19.24, unit: "mg/kg", date: "2025-09-01" },
  { region: "Fergana", nutrient: "Potassium", value: 124.36, unit: "mg/kg", date: "2025-09-01" },
];

const cropRecords: CropRecord[] = [
  { region: "Bukhara", metric: "Chlorophyll Level", value: 3.974, date: "2025-09-15" },
  { region: "Bukhara", metric: "Soil Moisture", value: 0.348, date: "2025-09-15" },
  { region: "Bukhara", metric: "Crop Health", value: 0.734, date: "2025-09-15" },
  { region: "Bukhara", metric: "Crop Health (Soil Adjusted)", value: 1.101, date: "2025-09-15" },

  { region: "Navoy", metric: "Chlorophyll Level", value: 1.451, date: "2025-09-15" },
  { region: "Navoy", metric: "Soil Moisture", value: 0.177, date: "2025-09-15" },
  { region: "Navoy", metric: "Crop Health", value: 0.317, date: "2025-09-15" },
  { region: "Navoy", metric: "Crop Health (Soil Adjusted)", value: 0.475, date: "2025-09-15" },

  { region: "Fergana", metric: "Chlorophyll Level", value: 4.094, date: "2025-09-29" },
  { region: "Fergana", metric: "Soil Moisture", value: 0.328, date: "2025-09-29" },
  { region: "Fergana", metric: "Crop Health", value: 0.735, date: "2025-09-29" },
  { region: "Fergana", metric: "Crop Health (Soil Adjusted)", value: 1.102, date: "2025-09-29" },
];

// ============================================================
// CHART COMPONENT
// Lightweight SVG line chart; no chart package required.
// ============================================================

interface ChartPoint {
  label: string;
  value: number;
}

function TrendChart({
  title,
  points,
  maxValue,
}: {
  title: string;
  points: ChartPoint[];
  maxValue: number;
}) {
  const width = 900;
  const height = 220;
  const left = 45;
  const right = 20;
  const top = 20;
  const bottom = 35;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const coordinates = points.map((point, index) => {
    const x =
      left +
      (points.length === 1
        ? plotWidth / 2
        : (index / (points.length - 1)) * plotWidth);

    const y =
      top + plotHeight - (point.value / maxValue) * plotHeight;

    return { x, y, ...point };
  });

  const line = coordinates
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Typography fontWeight={600} mb={1}>
        {title}
      </Typography>

      <Box sx={{ width: "100%", overflow: "hidden" }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          role="img"
          aria-label={title}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
            const y = top + plotHeight * (1 - fraction);

            return (
              <g key={fraction}>
                <line
                  x1={left}
                  x2={width - right}
                  y1={y}
                  y2={y}
                  stroke="#E5E7EB"
                  strokeDasharray="4 4"
                />
                <text
                  x={left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6B7280"
                >
                  {(maxValue * fraction).toFixed(2)}
                </text>
              </g>
            );
          })}

          <line
            x1={left}
            x2={width - right}
            y1={height - bottom}
            y2={height - bottom}
            stroke="#9CA3AF"
          />

          <path
            d={line}
            fill="none"
            stroke="#75B5E7"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {coordinates.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#FFFFFF"
                stroke="#75B5E7"
                strokeWidth="2"
              />
              <text
                x={point.x}
                y={height - 10}
                fontSize="10"
                fill="#6B7280"
                textAnchor="middle"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      </Box>
    </Paper>
  );
}

// ============================================================
// REUSABLE TABLE
// ============================================================

function ValueChip({ value }: { value: number }) {
  const color =
    value >= 0.7 ? "success" : value >= 0.4 ? "warning" : "error";

  return (
    <Chip
      size="small"
      color={color}
      label={value.toFixed(3)}
    />
  );
}

function SummaryTable({
  title,
  headers,
  children,
}: {
  title: string;
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 2 }}>
      <Box p={2}>
        <Typography fontWeight={700}>{title}</Typography>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {headers.map((header) => (
                <TableCell
                  key={header}
                  sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>{children}</TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CropSummary({
  view,
}: {
  view: ViewType;
}) {
  const [regionFilter, setRegionFilter] = useState("All");
  const [metricFilter, setMetricFilter] = useState("All");

  const [mapMessage, setMapMessage] = useState("");

  const regions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set([
          ...soilRecords.map((record) => record.region),
          ...cropRecords.map((record) => record.region),
        ])
      ),
    ],
    []
  );

  const nutrients = [
    "All",
    ...Array.from(new Set(soilRecords.map((record) => record.nutrient))),
  ];

  const metrics = [
    "All",
    ...Array.from(new Set(cropRecords.map((record) => record.metric))),
  ];

  const filteredSoil = soilRecords.filter(
    (record) =>
      (regionFilter === "All" || record.region === regionFilter) &&
      (metricFilter === "All" || record.nutrient === metricFilter)
  );

  const filteredCrop = cropRecords.filter(
    (record) =>
      (regionFilter === "All" || record.region === regionFilter) &&
      (metricFilter === "All" || record.metric === metricFilter)
  );

  const handleRegionFilter = (event: SelectChangeEvent) => {
    setRegionFilter(event.target.value);
  };

  const handleMetricFilter = (event: SelectChangeEvent) => {
    setMetricFilter(event.target.value);
  };

  const openMapMessage = (region: string) => {
    setMapMessage(
      `Map visualization for ${region} will be connected when the region geometry and map endpoint are available.`
    );
  };

  const renderFilters = (metricLabel: string, options: string[]) => (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      mb={2}
    >
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Region</InputLabel>
        <Select
          value={regionFilter}
          label="Region"
          onChange={handleRegionFilter}
        >
          {regions.map((region) => (
            <MenuItem key={region} value={region}>
              {region}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel>{metricLabel}</InputLabel>
        <Select
          value={metricFilter}
          label={metricLabel}
          onChange={handleMetricFilter}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );

  // ============================================================
  // DASHBOARD VIEW
  // ============================================================

  if (view === "dashboard") {
    return (
      <Box>
        <Typography variant="h5" fontWeight={700} mb={2}>
          Crop Summary Dashboard
        </Typography>

        <Alert severity="info" sx={{ mb: 2 }}>
          Demonstration data is displayed. Live regional data will
          be connected through the backend API.
        </Alert>

        <Box
          display="grid"
          gridTemplateColumns={{
            xs: "1fr",
            sm: "repeat(2, 1fr)",
          }}
          gap={2}
          mb={2}
        >
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center">
                <GrassIcon color="success" />
                <Typography color="text.secondary">
                  Soil Records
                </Typography>
              </Stack>

              <Typography variant="h4" fontWeight={700}>
                {soilRecords.length}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Across {regions.length - 1} regions
              </Typography>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center">
                <AgricultureIcon color="success" />
                <Typography color="text.secondary">
                  Crop Health Records
                </Typography>
              </Stack>

              <Typography variant="h4" fontWeight={700}>
                {cropRecords.length}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Across {regions.length - 1} regions
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Stack spacing={2} mb={2}>
          <TrendChart
            title="Soil Trend"
            points={[
              { label: "2025-09-01", value: 10.1 },
              { label: "2025-09-15", value: 10.7 },
              { label: "2025-09-29", value: 10.2 },
            ]}
            maxValue={12}
          />

          <TrendChart
            title="Crop Health Trend"
            points={[
              { label: "2025-09-15", value: 0.73 },
              { label: "2025-09-22", value: 0.32 },
              { label: "2025-09-29", value: 0.74 },
            ]}
            maxValue={0.8}
          />
        </Stack>

        <Box
          display="grid"
          gridTemplateColumns={{
            xs: "1fr",
            xl: "repeat(2, minmax(0, 1fr))",
          }}
          gap={2}
        >
          <SummaryTable
            title="Latest Soil Values"
            headers={["Region", "Nutrient", "Value", "Date"]}
          >
            {soilRecords.map((record, index) => (
              <TableRow key={index}>
                <TableCell>{record.region}</TableCell>
                <TableCell>{record.nutrient}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color="warning"
                    label={`${record.value} ${record.unit}`}
                  />
                </TableCell>
                <TableCell>{record.date}</TableCell>
              </TableRow>
            ))}
          </SummaryTable>

          <SummaryTable
            title="Latest Crop Health"
            headers={["Region", "Metric", "Value", "Date"]}
          >
            {cropRecords.map((record, index) => (
              <TableRow key={index}>
                <TableCell>{record.region}</TableCell>
                <TableCell>{record.metric}</TableCell>
                <TableCell>
                  <ValueChip value={record.value} />
                </TableCell>
                <TableCell>{record.date}</TableCell>
              </TableRow>
            ))}
          </SummaryTable>
        </Box>
      </Box>
    );
  }

  // ============================================================
  // CROP HEALTH VIEW
  // ============================================================

  if (view === "crop") {
    return (
      <Box>
        <Typography variant="h5" fontWeight={700} mb={2}>
          Crop Health Summary
        </Typography>

        <Alert severity="info" sx={{ mb: 2 }}>
          Crop health records across all available regions.
        </Alert>

        {renderFilters("Metric", metrics)}

        {mapMessage && (
          <Alert
            severity="info"
            onClose={() => setMapMessage("")}
            sx={{ mb: 2 }}
          >
            {mapMessage}
          </Alert>
        )}

        <SummaryTable
          title={`Crop Health Records (${filteredCrop.length})`}
          headers={[
            "Region",
            "Metric",
            "Value",
            "Date",
            "Map",
          ]}
        >
          {filteredCrop.map((record, index) => (
            <TableRow key={index} hover>
              <TableCell>{record.region}</TableCell>
              <TableCell>{record.metric}</TableCell>
              <TableCell>
                <ValueChip value={record.value} />
              </TableCell>
              <TableCell>{record.date}</TableCell>
              <TableCell>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<MapOutlinedIcon />}
                  onClick={() => openMapMessage(record.region)}
                  sx={{
                    bgcolor: "#2E7D32",
                    whiteSpace: "nowrap",
                    "&:hover": { bgcolor: "#1B5E20" },
                  }}
                >
                  View Map
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </SummaryTable>
      </Box>
    );
  }

  // ============================================================
  // SOIL HEALTH VIEW
  // ============================================================

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={2}>
        Soil Health Summary
      </Typography>

      <Alert severity="info" sx={{ mb: 2 }}>
        Soil nutrient records across all available regions.
      </Alert>

      {renderFilters("Nutrient", nutrients)}

      {mapMessage && (
        <Alert
          severity="info"
          onClose={() => setMapMessage("")}
          sx={{ mb: 2 }}
        >
          {mapMessage}
        </Alert>
      )}

      <SummaryTable
        title={`Soil Health Records (${filteredSoil.length})`}
        headers={[
          "Region",
          "Nutrient",
          "Value",
          "Date",
          "Map",
        ]}
      >
        {filteredSoil.map((record, index) => (
          <TableRow key={index} hover>
            <TableCell>{record.region}</TableCell>
            <TableCell>{record.nutrient}</TableCell>
            <TableCell>
              <Chip
                size="small"
                color="warning"
                label={`${record.value} ${record.unit}`}
              />
            </TableCell>
            <TableCell>{record.date}</TableCell>
            <TableCell>
              <Button
                size="small"
                variant="contained"
                startIcon={<MapOutlinedIcon />}
                onClick={() => openMapMessage(record.region)}
                sx={{
                  bgcolor: "#2E7D32",
                  whiteSpace: "nowrap",
                  "&:hover": { bgcolor: "#1B5E20" },
                }}
              >
                View Map
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </SummaryTable>
    </Box>
  );
}
