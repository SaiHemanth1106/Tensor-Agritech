
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import type { SelectChangeEvent } from "@mui/material";

import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";

import { getFieldRegions } from "../../services/regionApi";

// ============================================================
// TYPES
// ============================================================

type FileCategory = "crop" | "soil";

interface FileManagementProps {
  category: FileCategory;
}

interface Region {
  id?: number | string;
  region_id?: number | string;
  regionId?: number | string;
  name?: string;
  region_name?: string;
  regionName?: string;
  country?: string;
  state?: string;
  [key: string]: unknown;
}

interface UploadPackage {
  regionId: string;
  regionName: string;
  cropName: string;
  cropType: string;
  sowingDate: string;
  monitoringField: string;
  csvFile: File;
  htmlFiles: File[];
  tiffFiles: File[];
  csvDescription: string;
  htmlDescription: string;
  tiffDescription: string;
}

interface FilePickerCardProps {
  title: string;
  subtitle: string;
  required: boolean;
  icon: ReactNode;
  files: File[];
  accept?: string;
  multiple?: boolean;
  directory?: boolean;
  description: string;
  onDescriptionChange: (value: string) => void;
  onFilesChange: (files: File[]) => void;
  onRemove: (index: number) => void;
  emptyText: string;
}

// ============================================================
// HELPERS
// ============================================================

const getRegionList = (response: unknown): Region[] => {
  if (Array.isArray(response)) {
    return response as Region[];
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const result = response as Record<string, unknown>;

  if (Array.isArray(result.regions)) {
    return result.regions as Region[];
  }

  if (Array.isArray(result.data)) {
    return result.data as Region[];
  }

  if (result.data && typeof result.data === "object") {
    const nested = result.data as Record<string, unknown>;

    if (Array.isArray(nested.regions)) {
      return nested.regions as Region[];
    }
  }

  return [];
};

const getRegionId = (region: Region): string =>
  String(region.region_id ?? region.id ?? region.regionId ?? "");

const getRegionName = (region: Region): string =>
  String(
    region.name ??
      region.region_name ??
      region.regionName ??
      "Unnamed region"
  );

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const isTiffFile = (file: File): boolean =>
  /\.(tif|tiff)$/i.test(file.name);

const isHtmlFile = (file: File): boolean =>
  /\.(html|htm)$/i.test(file.name);

// ============================================================
// REUSABLE FILE UPLOAD CARD
// ============================================================

function FilePickerCard({
  title,
  subtitle,
  required,
  icon,
  files,
  accept,
  multiple,
  directory = false,
  description,
  onDescriptionChange,
  onFilesChange,
  onRemove,
  emptyText,
}: FilePickerCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;

    if (!input) return;

    if (directory) {
      input.setAttribute("webkitdirectory", "");
      input.setAttribute("directory", "");
    } else {
      input.removeAttribute("webkitdirectory");
      input.removeAttribute("directory");
    }
  }, [directory]);

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    onFilesChange(selectedFiles);

    // Allow selecting the same files again.
    event.target.value = "";
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5,
        height: "100%",
        borderRadius: 2.5,
        borderColor: files.length ? "#40916C" : "divider",
      }}
    >
      <Stack spacing={2}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
        >
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2,
              bgcolor: "#E8F5EE",
              color: "#2D6A4F",
              display: "grid",
              placeItems: "center",
            }}
          >
            {icon}
          </Box>

          <Box flex={1} minWidth={0}>
            <Typography fontWeight={700}>
              {title}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {subtitle}
            </Typography>
          </Box>

          <Chip
            size="small"
            label={required ? "Required" : "Optional"}
            color={required ? "error" : "default"}
            variant="outlined"
          />
        </Stack>

        <Button
          variant="outlined"
          fullWidth
          startIcon={<CloudUploadOutlinedIcon />}
          onClick={() => inputRef.current?.click()}
          sx={{
            minHeight: 46,
            borderStyle: "dashed",
            borderColor: "#40916C",
            color: "#2D6A4F",
            "&:hover": {
              borderColor: "#1B4332",
              bgcolor: "#F2F8F4",
            },
          }}
        >
          {directory
            ? "Choose Folder"
            : files.length
              ? "Replace selected file(s)"
              : "Choose file(s)"}
        </Button>

        <input
          ref={inputRef}
          hidden
          type="file"
          accept={accept}
          multiple={multiple || directory}
          onChange={handleFileChange}
        />

        {files.length === 0 ? (
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: "#F7F9FA",
              textAlign: "center",
            }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {emptyText}
            </Typography>
          </Box>
        ) : (
          <Stack
            spacing={1}
            sx={{
              maxHeight: 180,
              overflowY: "auto",
            }}
          >
            {files.map((file, index) => (
              <Stack
                key={`${file.name}-${file.lastModified}-${index}`}
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  p: 1,
                  bgcolor: "#F7F9FA",
                  borderRadius: 1,
                }}
              >
                <InsertDriveFileOutlinedIcon
                  fontSize="small"
                  color="action"
                />

                <Box flex={1} minWidth={0}>
                  <Typography
                    variant="body2"
                    noWrap
                    title={file.webkitRelativePath || file.name}
                  >
                    {file.webkitRelativePath || file.name}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {formatFileSize(file.size)}
                  </Typography>
                </Box>

                <Button
                  size="small"
                  color="error"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove ${file.name}`}
                  sx={{ minWidth: 32 }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </Button>
              </Stack>
            ))}

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {files.length} file(s) selected
            </Typography>
          </Stack>
        )}

        <TextField
          label="File description (optional)"
          placeholder="Enter a short description"
          value={description}
          onChange={(event) =>
            onDescriptionChange(event.target.value)
          }
          multiline
          minRows={2}
          fullWidth
          size="small"
        />
      </Stack>
    </Paper>
  );
}

// ============================================================
// MAIN FILE MANAGEMENT COMPONENT
// ============================================================

export default function FileManagement({
  category,
}: FileManagementProps) {
  const isCrop = category === "crop";

  // REGION
  const [regions, setRegions] = useState<Region[]>([]);
  const [regionsLoading, setRegionsLoading] = useState(true);
  const [regionError, setRegionError] = useState("");
  const [selectedRegionId, setSelectedRegionId] = useState("");

  // METADATA
  const [cropName, setCropName] = useState("");
  const [cropType, setCropType] = useState("");
  const [sowingDate, setSowingDate] = useState("");
  const [monitoringField, setMonitoringField] = useState("");

  // FILES
  const [csvFiles, setCsvFiles] = useState<File[]>([]);
  const [htmlFiles, setHtmlFiles] = useState<File[]>([]);
  const [tiffFiles, setTiffFiles] = useState<File[]>([]);

  // DESCRIPTIONS
  const [csvDescription, setCsvDescription] = useState("");
  const [htmlDescription, setHtmlDescription] = useState("");
  const [tiffDescription, setTiffDescription] = useState("");

  // VALIDATION
  const [validationError, setValidationError] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [preparedPackage, setPreparedPackage] =
    useState<UploadPackage | null>(null);

  // ============================================================
  // LOAD REGIONS
  // ============================================================

  useEffect(() => {
    let active = true;

    const loadRegions = async () => {
      try {
        setRegionsLoading(true);
        setRegionError("");

        const response = await getFieldRegions({});

        if (active) {
          setRegions(getRegionList(response));
        }
      } catch (error) {
        if (active) {
          setRegionError(
            error instanceof Error
              ? error.message
              : "Unable to load regions."
          );
        }
      } finally {
        if (active) {
          setRegionsLoading(false);
        }
      }
    };

    void loadRegions();

    return () => {
      active = false;
    };
  }, []);

  // ============================================================
  // SELECTED REGION
  // ============================================================

  const selectedRegion = useMemo(
    () =>
      regions.find(
        (region) => getRegionId(region) === selectedRegionId
      ),
    [regions, selectedRegionId]
  );

  const handleRegionChange = (event: SelectChangeEvent) => {
    setSelectedRegionId(event.target.value);
    setPrepared(false);
    setPreparedPackage(null);
    setValidationError("");
  };

  // ============================================================
  // TIFF FOLDER HANDLING
  // ============================================================

  const handleTiffFolderChange = (files: File[]) => {
    const onlyTiffs = files.filter(isTiffFile);

    setTiffFiles(onlyTiffs);
    setPrepared(false);
    setPreparedPackage(null);

    if (files.length > 0 && onlyTiffs.length === 0) {
      setValidationError(
        "The selected folder does not contain any TIFF files."
      );
    } else {
      setValidationError("");
    }
  };

  // ============================================================
  // VALIDATE AND PREPARE
  // ============================================================

  const handlePrepareUpload = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPrepared(false);
    setPreparedPackage(null);
    setValidationError("");

    if (!selectedRegionId) {
      setValidationError("Please select a region.");
      return;
    }

    if (
      csvFiles.length !== 1 ||
      !csvFiles[0].name.toLowerCase().endsWith(".csv")
    ) {
      setValidationError(
        isCrop
          ? "Please select one crop CSV file."
          : "Please select one soil CSV file."
      );
      return;
    }

    if (
      htmlFiles.length === 0 ||
      htmlFiles.some((file) => !isHtmlFile(file))
    ) {
      setValidationError(
        isCrop
          ? "Please select at least one crop HTML file."
          : "Please select at least one soil HTML file."
      );
      return;
    }

    if (tiffFiles.length === 0) {
      setValidationError(
        "Please select a folder containing at least one TIFF file."
      );
      return;
    }

    const uploadPackage: UploadPackage = {
      regionId: selectedRegionId,
      regionName: selectedRegion
        ? getRegionName(selectedRegion)
        : "",
      cropName: cropName.trim(),
      cropType: cropType.trim(),
      sowingDate,
      monitoringField: monitoringField.trim(),
      csvFile: csvFiles[0],
      htmlFiles,
      tiffFiles,
      csvDescription: csvDescription.trim(),
      htmlDescription: htmlDescription.trim(),
      tiffDescription: tiffDescription.trim(),
    };

    setPreparedPackage(uploadPackage);
    setPrepared(true);
  };

  // ============================================================
  // RESET FORM
  // ============================================================

  const resetForm = () => {
    setSelectedRegionId("");

    setCropName("");
    setCropType("");
    setSowingDate("");
    setMonitoringField("");

    setCsvFiles([]);
    setHtmlFiles([]);
    setTiffFiles([]);

    setCsvDescription("");
    setHtmlDescription("");
    setTiffDescription("");

    setValidationError("");
    setPrepared(false);
    setPreparedPackage(null);
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <Box>
      {/* PAGE HEADER */}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            {isCrop ? "Crop Files" : "Soil Files"}
          </Typography>

          <Typography color="text.secondary" variant="body2">
            {isCrop
              ? "Upload crop anomaly data, monitoring reports and TIFF raster files."
              : "Upload soil analysis data, monitoring reports and TIFF raster files."}
          </Typography>
        </Box>

        <Chip
          label={isCrop ? "Crop Data" : "Soil Data"}
          color="success"
          variant="outlined"
        />
      </Stack>

      {regionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Could not load regions: {regionError}
        </Alert>
      )}

      {/* MAIN FORM */}

      <Box component="form" onSubmit={handlePrepareUpload}>
        {/* REGION AND METADATA */}

        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2, md: 3 },
            mb: 3,
            borderRadius: 2.5,
          }}
        >
          <Typography fontWeight={700} mb={2}>
            {isCrop
              ? "Crop and Region Information"
              : "Soil and Region Information"}
          </Typography>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel id="file-region-label">
              Select Region *
            </InputLabel>

            <Select
              labelId="file-region-label"
              value={selectedRegionId}
              label="Select Region *"
              onChange={handleRegionChange}
              disabled={regionsLoading}
            >
              {regions.map((region) => (
                <MenuItem
                  key={getRegionId(region)}
                  value={getRegionId(region)}
                >
                  {getRegionName(region)}
                  {region.country
                    ? ` — ${String(region.country)}`
                    : ""}
                  {region.state
                    ? `, ${String(region.state)}`
                    : ""}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {regionsLoading && (
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              mb={2}
            >
              <CircularProgress size={18} />
              <Typography
                variant="caption"
                color="text.secondary"
              >
                Loading regions...
              </Typography>
            </Stack>
          )}

          {!regionsLoading &&
            regions.length === 0 &&
            !regionError && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                No regions are available. Create a region before
                uploading files.
              </Alert>
            )}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <TextField
              label={
                isCrop
                  ? "Crop Name (Optional)"
                  : "Soil Sample Name (Optional)"
              }
              value={cropName}
              onChange={(event) => setCropName(event.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label={
                isCrop
                  ? "Crop Type (Optional)"
                  : "Soil Type (Optional)"
              }
              value={cropType}
              onChange={(event) => setCropType(event.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label={
                isCrop
                  ? "Sowing Date (Optional)"
                  : "Sample Date (Optional)"
              }
              type="date"
              value={sowingDate}
              onChange={(event) => setSowingDate(event.target.value)}
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Monitoring Field (Optional)"
              value={monitoringField}
              onChange={(event) =>
                setMonitoringField(event.target.value)
              }
              size="small"
              fullWidth
              placeholder="Enter field ID or field name"
            />
          </Box>
        </Paper>

        {/* FILE UPLOADS */}

        <Typography variant="h6" fontWeight={700} mb={1.5}>
          Required File Uploads
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
            alignItems: "stretch",
          }}
        >
          {/* CSV */}

          <FilePickerCard
            title={isCrop ? "Upload Crop CSV" : "Upload Soil CSV"}
            subtitle={
              isCrop
                ? "Crop field anomaly records"
                : "Soil analysis records"
            }
            required
            icon={<InsertDriveFileOutlinedIcon />}
            files={csvFiles}
            accept=".csv,text/csv"
            description={csvDescription}
            onDescriptionChange={setCsvDescription}
            onFilesChange={(files) => {
              setCsvFiles(files.slice(0, 1));
              setPrepared(false);
              setPreparedPackage(null);
              setValidationError("");
            }}
            onRemove={() => {
              setCsvFiles([]);
              setPrepared(false);
              setPreparedPackage(null);
            }}
            emptyText="Select one CSV file"
          />

          {/* HTML */}

          <FilePickerCard
            title="Upload HTML Files"
            subtitle={
              isCrop
                ? "Crop monitoring visualizations"
                : "Soil monitoring visualizations"
            }
            required
            icon={<InsertDriveFileOutlinedIcon />}
            files={htmlFiles}
            accept=".html,.htm,text/html"
            multiple
            description={htmlDescription}
            onDescriptionChange={setHtmlDescription}
            onFilesChange={(files) => {
              setHtmlFiles(files.filter(isHtmlFile));
              setPrepared(false);
              setPreparedPackage(null);
              setValidationError("");
            }}
            onRemove={(index) => {
              setHtmlFiles((current) =>
                current.filter((_, i) => i !== index)
              );
              setPrepared(false);
              setPreparedPackage(null);
            }}
            emptyText="Select one or more HTML files"
          />

          {/* TIFF FOLDER */}

          <FilePickerCard
            title="Upload TIFF Folder"
            subtitle={
              isCrop
                ? "Crop TIFF raster layers"
                : "Soil TIFF raster layers"
            }
            required
            icon={<FolderOpenOutlinedIcon />}
            files={tiffFiles}
            multiple
            directory
            description={tiffDescription}
            onDescriptionChange={setTiffDescription}
            onFilesChange={handleTiffFolderChange}
            onRemove={(index) => {
              setTiffFiles((current) =>
                current.filter((_, i) => i !== index)
              );
              setPrepared(false);
              setPreparedPackage(null);
            }}
            emptyText="Choose a folder containing TIFF files"
          />
        </Box>

        {/* VALIDATION ERROR */}

        {validationError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {validationError}
          </Alert>
        )}

        {/* ACTION BUTTONS */}

        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          justifyContent="flex-end"
          spacing={1.5}
          mt={3}
        >
          <Button
            variant="outlined"
            color="inherit"
            onClick={resetForm}
          >
            Clear Form
          </Button>

          <Button
            type="submit"
            variant="contained"
            startIcon={<CloudUploadOutlinedIcon />}
            disabled={regionsLoading || regions.length === 0}
            sx={{
              bgcolor: "#2D6A4F",
              "&:hover": {
                bgcolor: "#1B4332",
              },
            }}
          >
            Validate & Prepare Upload
          </Button>
        </Stack>
      </Box>

      {/* VALIDATED UPLOAD SUMMARY */}

      {prepared && preparedPackage && (
        <Paper
          variant="outlined"
          sx={{
            mt: 3,
            p: 3,
            borderRadius: 2.5,
            borderColor: "#40916C",
          }}
        >
          <Alert severity="success" sx={{ mb: 2 }}>
            All required files have passed frontend validation.
          </Alert>

          <Typography fontWeight={700} mb={1}>
            {isCrop ? "Crop Upload Summary" : "Soil Upload Summary"}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Region: {preparedPackage.regionName}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Region ID: {preparedPackage.regionId}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2">
            CSV: {preparedPackage.csvFile.name}
          </Typography>

          <Typography variant="body2">
            HTML files: {preparedPackage.htmlFiles.length}
          </Typography>

          <Typography variant="body2">
            TIFF files: {preparedPackage.tiffFiles.length}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Alert severity="warning">
            Frontend validation is complete, but actual file
            transmission and storage are not connected yet.
            Backend upload endpoints and their request formats
            are required before files can be uploaded to the server.
          </Alert>
        </Paper>
      )}
    </Box>
  );
}
