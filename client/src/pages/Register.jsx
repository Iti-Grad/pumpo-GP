import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../../../shared/registerSchema";
import {
  Box,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Divider,
  Link,
} from "@mui/material";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Link as RouterLink } from "react-router-dom";
import SocialButtons from "../components/SocialButtons";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data) => {
    console.log("Register data:", data);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        px: { xs: 3, sm: 6 },
        py: 4,
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ width: "100%", maxWidth: 480 }}
      >
        <Typography
          sx={{
            color: "#C6F135",
            fontStyle: "italic",
            fontWeight: 900,
            fontSize: "1.5rem",
            mb: 0.5,
          }}
        >
          Pumpo
        </Typography>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Create Account
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Join the Pumpo community. Start your fitness journey.
        </Typography>

        {/* Name */}
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", letterSpacing: 1 }}
        >
          FULL NAME
        </Typography>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="John Doe"
              error={!!errors.name}
              helperText={errors.name?.message}
              sx={{ mt: 0.5, mb: 2 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <PersonOutlinedIcon sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        {/* Email */}
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", letterSpacing: 1 }}
        >
          EMAIL ADDRESS
        </Typography>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="athlete@ironpulse.fit"
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mt: 0.5, mb: 2 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <EmailOutlinedIcon sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        {/* Password */}
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", letterSpacing: 1 }}
        >
          PASSWORD
        </Typography>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ mt: 0.5, mb: 2 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? (
                          <VisibilityIcon sx={{ color: "text.secondary" }} />
                        ) : (
                          <VisibilityOffIcon sx={{ color: "text.secondary" }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        {/* Confirm Password */}
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", letterSpacing: 1 }}
        >
          CONFIRM PASSWORD
        </Typography>
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              type={showConfirm ? "text" : "password"}
              placeholder="••••••••"
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              sx={{ mt: 0.5, mb: 3 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirm(!showConfirm)}
                        edge="end"
                      >
                        {showConfirm ? (
                          <VisibilityIcon sx={{ color: "text.secondary" }} />
                        ) : (
                          <VisibilityOffIcon sx={{ color: "text.secondary" }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          sx={{ mb: 3 }}
        >
          CREATE ACCOUNT
        </Button>

        <Divider
          sx={{
            mb: 3,
            color: "text.secondary",
            fontSize: "0.7rem",
            letterSpacing: 2,
          }}
        >
          OR CONTINUE WITH
        </Divider>

        <SocialButtons />

        <Typography align="center" sx={{ mt: 3, fontSize: "0.9rem" }}>
          Already a member?{" "}
          <Link
            component={RouterLink}
            to="/login"
            sx={{ color: "primary.main", fontWeight: 700 }}
          >
            Login Now
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}