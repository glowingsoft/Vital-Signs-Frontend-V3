import { Avatar, Box, Button, Card, CardContent, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import { skipToken } from '@reduxjs/toolkit/query'
import { Image } from 'src/components/image'
import { Label } from 'src/components/label'
import { CONFIG } from 'src/config-global'
import { useParams } from 'src/routes/hooks'
import { EcommerceYearlySales } from 'src/sections/overview/e-commerce/ecommerce-yearly-sales'
import { useGetRecordByIdWithVitalKeyQuery } from 'src/store/Reducer/records-api'
import { fToNow } from 'src/utils/format-time'

const QuickCurrentVital = ({ currentVital, open, onClose }) => {

    const { id } = useParams();

    const { data: record, isLoading } = useGetRecordByIdWithVitalKeyQuery(open && id && currentVital?.key
        ? { id, key: currentVital.key }
        : skipToken
    );

    const renderLatestReading = (

        <Card
            sx={{
                p: 3,
                borderRadius: 2,
                background: (theme) =>
                    `linear-gradient(135deg, ${theme.palette.background.paper} 60%, rgba(124, 77, 255, 0.08))`,
            }}
        >
            <Stack spacing={2}>
                {/* Title */}
                <Typography variant="subtitle1" fontWeight={600}>
                    Latest Reading
                </Typography>

                {/* Content */}
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    {/* Left info */}
                    <Stack spacing={1}>
                        <Typography variant="body2" color="text.secondary">
                            Status
                        </Typography>

                        <Label
                            color={
                                record?.record?.status === "normal" ? "success" :
                                    record?.record?.status === "high" ? "error" :
                                        record?.record?.status === "low" ? "warning" :
                                            "default"

                            }
                            sx={{ width: 'fit-content' }}
                        >
                            {record?.record?.status}
                        </Label>

                        <Typography variant="body2" color="text.secondary" mt={1}>
                            Last Measurement
                        </Typography>

                        <Typography variant="body2">
                            {fToNow(currentVital?.latestReading?.recordedAt)}
                        </Typography>
                    </Stack>

                    {/* Right value */}
                    <Box textAlign="right">
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: 700,
                                color: 'primary.main',
                                lineHeight: 1,
                            }}
                        >
                            {record?.record?.value}
                            <Typography
                                component="span"
                                variant="h5"
                                sx={{ ml: 0.5, color: 'text.secondary' }}
                            >
                            </Typography>
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                            {record?.record?.vital?.unit === "Percentage" ?
                                "%" :
                                record?.record?.vital?.unit === "mg/dL or mmol/L" ?
                                    "mg/dL" :
                                    record?.record?.vital?.unit}
                        </Typography>
                    </Box>
                </Stack >
            </Stack >
        </Card >

    )
    const renderVitalCards = (

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, }}>

            <Card
                sx={{
                    height: '100%',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    boxShadow: (theme) => theme.customShadows.z16,
                    borderRadius: 2,
                }}
            >
                <CardContent>
                    <Stack spacing={2}>
                        {/* Top Row */}
                        <Stack direction="row" justifyContent="space-between">
                            <Avatar
                                sx={{
                                    bgcolor: 'primary.contrastText',
                                    color: 'primary.contrastText',
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                }}
                            >
                                <Image src={`${CONFIG.site.basePath}/assets/${record?.record?.vital?.key}.png`} alt={`${CONFIG.site.basePath}/assets/bloodPressure.png`} />
                            </Avatar>

                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'primary.contrastText'
                                }}
                            >
                            </Typography>
                        </Stack>

                        {/* Content */}
                        <Box>

                            <Typography
                                variant="subtitle2"
                                sx={{
                                    color: 'primary.contrastText'
                                }}
                            >
                                {record?.record?.vital?.title}
                            </Typography>

                            <Box sx={{ display: "flex", alignItems: 'center', justifyContent: 'end' }}>
                                <Typography variant="h6" fontWeight={700}>
                                    {record?.record?.value} {record?.record?.vital?.unit === "Percentage" ?
                                        "%" :
                                        record?.record?.vital?.unit === "mg/dL or mmol/L" ?
                                            "mg/dL" :
                                            record?.record?.vital?.unit}
                                </Typography>
                            </Box>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>

            <Card
                sx={{
                    height: '100%',
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: (theme) => theme.customShadows.z16,
                    borderRadius: 2,
                }}
            >
                <CardContent>
                    <Stack spacing={2}>
                        {/* Top Row */}
                        <Stack direction="row" justifyContent="space-between">
                            <Avatar
                                sx={{
                                    bgcolor: 'primary.lighter',
                                    color: 'primary.main',
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                }}
                            >
                                {/* {vital.icon} */}
                                <Image src={`${CONFIG.site.basePath}/assets/avg.png`} alt={"noimage"} />
                            </Avatar>

                            <Typography
                                variant="caption"
                                sx={{ color: 'text.secondary' }}
                            >
                            </Typography>
                        </Stack>

                        {/* Content */}
                        <Box>

                            <Typography
                                variant="subtitle2"
                                sx={{ color: 'text.secondary' }}
                            >
                                Avg {record?.record?.vital?.title}

                            </Typography>

                            <Box sx={{ display: "flex", alignItems: 'center', justifyContent: 'end' }}>
                                <Typography variant="h6" fontWeight={700}>
                                    {record?.record?.vital?.average}
                                </Typography>
                            </Box>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>

        </Box>
    )

    const renderChartOverview = (
        <EcommerceYearlySales
            height={200}
            title="Trend"
            chart={{
                categories: [
                    'Jan',
                    'Feb',
                    'Mar',
                    'Apr',
                    'May',
                    'Jun',
                    'Jul',
                    'Aug',
                    'Sep',
                    'Oct',
                    'Nov',
                    'Dec',
                ],
                series: [
                    {
                        data: [{
                            name: 'Diastolic',
                            data: record?.trendGraph?.[0]?.records.map((item) => item?.diastolic) || [0, 0, 0, 0, 0, 0, 0, 0]
                        },
                        {
                            name: 'Systolic',
                            data: record?.trendGraph?.[0]?.records?.map((item) => item?.systolic) || [0, 0, 0, 0, 0, 0, 0, 0]
                        }]
                    }

                ]
            }}
        />
    )

    return (

        <Dialog open={open} onClose={onClose} fullWidth sx={{ p: 2 }} PaperProps={{
            sx: {
                maxWidth: 700,
                width: '100%',
            },
        }}>
            {isLoading ?

                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 150 }}>
                    <CircularProgress />
                </Box>
                :
                <>
                    <DialogTitle>{record?.record?.vital?.title}</DialogTitle>
                    <DialogContent sx={{ pb: 2 }}>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>

                            {renderLatestReading}

                            {renderVitalCards}

                            {renderChartOverview}
                        </Box>

                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose} variant='outlined'>Close</Button>

                    </DialogActions>
                </>
            }

        </Dialog>
    )
}

export default QuickCurrentVital