import { Avatar, Box, Card, CardContent, Grid, IconButton, Stack, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { useRef, useState } from 'react';
import { Iconify } from 'src/components/iconify';
import { Image } from 'src/components/image';
import { CONFIG } from 'src/config-global';
import { useBoolean } from 'src/hooks/use-boolean';
import { fDate, fTime } from 'src/utils/format-time';
import QuickCurrentVital from '../components/quick-current-vital';


const TodayVital = ({ records }) => {

    const [currentDate, setCurrentDate] = useState(null);

    const open = useBoolean();

    const anchorRef = useRef(null);

    return (
        <Box>
            {/* Header */}
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                    {currentDate ? `${fDate(currentDate)} Vitals ` : `Today’s Vitals`}
                </Typography>

                <IconButton ref={anchorRef} onClick={open.onTrue}>
                    <Iconify icon="solar:calendar-bold-duotone" />
                </IconButton>

                <DatePicker
                    open={open.value}
                    onClose={open.onFalse}
                    value={currentDate}
                    onChange={(newValue) => setCurrentDate(newValue)}
                    slotProps={{
                        textField: {
                            sx: { display: 'none' },
                        },
                        popper: {
                            anchorEl: anchorRef.current,
                            placement: 'bottom-start',
                        },
                    }}
                />
            </Stack>

            {/* Cards */}
            <Grid container spacing={2}>

                {records?.map((vital, index) => (
                    <VitalCard key={index} index={index} vital={vital} />
                ))}
            </Grid>
        </Box>

    )
}

export default TodayVital


const VitalCard = ({ vital, index }) => {

    const open = useBoolean();

    return (
        <Grid item xs={12} md={3} >
            <Card
                sx={{
                    height: '100%',
                    bgcolor: index === 0 ? 'primary.main' : 'background.paper',
                    color: index === 0 ? 'primary.contrastText' : 'text.primary',
                    boxShadow: (theme) => theme.customShadows.z16,
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: " all 0.1s ease-in-out",
                    '&:hover': {
                        boxShadow: (theme) => theme.customShadows.z20,
                        transform: 'scale(1.02)',
                    }
                }}
                onClick={open.onTrue}
            >
                <CardContent>
                    <Stack spacing={2}>
                        {/* Top Row */}
                        <Stack direction="row" justifyContent="space-between">
                            <Avatar
                                sx={{
                                    bgcolor: index === 0
                                        ? 'primary.dark'
                                        : 'primary.lighter',
                                    color: index === 0
                                        ? 'primary.contrastText'
                                        : 'primary.main',
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                }}
                            >
                                {/* {vital.icon} */}
                                <Image src={`${CONFIG.site.basePath}/assets/${vital?.vital?.key}.png`} alt={vital?.vital.title} />
                            </Avatar>

                            <Typography
                                variant="caption"
                                sx={{
                                    color: index === 0
                                        ? 'primary.contrastText'
                                        : 'text.secondary',
                                }}
                            >
                                {fTime(vital?.recorded_at)}
                            </Typography>
                        </Stack>

                        {/* Content */}
                        <Box>

                            <Typography
                                variant="subtitle2"
                                sx={{
                                    color: index === 0
                                        ? 'primary.contrastText'
                                        : 'text.secondary',
                                }}
                            >
                                {vital?.vital?.title}
                            </Typography>

                            <Typography variant="h6" fontWeight={700}>
                                {vital?.value} {vital?.vital?.unit === "Percentage" ?
                                    "%" :
                                    vital?.vital?.unit === "mg/dL or mmol/L"
                                        ? "mg/dL"
                                        : vital?.vital?.unit}
                            </Typography>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
            <QuickCurrentVital
                currentVital={vital?.vital}
                // currentVital={USER_RECORD_DETAIL.vitals.find((item) => item.vital[0].type === vital.title)}
                open={open.value}
                onClose={open.onFalse}
            />
        </Grid>

    )
}