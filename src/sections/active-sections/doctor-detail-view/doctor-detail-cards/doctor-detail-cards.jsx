import { Box } from '@mui/material'
import React from 'react'
import BookingWidgetSummary from 'src/sections/overview/booking/booking-widget-summary'
import { fNumber } from 'src/utils/format-number'

const DoctorDetailCards = ({ doctor }) => {


    const contractorCards = [
        {
            title: "Appointments",
            icon: "solar:calendar-bold-duotone",
            count: fNumber(doctor?.appointments) || 0
        },
        {
            title: "Rating",
            icon: "streamline-plump:ai-generate-variation-spark-solid",
            count: doctor?.averageRating?.toFixed(1) || 0
        },
        {
            title: "Gender",
            icon: "tdesign:gender-male",
            count: doctor?.user?.gender ? doctor?.user?.gender.charAt(0).toUpperCase() + doctor?.user?.gender.slice(1) : "N/A"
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
export default DoctorDetailCards

