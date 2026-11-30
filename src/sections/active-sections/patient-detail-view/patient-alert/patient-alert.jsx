import { alpha, Box, Card, CardContent, CardHeader, Stack, Typography } from "@mui/material";
import { ChartLoading } from "src/components/chart";
import { Label } from "src/components/label";
import { fDateTime } from "src/utils/format-time"; // Minimal's built-in date formatter

// ─── Alert status config ───────────────────────────────────────────────────────
// Maps alert.status → Minimal UI semantic color tokens


const ALERT_CONFIG = {
    critical: {
        color: "error",
        hex: "#FF5630",
        label: "Critical",
        icon: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01",
    },
    high: {
        color: "warning",
        hex: "#FFAB00",
        label: "High",
        icon: "M12 2a10 10 0 100 20A10 10 0 0012 2zm0 6v4m0 4h.01",
    },
    low: {
        color: "info",
        hex: "#00B8D9",
        label: "Low",
        icon: "M12 2a10 10 0 100 20A10 10 0 0012 2zm0 6v4m0 4h.01",
    },
    normal: {
        color: "success",
        hex: "#36B37E",
        label: "Normal",
        icon: "M20 6L9 17l-5-5",
    },
};

// ─── Tiny inline SVG icon ──────────────────────────────────────────────────────
function AlertIcon({ d, color, size = 16 }) {
    return (
        <Box
            component="svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            sx={{ flexShrink: 0 }}
        >
            <path d={d} />
        </Box>
    );
}

function AlertsEmpty() {
    return (
        <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
            sx={{ py: 5, px: 3 }}
        >
            <Box
                sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "text.disabled",
                }}
            >
                <AlertIcon
                    d={ALERT_CONFIG.critical.icon}
                    color="currentColor"
                    size={20}
                />
            </Box>
            <Typography variant="body2" color="text.primary">
                No active alerts for this patient
            </Typography>
        </Stack>
    );
}

// ─── Single alert row ──────────────────────────────────────────────────────────
function AlertItem({ alert }) {
    const cfg = ALERT_CONFIG[alert.status] ?? ALERT_CONFIG.normal;

    return (
        <Stack
            direction="row"
            alignItems="flex-start"
            spacing={1.5}
            sx={{
                p: 1.5,
                my: 1,
                borderRadius: 1.5,
                bgcolor: (theme) => alpha(cfg.hex, 0.06),
                border: "1px solid",
                borderColor: (theme) => alpha(cfg.hex, 0.2),
            }}
        >
            {/* Icon bubble */}
            <Box
                sx={{
                    mt: 0.2,
                    width: 30,
                    height: 30,
                    borderRadius: 1,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: (theme) => alpha(cfg.hex, 0.12),
                    color: cfg.hex,
                }}
            >
                <AlertIcon d={cfg.icon} color={cfg.hex} size={14} />
            </Box>

            {/* Content */}
            <Box flex={1} minWidth={0}>
                {/* Label + status chip */}
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                    mb={0.5}
                >
                    <Typography
                        variant="subtitle2"
                        noWrap
                        sx={{ color: cfg.hex, fontSize: 13 }}
                    >
                        {alert.label}
                    </Typography>

                    <Label label={cfg.label} color={cfg.color}>{cfg.label}</Label>
                </Stack>

                {/* Message */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: 12, lineHeight: 1.5, mb: 0.5 }}
                >
                    {alert.message}
                </Typography>

                {/* Timestamp */}
                <Typography variant="caption" color="text.disabled">
                    {fDateTime(alert.recorded_at)}
                </Typography>
            </Box>
        </Stack>
    );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function PatientAlerts({ alertLoading ,data}) {

    const alerts = data?.alerts;

    const hasAlerts = Array.isArray(alerts) && alerts.length > 0;

    const criticalCount = hasAlerts
        ? alerts.filter((a) => a.status === "critical").length
        : 0;

    const renderAlertLoading = (
        <Card>
            <CardContent sx={{ position: "relative", height: "475px" }}>
                <ChartLoading sx={{ borderRadius: "8px" }} />
            </CardContent>
        </Card>
    )

    if (alertLoading) return renderAlertLoading

    return (
        <Card>
            <CardHeader
                title="Alerts"
                titleTypographyProps={{ variant: "subtitle1", fontWeight: 700 }}
                action={
                    hasAlerts ? (
                        <Label
                            color={criticalCount > 0 ? "error" : "warning"}
                        >
                            {alerts.length}
                        </Label>

                    ) : null
                }
                sx={{ pb: hasAlerts ? 0 : 1 }}
            />

            {!hasAlerts ? (
                <AlertsEmpty />
            ) : (
                <Stack spacing={1} sx={{ px: 2, pb: 3, pt: 1 }}>
                    {alerts.map((alert) => (
                        <AlertItem key={alert._id} alert={alert} />
                    ))}
                </Stack>
            )}
        </Card>
    );
}