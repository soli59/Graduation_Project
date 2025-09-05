import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Divider,
  useMediaQuery,
  useTheme,
  Stack,
  IconButton,
  Tooltip,
  Fade,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  DirectionsCar as CarIcon,
  Camera as CameraIcon,
  DataArray as DatabaseIcon,
  Upload as UploadIcon,
  CheckCircle as SuccessIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon,
  NotificationsActive as ActivityIcon,
  CheckCircleOutline as AuthorizedIcon,
  Cancel as DeniedIcon,
  History as HistoryIcon,
  Event as EventIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LogoutOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

export default function Home() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [processingResult, setProcessingResult] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [carDatabase, setCarDatabase] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [recentActivities, setRecentActivities] = useState([]);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState(null);
  const [user, setUser] = useState(null);
  const [userDatabase, setUserDatabase] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/user");
        setUser(response.data.data);
      } catch (err) {
        console.log(err);
      }
    };

    fetchUser();
  }, []);
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const carsResponse = await api.get("/cars");
        setCarDatabase(carsResponse.data);

        const activitiesResponse = await api.get("/activities");
        setRecentActivities(activitiesResponse.data);

        const usersResponse = await api.get("/users");
        setUserDatabase(usersResponse.data.data);

        setIsLoading(false);
      } catch (err) {
        setErrors({ msg: "Failed to fetch data", tab: activeTab });
        setIsLoading(false);
      }
    };

    fetchData();
  }, [refreshKey, activeTab]);

  // Clean up object URL when component unmounts or when previewUrl changes
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setProcessingResult(null);
      setErrors(null);
    }
  };

  const processImage = async () => {
    if (!selectedFile) {
      setErrors({ msg: "Please select an image first", tab: 0 });
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setIsLoading(true);
      const response = await api.post("/process-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProcessingResult(response.data);

      const newActivity = {
        _id: Date.now().toString(),
        type: "SCAN",
        status: "AUTHORIZED",
        licensePlate: response.data.data.licensePlate,
        timestamp: new Date().toISOString(),
      };

      setRecentActivities((prevActivities) =>
        [newActivity, ...prevActivities].slice(0, 10)
      );

      setIsLoading(false);
    } catch (err) {
      const errorStatus = err.response?.status === 404 ? "NOT_FOUND" : "ERROR";
      const errorMessage =
        err.response?.data?.error || "Failed to process image";

      const errorActivity = {
        _id: Date.now().toString(),
        type: "SCAN",
        status: errorStatus,
        licensePlate: err.response?.data?.licensePlate || "Unknown",
        timestamp: new Date().toISOString(),
      };

      setRecentActivities((prevActivities) =>
        [errorActivity, ...prevActivities].slice(0, 10)
      );

      setErrors({
        msg: errorMessage,
        tab: 0,
      });
      setProcessingResult(null);
      setIsLoading(false);
    }
  };

  const refreshDatabase = () => {
    setRefreshKey((prevKey) => prevKey + 1);
  };

  const VehicleDialog = ({ open, onClose, vehicle, refreshDatabase }) => {
    const [formData, setFormData] = useState({
      licensePlate: "",
      owner: "",
      carModel: "",
      carManufacturer: "",
      carColor: "",
      yearOfMake: "",
      registrationDate: "",
      expireDate: "",
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
      if (vehicle) {
        setFormData({
          licensePlate: vehicle.licensePlate || "",
          owner: vehicle.owner || "",
          carModel: vehicle.carModel || "",
          carManufacturer: vehicle.carManufacturer || "",
          carColor: vehicle.carColor || "",
          yearOfMake: vehicle.yearOfMake || "",
          registrationDate: vehicle.registrationDate || "",
          expireDate: vehicle.expireDate || "",
        });
      } else {
        setFormData({
          licensePlate: "",
          owner: "",
          carModel: "",
          carManufacturer: "",
          carColor: "",
          yearOfMake: "",
          registrationDate: "",
          expireDate: "",
        });
      }
    }, [vehicle]);

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
      const newErrors = {};
      if (!formData.licensePlate)
        newErrors.licensePlate = "License plate is required";
      if (!formData.owner) newErrors.owner = "Owner name is required";
      return newErrors;
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      const validationErrors = validateForm();
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setIsSubmitting(true);
      try {
        if (vehicle) {
          await api.put(`/cars/${vehicle._id}`, formData);
        } else {
          await api.post("/cars", formData);
        }
        refreshDatabase();
        onClose();
      } catch (error) {
        console.error("Error saving vehicle:", error);
        setErrors({
          submit: error.response?.data?.error || "Failed to save vehicle",
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {vehicle ? "Edit Vehicle" : "Add New Vehicle"}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="License Plate"
                  name="licensePlate"
                  value={formData.licensePlate}
                  onChange={handleChange}
                  error={!!errors.licensePlate}
                  helperText={errors.licensePlate}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Owner"
                  name="owner"
                  value={formData.owner}
                  onChange={handleChange}
                  error={!!errors.owner}
                  helperText={errors.owner}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Manufacturer"
                  name="carManufacturer"
                  value={formData.carManufacturer}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Model"
                  name="carModel"
                  value={formData.carModel}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Color"
                  name="carColor"
                  value={formData.carColor}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Year of Make"
                  name="yearOfMake"
                  type="number"
                  value={formData.yearOfMake}
                  onChange={handleChange}
                  inputProps={{ min: 1900, max: new Date().getFullYear() }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Registration Date"
                  name="registrationDate"
                  type="date"
                  value={formData.registrationDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Expiration Date"
                  name="expireDate"
                  type="date"
                  value={formData.expireDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
            {errors.submit && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.submit}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            color="primary"
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? <CircularProgress size={24} /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const UserDialog = ({ open, onClose, userData, refreshUsers }) => {
    const [formData, setFormData] = useState({
      email: "",
      permission: "admin",
      password: "",
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
      if (userData) {
        setFormData({
          email: userData.email || "",
          permission: userData.permission,
        });
      }
    }, [userData]);

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      try {
        if (userData) {
          await api.put(`/users/${userData._id}`, formData);
        } else {
          await api.post("/users", formData);
        }
        refreshUsers();
        onClose();
      } catch (err) {
        setErrors({ submit: "Failed to save user" });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>{userData ? "Edit User" : "Add New User"}</DialogTitle>
        <DialogContent>
          <TextField
            label="Email"
            name="email"
            fullWidth
            value={formData.email}
            onChange={handleChange}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Permission</InputLabel>
            <Select
              name="permission"
              value={formData.permission}
              onChange={handleChange}
            >
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="super-admin">Super Admin</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Password"
            name="password"
            fullWidth
            type="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
          />
          {errors.submit && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errors.submit}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? <CircularProgress size={24} /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const DeleteConfirmation = ({
    open,
    onClose,
    onConfirm,
    itemLabel,
    itemType,
  }) => {
    return (
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Delete {itemType}</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the {itemType.toLowerCase()}{" "}
            <strong>{itemLabel}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const renderVehicleDetails = () => {
    if (!processingResult?.data) return null;
    const {
      owner,
      carModel,
      carColor,
      carManufacturer,
      yearOfMake,
      licensePlate,
      registrationDate,
      expireDate,
    } = processingResult.data;

    const isExpired = new Date(expireDate) < new Date();

    return (
      <Paper elevation={3} sx={{ mt: 4, p: 4, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <CarIcon sx={{ fontSize: 36, mr: 2, color: "primary.main" }} />
          <Typography variant="h4" component="h2">
            Vehicle Details
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2,
                  background: theme.palette.background.default,
                  height: "100%",
                }}
              >
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{ color: "primary.main" }}
                >
                  Identity
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" color="text.secondary">
                      License Plate
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                      {licensePlate}
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle1" color="text.secondary">
                      Owner
                    </Typography>
                    <Typography variant="h6">{owner}</Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                      <Box
                        sx={{
                          borderRadius: "50%",
                          width: 16,
                          height: 16,
                          backgroundColor: isExpired
                            ? "error.main"
                            : "success.main",
                          mr: 1,
                        }}
                      />
                      <Typography>
                        {isExpired
                          ? "Registration Expired"
                          : "Registration Valid"}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2,
                  background: theme.palette.background.default,
                  height: "100%",
                }}
              >
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{ color: "primary.main" }}
                >
                  Vehicle Specifications
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" color="text.secondary">
                      Manufacturer
                    </Typography>
                    <Typography variant="h6">{carManufacturer}</Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="subtitle1" color="text.secondary">
                      Model
                    </Typography>
                    <Typography variant="h6">{carModel}</Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="subtitle1" color="text.secondary">
                      Color
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: "50%",
                          backgroundColor: carColor.toLowerCase(),
                          border: "1px solid rgba(0,0,0,0.1)",
                          mr: 1,
                        }}
                      />
                      <Typography variant="h6">{carColor}</Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="subtitle1" color="text.secondary">
                      Year
                    </Typography>
                    <Typography variant="h6">{yearOfMake}</Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 2,
                background: theme.palette.background.default,
              }}
            >
              <Typography
                variant="h5"
                gutterBottom
                sx={{ color: "primary.main" }}
              >
                Registration Details
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" color="text.secondary">
                    Registration Date
                  </Typography>
                  <Typography variant="h6">
                    {new Date(registrationDate).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" color="text.secondary">
                    Expiration Date
                  </Typography>
                  <Typography
                    variant="h6"
                    color={isExpired ? "error.main" : "text.primary"}
                  >
                    {new Date(expireDate).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Paper>
    );
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setErrors(null);
  };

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

    return <Chip size="small" label={label} color={color} />;
  };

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

  const formatActivityTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  const renderRecentActivities = () => {
    return (
      <Paper elevation={3} sx={{ borderRadius: 2, mt: { xs: 2, md: 4 } }}>
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <ActivityIcon sx={{ color: "primary.main", mr: 1 }} />
            <Typography variant="h6">Recent Activities</Typography>
          </Box>

          <List sx={{ p: 0 }}>
            {recentActivities.length === 0 ? (
              <ListItem sx={{ py: 2 }}>
                <ListItemText
                  primary="No recent activities"
                  secondary="Activities will appear here when they occur"
                  primaryTypographyProps={{ color: "text.secondary" }}
                />
              </ListItem>
            ) : (
              recentActivities.slice(0, 4).map((activity) => (
                <ListItem
                  key={activity._id}
                  sx={{
                    py: 1.5,
                    px: 2,
                    borderLeft: 3,
                    borderColor:
                      activity.status === "AUTHORIZED"
                        ? "success.main"
                        : activity.status === "DENIED" ||
                          activity.status === "ERROR"
                        ? "error.main"
                        : activity.status === "WARNING"
                        ? "warning.main"
                        : "grey.300",
                    mb: 1,
                    bgcolor: "background.paper",
                    borderRadius: 1,
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {getActivityIcon(activity.type, activity.status)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {activity.type === "SCAN"
                            ? "License Scan"
                            : activity.type === "ACCESS"
                            ? "Access Request"
                            : activity.type === "UPDATE"
                            ? "Database Update"
                            : "System Event"}
                        </Typography>
                        {renderActivityStatusChip(activity.status)}
                      </Box>
                    }
                    secondary={
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mt: 0.5,
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          {activity.licensePlate &&
                            `License: ${activity.licensePlate}`}
                          {activity.message && ` - ${activity.message}`}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontStyle: "italic" }}
                        >
                          {formatActivityTime(activity.timestamp)}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))
            )}
          </List>

          {recentActivities.length > 4 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
              <Button
                startIcon={<HistoryIcon />}
                color="primary"
                size="small"
                onClick={() => navigate("/activities")}
              >
                View All Activities
              </Button>
            </Box>
          )}
        </Box>
      </Paper>
    );
  };

  return (
    <Box
      sx={{
        bgcolor: theme.palette.mode === "light" ? "#f5f5f5" : "#121212",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar>
          <CarIcon sx={{ fontSize: 28, mr: 2 }} />
          <Typography
            variant="h5"
            component="h1"
            sx={{ flexGrow: 1, fontWeight: 600 }}
          >
            Vehicle Management System
          </Typography>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            textColor="inherit"
            indicatorColor="secondary"
            sx={{
              display: { xs: "none", md: "flex" },
            }}
          >
            <Tab
              icon={<CameraIcon sx={{ mb: 0.5 }} />}
              iconPosition="start"
              label="License Scanner"
            />
            <Tab
              icon={<DatabaseIcon sx={{ mb: 0.5 }} />}
              iconPosition="start"
              label="Vehicle Database"
            />
            <Tab
              icon={<AuthorizedIcon sx={{ mb: 0.5 }} />} // or any icon you like
              iconPosition="start"
              label="Users"
            />
              
          </Tabs>
          <Button color='error' onClick={()=>{
          localStorage.clear()
          window.location='/'
        }}>
         Logout
        </Button>
        </Toolbar>
      </AppBar>

      {/* Mobile tabs */}
      <Box
        sx={{
          display: { xs: "block", md: "none" },
          bgcolor: "background.paper",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          centered
          variant="fullWidth"
        >
          <Tab icon={<CameraIcon />} label="Scanner" />
          <Tab icon={<DatabaseIcon />} label="Database" />
          <Tab icon={<AuthorizedIcon />} label="Users" />
          

        </Tabs>
        <Button onClick={()=>{
          localStorage.clear()
          window.location='/'
        }}>
         Logout
        </Button>
      </Box>

      <Box sx={{ width: "100%", py: 4, px: { xs: 2, sm: 4 } }}>
        {activeTab === 0 && (
          <>
            <Grid container spacing={3}>
              <Grid item xs={12} md={5} lg={4}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    height: "100%",
                  }}
                >
                  <Typography variant="h5" gutterBottom>
                    License Plate Scanner
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                  >
                    Upload a clear image of a vehicle license plate to retrieve
                    vehicle information.
                  </Typography>

                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <input
                      accept="image/*"
                      style={{ display: "none" }}
                      id="raised-button-file"
                      type="file"
                      onChange={handleFileChange}
                    />

                    <label htmlFor="raised-button-file">
                      <Paper
                        variant="outlined"
                        sx={{
                          height: 240,
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          alignItems: "center",
                          cursor: "pointer",
                          mb: 2,
                          backgroundImage: previewUrl
                            ? `url(${previewUrl})`
                            : "none",
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          position: "relative",
                          overflow: "hidden",
                        }}
                      >
                        {!previewUrl && (
                          <>
                            <UploadIcon
                              sx={{
                                fontSize: 60,
                                color: "text.secondary",
                                mb: 2,
                              }}
                            />
                            <Typography align="center" color="text.secondary">
                              Click to upload vehicle image
                            </Typography>
                          </>
                        )}

                        {previewUrl && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              backgroundColor: "rgba(0,0,0,0.5)",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              opacity: 0,
                              transition: "0.3s",
                              "&:hover": {
                                opacity: 1,
                              },
                            }}
                          >
                            <Typography color="white">Change Image</Typography>
                          </Box>
                        )}
                      </Paper>
                    </label>

                    {selectedFile && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        align="center"
                      >
                        {selectedFile.name}
                      </Typography>
                    )}

                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<SearchIcon />}
                      onClick={processImage}
                      disabled={!selectedFile || isLoading}
                      sx={{ mt: 1 }}
                    >
                      {isLoading ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        "Scan License Plate"
                      )}
                    </Button>

                    {errors && errors.tab === 0 && (
                      <Alert severity="error" sx={{ mt: 2 }}>
                        {errors.msg}
                      </Alert>
                    )}

                    {processingResult && (
                      <Alert
                        icon={<SuccessIcon fontSize="inherit" />}
                        severity="success"
                        sx={{ mt: 2 }}
                      >
                        {processingResult.message}
                      </Alert>
                    )}
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} md={7} lg={8}>
                {isLoading && !processingResult && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "100%",
                      minHeight: 300,
                    }}
                  >
                    <CircularProgress size={60} />
                    <Typography sx={{ mt: 2 }}>
                      Scanning license plate...
                    </Typography>
                  </Box>
                )}

                {renderVehicleDetails()}

                {!processingResult && !isLoading && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "100%",
                      minHeight: 300,
                    }}
                  >
                    <InfoIcon
                      sx={{ fontSize: 60, color: "text.secondary", mb: 2 }}
                    />
                    <Typography
                      variant="h6"
                      align="center"
                      color="text.secondary"
                    >
                      Upload and scan a license plate to see vehicle details
                      here
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>

            {renderRecentActivities()}
          </>
        )}

        {activeTab === 1 && (
          <>
            <Paper elevation={3} sx={{ borderRadius: 2 }}>
              <Box
                sx={{
                  p: 3,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="h5">Vehicle Database</Typography>
                <Box>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    disabled={user?.permission !== "super-admin"}
                    onClick={() => {
                      setEditingVehicle(null);
                      setOpenDialog(true);
                    }}
                    sx={{ mr: 1 }}
                  >
                    Add Vehicle
                  </Button>
                  <Tooltip title="Refresh data">
                    <IconButton onClick={refreshDatabase} disabled={isLoading}>
                      <RefreshIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Divider />

              <TableContainer>
                {isLoading ? (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 6 }}
                  >
                    <CircularProgress />
                  </Box>
                ) : errors && errors.tab === 1 ? (
                  <Alert severity="error" sx={{ m: 3 }}>
                    {errors.msg}
                  </Alert>
                ) : (
                  <Fade in={!isLoading}>
                    <Table sx={{ minWidth: 650 }}>
                      <TableHead>
                        <TableRow>
                          <TableCell>License Plate</TableCell>
                          <TableCell>Owner</TableCell>
                          <TableCell>Car Model</TableCell>
                          <TableCell>Manufacturer</TableCell>
                          <TableCell>Year</TableCell>
                          <TableCell align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {carDatabase.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              align="center"
                              sx={{ py: 4 }}
                            >
                              <Typography color="text.secondary">
                                No vehicles found in database
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          carDatabase.map((vehicle) => (
                            <TableRow key={vehicle._id} hover>
                              <TableCell component="th" scope="row">
                                <Box
                                  sx={{ display: "flex", alignItems: "center" }}
                                >
                                  <CarIcon
                                    sx={{ mr: 1, color: "primary.light" }}
                                  />
                                  <Typography fontWeight="medium">
                                    {vehicle.licensePlate}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>{vehicle.owner}</TableCell>
                              <TableCell>{vehicle.carModel}</TableCell>
                              <TableCell>{vehicle.carManufacturer}</TableCell>
                              <TableCell>{vehicle.yearOfMake}</TableCell>
                              <TableCell align="right">
                                <IconButton
                                  onClick={() => {
                                    setEditingVehicle(vehicle);
                                    setOpenDialog(true);
                                  }}
                                  disabled={user?.permission !== "super-admin"}
                                  color="primary"
                                >
                                  <EditIcon />
                                </IconButton>
                                <IconButton
                                  onClick={() => {
                                    setVehicleToDelete(vehicle);
                                    setDeleteConfirmOpen(true);
                                  }}
                                  disabled={user?.permission !== "super-admin"}
                                  color="error"
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Fade>
                )}
              </TableContainer>
            </Paper>

            <VehicleDialog
              open={openDialog}
              onClose={() => setOpenDialog(false)}
              vehicle={editingVehicle}
              refreshDatabase={refreshDatabase}
            />

            <DeleteConfirmation
              open={deleteConfirmOpen}
              onClose={() => setDeleteConfirmOpen(false)}
              onConfirm={async () => {
                try {
                  await api.delete(`/cars/${vehicleToDelete._id}`);
                  refreshDatabase();
                } catch (error) {
                  console.error("Error deleting vehicle:", error);
                  setErrors({ msg: "Failed to delete vehicle", tab: 1 });
                }
              }}
              vehicle={vehicleToDelete}
              itemType="Vehicle"
              itemLabel={vehicleToDelete?.licensePlate}
            />
          </>
        )}

        {activeTab === 2 && (
          <Paper elevation={3} sx={{ borderRadius: 2 }}>
            <Box
              sx={{
                p: 3,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h5">Users</Typography>
              <Button
                variant="contained"
                onClick={() => {
                  setEditingUser(null);
                  setOpenUserDialog(true);
                }}
                disabled={user?.permission !== "super-admin"}
              >
                Add User
              </Button>
            </Box>
            <Divider />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Email</TableCell>
                    <TableCell>Permission</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {userDatabase.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center">
                        No users found
                      </TableCell>
                    </TableRow>
                  ) : (
                    userDatabase.map((u) => (
                      <TableRow key={u._id}>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>{u.permission}</TableCell>
                        <TableCell align="right">
                          <IconButton
                            onClick={() => {
                              setEditingUser(u);
                              setOpenUserDialog(true);
                            }}
                            disabled={user?.permission !== "super-admin"}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            onClick={() => {
                              setDeleteConfirmOpen(true);
                              setUserToDelete(u);
                            }}
                            color="error"
                            disabled={user?.permission !== "super-admin"}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <UserDialog
              open={openUserDialog}
              onClose={() => setOpenUserDialog(false)}
              userData={editingUser}
              refreshUsers={() => setRefreshKey((prev) => prev + 1)}
            />
            <DeleteConfirmation
              open={deleteConfirmOpen}
              onClose={() => setDeleteConfirmOpen(false)}
              onConfirm={async () => {
                try {
                  await api.delete(`/users/${userToDelete._id}`);
                  refreshDatabase();
                } catch (error) {
                  console.error("Error deleting user:", error);
                  setErrors({ msg: "Failed to delete user", tab: 2 });
                }
              }}
              itemLabel={userToDelete?.email}
              itemType="User"
            />
          </Paper>
        )}
      </Box>
    </Box>
  );
}
