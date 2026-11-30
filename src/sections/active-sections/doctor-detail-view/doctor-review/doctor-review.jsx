import { Card, CardContent, Divider, Rating, Stack, Typography } from '@mui/material';
import React from 'react';

// Main Feedback Section
const DoctorReview = ({ reviews }) => {
    return (
        <Card elevation={4} sx={{ p: 2, borderRadius: 2, mt: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Patient Reviews ({reviews?.meta?.total_length || 0})
            </Typography>

            {reviews?.data?.length > 0 ? reviews?.data?.map((review, index) => (
                <React.Fragment key={index}>
                    <ReviewItem review={review} />
                    {index < reviews?.data?.length - 1 && <Divider sx={{ my: 1, borderStyle: "dashed" }} />}
                </React.Fragment>
            )) :
                <Typography sx={{ p: 1}}>
                    No reviews available for this doctor.
                </Typography>
            }
        </Card>
    );
};

export default DoctorReview;


const ReviewItem = ({ review }) => {
    return (
        <Stack spacing={1} sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper' }}>

            <Stack direction="row" justifyContent="space-between" alignItems="center">

                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {review?.user?.name || "Anonymous"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {review.startDate}
                </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
                <Rating value={review.rating} precision={0.5} readOnly size="small" />
                <Typography variant="body2" color="text.secondary">
                    {review.rating}/5
                </Typography>
            </Stack>

            <Typography variant="body2">{review.review}</Typography>
        </Stack>
    );
};