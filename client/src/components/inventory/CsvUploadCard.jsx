import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Divider,
  Grid2,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { uploadProductsCsv } from '../../services/productService';
import { extractErrorMessage } from '../../services/api';
import { MAX_CSV_SIZE_BYTES, SAMPLE_CSV_CONTENT } from '../../utils/constants';
import { downloadTextFile, formatFileSize, formatNumber } from '../../utils/formatters';

const SUMMARY_ITEMS = [
  { key: 'totalRows', label: 'Total Rows', color: '#0F172A', bg: '#F8FAFC', border: '#E2E8F0' },
  { key: 'validRows', label: 'Valid Rows', color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' },
  { key: 'invalidRows', label: 'Invalid Rows', color: '#DC2626', bg: '#FEF2F2', border: '#FECACA' },
  {
    key: 'duplicatesRemoved',
    label: 'Duplicates Removed',
    color: '#B45309',
    bg: '#FFFBEB',
    border: '#FDE68A',
  },
  {
    key: 'existingSkipped',
    label: 'Existing Skipped',
    color: '#475569',
    bg: '#F1F5F9',
    border: '#CBD5E1',
  },
  {
    key: 'insertedCount',
    label: 'Inserted',
    color: '#15803D',
    bg: '#F0FDF4',
    border: '#BBF7D0',
  },
];

const CsvUploadCard = ({ onUploadSuccess, onNotify }) => {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [showErrors, setShowErrors] = useState(false);

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    const isCsvExt = file.name.toLowerCase().endsWith('.csv');
    if (!isCsvExt) {
      return 'Invalid file type. Please select a .csv file.';
    }
    if (file.size === 0) {
      return 'The selected CSV file is empty.';
    }
    if (file.size > MAX_CSV_SIZE_BYTES) {
      return `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 5 MB.`;
    }
    return '';
  };

  const handleFileChosen = (file) => {
    setError('');
    setSummary(null);
    setShowErrors(false);
    setProgress(0);

    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      if (onNotify) onNotify(validationError, 'error');
      return;
    }
    setSelectedFile(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) handleFileChosen(file);
    // Reset native input so selecting the same file again still triggers onChange
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (uploading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) handleFileChosen(file);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setError('');
    setSummary(null);
    setProgress(0);
    setShowErrors(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!selectedFile || uploading) return;

    setUploading(true);
    setError('');
    setProgress(0);
    setSummary(null);

    try {
      const response = await uploadProductsCsv(selectedFile, (percent) => {
        setProgress(percent);
      });
      setProgress(100);
      setSummary(response.summary);
      if (response.summary?.errors?.length > 0) {
        setShowErrors(true);
      }
      if (onNotify) {
        const severity = response.summary?.insertedCount > 0 ? 'success' : 'info';
        onNotify(response.message || 'CSV processed successfully.', severity);
      }
      if (onUploadSuccess) {
        onUploadSuccess(response.summary);
      }
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to upload CSV file.');
      setError(message);
      setProgress(0);
      if (onNotify) onNotify(message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadSample = () => {
    downloadTextFile(SAMPLE_CSV_CONTENT, 'sample-products.csv');
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6">Bulk CSV Upload</Typography>
            <Typography variant="body2">
              Required columns: <strong>product_name, sku, category, stock_qty</strong>
            </Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadOutlinedIcon />}
            onClick={handleDownloadSample}
          >
            Download Sample CSV
          </Button>
        </Box>

        {/* Drag & drop area */}
        <Box
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Upload CSV file area"
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          sx={{
            border: '2px dashed',
            borderColor: isDragging ? 'primary.main' : selectedFile ? '#93C5FD' : '#CBD5E1',
            borderRadius: 2.5,
            bgcolor: isDragging ? '#EFF6FF' : selectedFile ? '#F8FAFF' : '#F8FAFC',
            p: { xs: 2.5, sm: 3.5 },
            textAlign: 'center',
            cursor: uploading ? 'default' : 'pointer',
            transition: 'border-color 0.15s ease, background-color 0.15s ease',
            '&:hover': uploading
              ? undefined
              : {
                  borderColor: 'primary.main',
                  bgcolor: '#EFF6FF',
                },
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={handleInputChange}
          />

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              bgcolor: '#EFF6FF',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5,
            }}
          >
            <CloudUploadOutlinedIcon />
          </Box>

          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0F172A' }}>
            {isDragging ? 'Drop your CSV file here' : 'Drag and drop your CSV file here'}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            or <strong style={{ color: '#2563EB' }}>click to browse</strong> from your computer (max 5 MB)
          </Typography>
        </Box>

        {/* Selected file bar */}
        {selectedFile && (
          <Box
            sx={{
              mt: 2,
              p: 1.75,
              borderRadius: 2,
              border: '1px solid #E2E8F0',
              bgcolor: '#FFFFFF',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 1.5,
                  bgcolor: '#EFF6FF',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <InsertDriveFileOutlinedIcon fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ color: '#0F172A' }} noWrap>
                  {selectedFile.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {formatFileSize(selectedFile.size)}
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                startIcon={<DeleteOutlineIcon />}
                onClick={handleReset}
                disabled={uploading}
              >
                Reset
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<CloudUploadOutlinedIcon />}
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Upload CSV'}
              </Button>
            </Stack>
          </Box>
        )}

        {/* Upload progress */}
        {uploading && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                {progress < 100 ? 'Uploading CSV file...' : 'Validating and saving to database...'}
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {progress}%
              </Typography>
            </Box>
            <LinearProgress
              variant={progress < 100 ? 'determinate' : 'indeterminate'}
              value={progress}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        )}

        {/* Error banner */}
        {error && (
          <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Upload processing summary */}
        {summary && (
          <Box sx={{ mt: 2.5 }}>
            <Divider sx={{ mb: 2 }} />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mb: 1.5,
              }}
            >
              <CheckCircleOutlineIcon
                fontSize="small"
                sx={{ color: summary.insertedCount > 0 ? 'success.main' : 'primary.main' }}
              />
              <Typography variant="subtitle2" sx={{ color: '#0F172A' }}>
                Upload Summary
              </Typography>
            </Box>

            <Grid2 container spacing={1.5}>
              {SUMMARY_ITEMS.map((item) => (
                <Grid2 key={item.key} size={{ xs: 6, sm: 4, md: 2 }}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: item.bg,
                      border: `1px solid ${item.border}`,
                      textAlign: 'center',
                    }}
                  >
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 700, color: item.color, lineHeight: 1.2 }}
                    >
                      {formatNumber(summary[item.key] ?? 0)}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: '#475569', fontWeight: 500, display: 'block', mt: 0.25 }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                </Grid2>
              ))}
            </Grid2>

            {/* Expandable validation error details */}
            {summary.errors?.length > 0 && (
              <Box
                sx={{
                  mt: 2,
                  borderRadius: 2,
                  border: '1px solid #FECACA',
                  bgcolor: '#FEF2F2',
                  overflow: 'hidden',
                }}
              >
                <Box
                  onClick={() => setShowErrors((prev) => !prev)}
                  sx={{
                    px: 2,
                    py: 1.25,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ color: '#991B1B' }}>
                    Rejected Row Details ({summary.invalidRows} invalid row
                    {summary.invalidRows === 1 ? '' : 's'})
                  </Typography>
                  <IconButton size="small" sx={{ color: '#991B1B' }} aria-label="Toggle error list">
                    {showErrors ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                  </IconButton>
                </Box>
                <Collapse in={showErrors}>
                  <Divider sx={{ borderColor: '#FECACA' }} />
                  <Box sx={{ px: 2, py: 1.5, maxHeight: 220, overflowY: 'auto' }}>
                    {summary.errors.map((item, idx) => (
                      <Typography
                        key={`${item.row}-${idx}`}
                        variant="caption"
                        component="div"
                        sx={{ color: '#7F1D1D', mb: 0.5 }}
                      >
                        <strong>Row {item.row}</strong>
                        {item.sku ? ` (${item.sku})` : ''}: {item.reasons.join('; ')}
                      </Typography>
                    ))}
                    {summary.errorsTruncated && (
                      <Typography variant="caption" sx={{ color: '#991B1B', fontStyle: 'italic' }}>
                        Showing the first {summary.errors.length} invalid rows.
                      </Typography>
                    )}
                  </Box>
                </Collapse>
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default CsvUploadCard;
