"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  OutlinedInput,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { login } from "../../services/auth.service";

export default function Login() {
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const userEmail = formData.get("email");
    const password = formData.get("password");

    if (!userEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      const response = await login(userEmail, password);

      // Store token and redirect
      const token = response.data.data; // Adjust according to your API response structure
      localStorage.setItem("token", token);

      // Redirect to home page
      window.location.href = "/";
    } catch (err) {
      setError("Invalid credentials or server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: "url('../../public/security.jpg')", // Path to your uploaded image
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Container
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          elevation={6}
          sx={{
            width: "100%",
            maxWidth: 400,
            p: 4,
            display: "flex",
            flexDirection: "column",
            gap: 3,
            backgroundColor: "rgba(255, 255, 255, 0.9)", // Semi-transparent white
            backdropFilter: "blur(5px)", // Adds a slight blur effect
            borderRadius: 2,
          }}
        >
          <Typography variant="h5" align="center" fontWeight="600" mb={2}>
            Log In
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            autoComplete="off"
          >
            <Stack spacing={3}>
              <TextField
                required
                id="email"
                name="email"
                label="Email"
                type="email"
                fullWidth
                variant="outlined"
                placeholder="Enter your email"
              />

              <FormControl variant="outlined" required fullWidth>
                <InputLabel htmlFor="password">Password</InputLabel>
                <OutlinedInput
                  id="password"
                  name="password"
                  type={isVisible ? "text" : "password"}
                  placeholder="Enter your password"
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={toggleVisibility}
                        edge="end"
                      >
                        {isVisible ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="Password"
                />
              </FormControl>

              <Box display="flex" justifyContent="flex-end">
                <Link
                  href="/forget-password"
                  variant="body2"
                  color="text.secondary"
                >
                  Forgot password?
                </Link>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="primary"
                disabled={loading}
                sx={{ py: 1.5 }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Log In"
                )}
              </Button>

              {error && (
                <FormHelperText error sx={{ textAlign: "center" }}>
                  {error}
                </FormHelperText>
              )}
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}