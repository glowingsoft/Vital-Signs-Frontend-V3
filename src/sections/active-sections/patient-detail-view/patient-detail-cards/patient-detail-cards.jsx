import { Box } from '@mui/material'
import React from 'react'
import BookingWidgetSummary from 'src/sections/overview/booking/booking-widget-summary'

const PatientDetailCards = ({ user }) => {


    const contractorCards = [
        {
            title: "Appointments",
            icon: "solar:calendar-bold-duotone",
            count: user?.appointments || 0
        },
        {
            title: "Records",
            icon: "solar:folder-bold-duotone",
            count: user?.records || 0
        },
        {
            title: "Alerts",
            icon: "jam:alert-f",
            count: user?.alerts || 0
        },
    ]
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { md: 'repeat(3, 1fr)', xs: "repeat(1, 1fr)" }, gap: 2, mt: 3 }}>
            {contractorCards.map((card) => (
                <BookingWidgetSummary
                    title={card.title}
                    total={card.count}
                    icon={card.icon}
                    key={card.title}
                />
            ))}
        </Box>
    )
}
export default PatientDetailCards

