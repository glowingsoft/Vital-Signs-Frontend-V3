import { Box, Card, Divider, Grid, Stack, Typography } from '@mui/material';
import { useLocation } from 'react-router';
import { Iconify } from 'src/components/iconify';
import { Image } from 'src/components/image';
import { Label } from 'src/components/label';
import { fDate, fToNow } from 'src/utils/format-time';

const RecordBasicProfile = ({ user, record }) => {

    const { state } = useLocation();

    const renderImage = (
        <Grid item md={5} xs={12}>
            <Image
                src={user?.image}
                alt={"https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"}
                ratio="6/4"
                onError={(e) => {
                    e.target.src = "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg";
                }}
                sx={{
                    borderRadius: 2,
                    width: "100%",
                    mt: { md: 0, xs: 2 }
                }}
            />
        </Grid>
    )

    return (
        <Card sx={{
            p: 3,
            borderRadius: 3,
            position: "relative",
            overflow: "hidden",
        }}>
            <Box sx={{ position: "absolute", top: 12, right: { xs: 60 } }}>

                {StatusBadge({ status: user?.status || "active" })}

            </Box>
            <Grid container direction="row" alignItems="start" spacing={2}>

                {renderImage}

                <Grid item xs={12} md={7}>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                        {user?.name}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Today vital's {" "} updated {fToNow(fDate(record?.activity?.recorded_at))} ago
                    </Typography>

                    <Divider sx={{ mb: 2 }} />

                    <Stack spacing={2}>

                        <ProfileDetailItem icon="tabler:mail" value={user?.email} />

                        <ProfileDetailItem icon="duo-icons:user" value={user?.gender ? user?.gender.charAt(0)?.toUpperCase() + state?.user?.gender?.slice(1) : state?.user?.gender ? state?.user?.gender?.charAt(0)?.toUpperCase() + state?.user?.gender?.slice(1) : "Not Added"} />

                        <ProfileDetailItem icon="mage:phone-fill" value={`${user?.phone}  `} />


                    </Stack>
                </Grid>
            </Grid>

        </Card >
    )
}

export default RecordBasicProfile



// Reusable inner section component
const ProfileDetailItem = ({ icon, value }) => {

    return (
        <Stack direction="row" alignItems="center" spacing={1.5}>

            <Iconify icon={icon} width={22} color="primary.main" />

            <Typography variant="subtitle2" sx={{ wordWrap: "break-word" }}>{value}</Typography>
        </Stack>
    )
}

// Reusable status badge component
const StatusBadge = ({ status }) => {
    const color = status === "active" ? "success" : "error";
    return (
        <Label
            sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                py: 0.5,
                fontSize: 12,
                fontWeight: 600,
                textTransform: "capitalize",
            }}
            color={color}
        >
            {status}
        </Label>
    )
}