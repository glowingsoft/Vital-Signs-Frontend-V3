import { Box, Card, Divider, Grid, Stack, Typography } from '@mui/material'
import { Iconify } from 'src/components/iconify'
import { Image } from 'src/components/image'
import { Label } from 'src/components/label'


const DoctorBasicProfile = ({ doctor }) => {

    const user = doctor?.user || {};

    const renderImage = (
        <Image
            src={user?.user?.image}
            alt={user?.user?.name}
            ratio="6/4"
            onError={(e) => {
                e.target.src = "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg";
            }}
            sx={{
                borderRadius: 2,
                boxShadow: 2,
                width: "100%",
                objectFit: "contain",
                mt: { md: 0, xs: 3 }
            }}
        />
    );

    const renderStatusBadge = ({ status }) => {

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
                <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "white" }} />
                {status}
            </Label>
        )
    }

    return (
        <>
            <Card
                elevation={4}
                sx={{
                    p: 3,
                    borderRadius: 3,
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                {/* STATUS BADGE */}
                <Box sx={{ position: "absolute", top: 12, right: { xs: 60 } }}>
                    {renderStatusBadge({ status: user?.user?.status })}
                </Box>

                <Grid container spacing={4}>

                    {/* LEFT IMAGE */}
                    <Grid item xs={12} md={5}>
                        {renderImage}
                    </Grid>

                    {/* RIGHT DETAILS */}
                    <Grid item xs={12} md={7}>
                        <Typography variant="h4" sx={{ fontWeight: 700, }}>
                            {user?.user?.name}
                        </Typography>

                        {user?.specialties?.length > 0 ? user?.specialties?.map((specialty) => <Label sx={{ my: 0.3,mx: 0.2 }} color="primary" key={specialty._id}>{specialty?.title}</Label>) : 'N/A'}

                        <Divider sx={{ my: 2 }} />

                        <Stack spacing={2}>

                            <ProfileDetailItem icon="tabler:mail" value={user?.user?.email} />

                            <ProfileDetailItem icon="solar:phone-bold" value={user?.user?.phone || "Not Added"} />

                            <ProfileDetailItem icon="mdi:location" value={user?.user?.country || "Not Added"} />

                            <ProfileDetailItem icon="material-symbols:calendar-month" value={`${user?.experience} ` || "Not Added"} />

                        </Stack>
                    </Grid>
                </Grid>
            </Card>
        </>
    )
}

export default DoctorBasicProfile


const ProfileDetailItem = ({ icon, value }) => {

    return (
        <Stack direction="row" alignItems="center" spacing={1.5}>

            <Iconify icon={icon} width={22} color="primary.main" />

            <Typography variant="subtitle2" sx={{ wordWrap: "break-word" }}>{value}</Typography>

        </Stack>
    )
}