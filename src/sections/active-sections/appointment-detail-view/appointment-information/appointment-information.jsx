import { Grid } from '@mui/material'
import BookingWidgetSummary from 'src/sections/overview/booking/booking-widget-summary'
import { fDate, formatTimeWithAmPm } from 'src/utils/format-time'


const AppointmentInformation = ({ data }) => {
    return (

        <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>

                <BookingWidgetSummary
                    title="Date"
                    total={fDate(data?.date, 'DD MMM ')}
                    icon="solar:calendar-bold-duotone"
                    color="primary"
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <BookingWidgetSummary
                    title="Start Time"
                    total={formatTimeWithAmPm(data?.startTime)}
                    icon="mingcute:time-line"
                    color="success"
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>

                <BookingWidgetSummary
                    title="End Time"
                    total={formatTimeWithAmPm(data?.endTime)}
                    icon="mingcute:time-line"
                    color="error"
                />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>


                <BookingWidgetSummary
                    title="Duration"
                    total={`${data?.duration} ${data?.unit?.slice(0, 3).charAt(0).toUpperCase() + data?.unit?.slice(0, 3).slice(1)}`}
                    icon="mingcute:time-line"
                    color="warning"
                />

            </Grid>
        </Grid>

    )
}

export default AppointmentInformation