import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Email,
  VpnKey,
  Lock,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import {
  confirmNewPassword,
  validateEmail,
  verifyOtp,
} from "../../services/auth.service";

// Styled components
const FormPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  marginTop: theme.spacing(8),
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
}));

const FormContainer = styled("form")(({ theme }) => ({
  width: "100%",
  marginTop: theme.spacing(2),
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  margin: theme.spacing(3, 0, 2),
}));

const steps = ["Email Verification", "OTP Verification", "Reset Password"];

function ForgotPassword() {
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleNext = async () => {
    setError("");

    if (activeStep === 0) {
      // Email validation
      if (!email) {
        setError("Email is required");
        return;
      }
      if (!/\S+@\S+\.\S+/.test(email)) {
        setError("Please enter a valid email address");
        return;
      }
      try {
        await validateEmail(email);
      } catch (err) {
        setError("Email not found. Please check and try again.");
        return;
      }
    } else if (activeStep === 1) {
      // OTP validation
      if (!otp) {
        setError("OTP is required");
        return;
      }
      if (otp.length !== 4 || !/^\d+$/.test(otp)) {
        setError("OTP must be 4 digits");
        return;
      }
      try {
        await verifyOtp(email, otp);
      } catch (err) {
        setError("Invalid OTP. Please check and try again.");
        return;
      }
    } else if (activeStep === 2) {
      // Password validation
      if (!password) {
        setError("Password is required");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
      try {
        await confirmNewPassword(email, otp, password);
      } catch (err) {
        setError("Error resetting password. Please try again.");
        return;
      }
      // Simulating success message
      setError("Password successfully reset! Redirecting to login...");
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
      return;
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    setError("");
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <>
            <Typography variant="h6" align="center" gutterBottom>
              Enter your email address
            </Typography>
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />
          </>
        );
      case 1:
        return (
          <>
            <Typography variant="h6" align="center" gutterBottom>
              Enter the OTP sent to your email
            </Typography>
            <Typography
              variant="body2"
              color="textSecondary"
              align="center"
              gutterBottom
            >
              A 6-digit code has been sent to {email}
            </Typography>
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              id="otp"
              label="One-Time Password"
              name="otp"
              autoFocus
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <VpnKey />
                  </InputAdornment>
                ),
                inputProps: { maxLength: 6 },
              }}
            />
          </>
        );
      case 2:
        return (
          <>
            <Typography variant="h6" align="center" gutterBottom>
              Set your new password
            </Typography>
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="password"
              label="New Password"
              type={showPassword ? "text" : "password"}
              id="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={togglePasswordVisibility} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              variant="outlined"
              margin="normal"
              required
              fullWidth
              name="confirmPassword"
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={toggleConfirmPasswordVisibility}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </>
        );
      default:
        return "Unknown step";
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <FormPaper elevation={6}>
        <Typography component="h1" variant="h4" gutterBottom>
          Forgot Password
        </Typography>

        <Stepper
          activeStep={activeStep}
          alternativeLabel
          sx={{ width: "100%", mb: 4 }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert
            severity={error.includes("successfully") ? "success" : "error"}
            sx={{ width: "100%", mb: 2 }}
          >
            {error}
          </Alert>
        )}

        <FormContainer>
          {getStepContent(activeStep)}

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
            >
              Back
            </Button>
            <SubmitButton
              variant="contained"
              color="primary"
              onClick={handleNext}
            >
              {activeStep === steps.length - 1 ? "Reset Password" : "Next"}
            </SubmitButton>
          </Box>
        </FormContainer>
      </FormPaper>
    </Container>
  );
}

export default ForgotPassword;
