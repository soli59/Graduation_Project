import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Grid,
  Paper,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  IconButton,
  CircularProgress,
  Divider,
  Breadcrumbs,
  Link,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Pagination,
  Button,
} from "@mui/material";
import {
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  Camera as CameraIcon,
  CheckCircleOutline as AuthorizedIcon,
  Cancel as DeniedIcon,
  Event as EventIcon,
  Refresh as RefreshIcon,
  NotificationsActive as ActivityIcon,
  CalendarToday as CalendarIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';

export default function ActivitiesPage() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState(null);
  
  const activitiesPerPage = 10;

  useEffect(() => {
    fetchActivities();
  }, [page, statusFilter, typeFilter]);
  
  // Use debounce for search term to avoid too many requests
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page === 1) {
        fetchActivities();
      } else {
        setPage(1); // Reset to first page when search changes
      }
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchActivities = async () => {
    try {
      setIsLoading(true);
      
      // Build query params
      const params = new URLSearchParams();
      if (searchTerm) params.append('licensePlate', searchTerm);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (typeFilter !== 'ALL') params.append('type', typeFilter);
      if (startDate) params.append('startDate', startDate.toISOString().split('T')[0]);
      if (endDate) params.append('endDate', endDate.toISOString().split('T')[0]);
      params.append('page', page);
      params.append('limit', activitiesPerPage);
      
      const response = await api.get(`http://localhost:3000/all-activities?${params.toString()}`);
      
      setActivities(response.data.activities);
      setTotalPages(response.data.totalPages);
      setTotalCount(response.data.totalCount);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to fetch activities");
      setIsLoading(false);
    }
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1); // Reset to first page when filter changes
  };

  const handleTypeFilterChange = (event) => {
    setTypeFilter(event.target.value);
    setPage(1); // Reset to first page when filter changes
  };

  const handleStartDateChange = (date) => {
    setStartDate(date);
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
  };

  const handleApplyFilters = () => {
    setPage(1);
    fetchActivities();
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
    setStartDate(null);
    setEndDate(null);
    setPage(1);
  };

  const refreshActivities = () => {
    fetchActivities();
  };

  // Format activity timestamp to relative time
  const formatActivityTime = (timestamp) => {
    const activityDate = new Date(timestamp);
    const today = new Date();
    
    // Get time portion (always shown)
    const timeString = activityDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).toLowerCase(); // converts "AM/PM" to "am/pm"
  
    // Check if same day
    if (activityDate.getDate() === today.getDate() && 
        activityDate.getMonth() === today.getMonth() && 
        activityDate.getFullYear() === today.getFullYear()) {
      return timeString;
    }
    
    // Check if same year
    if (activityDate.getFullYear() === today.getFullYear()) {
      const monthDayString = `${activityDate.getMonth() + 1}/${activityDate.getDate()}`;
      return `${monthDayString} ${timeString}`;
    }
    
    // Different year - show full date
    const dateString = `${activityDate.getMonth() + 1}/${activityDate.getDate()}/${activityDate.getFullYear()}`;
    return `${dateString} ${timeString}`;
  };

  // Render activity status chip with appropriate color
  const renderActivityStatusChip = (status) => {
    let color = "default";
    let label = status;
    
    switch (status) {
      case "AUTHORIZED":
        color = "success";
        break;
      case "DENIED":
      case "ERROR":
        color = "error";
        break;
      case "WARNING":
        color = "warning";
        break;
      case "NOT_FOUND":
        color = "secondary";
        label = "NOT FOUND";
        break;
      default:
        color = "default";
    }
    
    return (
      <Chip 
        size="small" 
        label={label} 
        color={color} 
      />
    );
  };
  
  // Get appropriate icon for activity type
  const getActivityIcon = (type, status) => {
    switch (type) {
      case "SCAN":
        return <CameraIcon />;
      case "ACCESS":
        return status === "AUTHORIZED" ? <AuthorizedIcon /> : <DeniedIcon />;
      case "UPDATE":
        return <RefreshIcon />;
      default:
        return <EventIcon />;
    }
  };

  // Get activity type label
  const getActivityTypeLabel = (type) => {
    switch (type) {
      case "SCAN":
        return "License Scan";
      case "ACCESS":
        return "Access Request";
      case "UPDATE":
        return "Database Update";
      default:
        return "System Event";
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
        <Box sx={{ mb: 3, display: "flex", alignItems: "center" }}>
          <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          
          <Box>
            <Breadcrumbs aria-label="breadcrumb">
              <Link 
                underline="hover" 
                color="inherit" 
                onClick={() => navigate("/")}
                sx={{ cursor: "pointer" }}
              >
                Dashboard
              </Link>
              <Typography color="text.primary">Activities</Typography>
            </Breadcrumbs>
            
            <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
              Activity Log
            </Typography>
          </Box>
        </Box>

        <Paper elevation={3} sx={{ borderRadius: 2, mb: 3, p: 2 }}>
          <Grid container spacing={2} alignItems="center" sx={{ mb: 1 }}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search by license plate..."
                value={searchTerm}
                onChange={handleSearchChange}
                variant="outlined"
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth variant="outlined" size="small">
                <InputLabel id="status-filter-label">Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  label="Status"
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="AUTHORIZED">Authorized</MenuItem>
                  <MenuItem value="DENIED">Denied</MenuItem>
                  <MenuItem value="WARNING">Warning</MenuItem>
                  <MenuItem value="ERROR">Error</MenuItem>
                  <MenuItem value="NOT_FOUND">Not Found</MenuItem>
                  <MenuItem value="INFO">Info</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth variant="outlined" size="small">
                <InputLabel id="type-filter-label">Type</InputLabel>
                <Select
                  labelId="type-filter-label"
                  value={typeFilter}
                  onChange={handleTypeFilterChange}
                  label="Type"
                >
                  <MenuItem value="ALL">All Types</MenuItem>
                  <MenuItem value="SCAN">License Scan</MenuItem>
                  <MenuItem value="ACCESS">Access Request</MenuItem>
                  <MenuItem value="UPDATE">Database Update</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <DatePicker
                label="From Date"
                value={startDate}
                onChange={handleStartDateChange}
                slotProps={{ 
                  textField: { 
                    size: 'small',
                    fullWidth: true
                  } 
                }}
                maxDate={endDate || undefined}
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <DatePicker
                label="To Date"
                value={endDate}
                onChange={handleEndDateChange}
                slotProps={{ 
                  textField: { 
                    size: 'small',
                    fullWidth: true
                  } 
                }}
                minDate={startDate || undefined}
                maxDate={new Date()}
              />
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Button 
              variant="outlined" 
              onClick={handleClearFilters}
              disabled={!searchTerm && statusFilter === "ALL" && typeFilter === "ALL" && !startDate && !endDate}
              size="small"
              sx={{ color: 'text.secondary', borderColor: 'divider' }}
            >
              CLEAR
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleApplyFilters}
              disabled={isLoading}
              size="small"
            >
              APPLY
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={refreshActivities}
              disabled={isLoading}
              size="small"
            >
              REFRESH
            </Button>
          </Box>
        </Paper>

        <Paper elevation={3} sx={{ borderRadius: 2 }}>
          <Box sx={{ p: 3, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <ActivityIcon sx={{ color: "primary.main", mr: 1 }} />
              <Typography variant="h6">Activity Logs</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {totalCount} {totalCount === 1 ? 'activity' : 'activities'} found
            </Typography>
          </Box>
          <Divider />

          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box sx={{ p: 3 }}>
              <Typography color="error">{error}</Typography>
            </Box>
          ) : (
            <>
              <List sx={{ p: 0 }}>
                {activities.length === 0 ? (
                  <ListItem sx={{ py: 4 }}>
                    <ListItemText 
                      primary="No activities found" 
                      secondary={(searchTerm || statusFilter !== "ALL" || typeFilter !== "ALL" || startDate || endDate) ? 
                        "Try adjusting your search filters" : 
                        "Activities will appear here when they occur"}
                      primaryTypographyProps={{ align: "center", color: "text.secondary" }}
                      secondaryTypographyProps={{ align: "center" }}
                    />
                  </ListItem>
                ) : (
                  activities.map((activity) => (
                    <ListItem 
                      key={activity._id}
                      sx={{ 
                        py: 2, 
                        px: 3,
                        borderLeft: 4, 
                        borderColor: 
                          activity.status === "AUTHORIZED" ? "success.main" : 
                          activity.status === "DENIED" || activity.status === "ERROR" ? "error.main" :
                          activity.status === "WARNING" ? "warning.main" : 
                          activity.status === "INFO" ? "info.main" : 
                          "grey.300",
                        '&:hover': {
                          bgcolor: 'action.hover',
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        {getActivityIcon(activity.type, activity.status)}
                      </ListItemIcon>
                      <ListItemText 
                        primary={
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {getActivityTypeLabel(activity.type)}
                              {activity.licensePlate && ` - ${activity.licensePlate}`}
                            </Typography>
                            {renderActivityStatusChip(activity.status)}
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                              {activity.message || "No additional details"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic" }}>
                              {formatActivityTime(activity.timestamp)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))
                )}
              </List>
              
              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                  <Pagination 
                    count={totalPages} 
                    page={page}
                    onChange={handlePageChange}
                    color="primary"
                  />
                </Box>
              )}
            </>
          )}
        </Paper>
      </Box>
    </LocalizationProvider>
  );
}