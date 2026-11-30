import { Box, Button, Card, CardContent, Stack } from '@mui/material';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { paths } from 'src/routes/paths';

import { useState } from 'react';
import { useMockedUser } from 'src/auth/hooks';
import { Iconify } from 'src/components/iconify';
import { LoadingScreen } from 'src/components/loading-screen';
import { useParams, useRouter } from 'src/routes/hooks';
import { EcommerceYearlySales } from 'src/sections/overview/e-commerce/ecommerce-yearly-sales';
import { useGetRecordByIdQuery } from 'src/store/Reducer/records-api';
import { fDate, fTime } from 'src/utils/format-time';
import RecordBasicProfile from './record-basic-profile/record-basic-profile';
import TodayVital from './today-vital/today-vital';
import { ChartLoading } from 'src/components/chart';

export default function RecordDetail() {

    const { id } = useParams();

    const router = useRouter();

    const { user: mockedUser } = useMockedUser();

    const [selectedSeries, setSelectedSeries] = useState('24hrs');

    const { data: record, isLoading, isFetching } = useGetRecordByIdQuery({ id, time: selectedSeries }, {
        skip: !id,
        refetchOnMountOrArgChange: true
    });
    
    const renderChartLoading = (
        <Card>
            <CardContent sx={{ position: "relative", height: "430px" }}>
                <ChartLoading sx={{ borderRadius: "8px" }} />
            </CardContent>
        </Card>
    )


    return (
        <>
            {isLoading ?
                <LoadingScreen />
                :
                <Box
                    sx={{
                        px: { xs: 2, md: 6 },
                        pb: 5,
                        pt: 3,
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <Box >
                        <Button varaint="outlined" onClick={router.back} startIcon={<Iconify icon="eva:arrow-ios-back-fill" width={16} />}>Back</Button>
                    </Box>
                    <CustomBreadcrumbs
                        heading={record?.user?.name}
                        links={[
                            { name: 'Dashboard', href: mockedUser.permission === 0 ? paths.adminDashboard.root : paths.dashboard.root },
                            { name: 'Records', href: mockedUser.permission === 0 ? paths.adminDashboard.records.root : paths.dashboard.records.root },
                            { name: record?.user?.name },

                        ]}
                        sx={{ mb: { xs: 3, md: 5 }, mt: 1 }}
                    />

                    <Stack spacing={3}>

                        <RecordBasicProfile user={record?.user} record={record} />

                        <TodayVital records={record?.records} />

                        {isFetching ?
                            renderChartLoading
                            :
                            <EcommerceYearlySales
                                title="Vitals Trend"
                                subheader="Recent activity"
                                selectedSeries={selectedSeries}
                                setSelectedSeries={setSelectedSeries}
                                chart={{
                                    // categories,
                                    categories:
                                        record?.trendGraph?.[0]?.records.map((item) =>
                                            (selectedSeries === "24hrs" && fTime(item?.recorded_at)) ||
                                            (selectedSeries === "7days" && fDate(item?.recorded_at)) ||
                                            (selectedSeries === "30days" && fDate(item?.recorded_at))
                                        ),

                                    series: [
                                        {
                                            name: '24hrs',
                                            data: [
                                                {
                                                    name: 'Diastolic',
                                                    data: record?.trendGraph?.[0]?.records.map((item) => item?.diastolic) || [0, 0, 0, 0, 0, 0, 0, 0]
                                                },
                                                {
                                                    name: 'Systolic',
                                                    data: record?.trendGraph?.[0]?.records?.map((item) => item?.systolic) || [0, 0, 0, 0, 0, 0, 0, 0]
                                                },
                                            ],
                                        },
                                        {
                                            name: '7days',
                                            data: [
                                                {
                                                    name: 'Diastolic',
                                                    data: record?.trendGraph?.[0]?.records.map((item) => item?.diastolic) ||
                                                        [0, 0, 0, 0, 0, 0, 0]
                                                },
                                                {
                                                    name: 'Systolic',
                                                    data: record?.trendGraph?.[0]?.records?.map((item) => item?.systolic)
                                                        || [0, 0, 0, 0, 0, 0, 0]
                                                },
                                            ],

                                        },
                                        {
                                            name: "30days",
                                            data: [
                                                {
                                                    name: 'Diastolic',
                                                    data: record?.trendGraph?.[0]?.records.map((item) => item?.diastolic) ||
                                                        [0, 0, 0, 0, 0, 0]
                                                },
                                                {
                                                    name: 'Systolic',
                                                    data: record?.trendGraph?.[0]?.records?.map((item) => item?.systolic)
                                                        || [0, 0, 0, 0, 0, 0]
                                                },
                                            ],

                                        },
                                    ],
                                }}
                            />
                        }
                    </Stack>
                </Box>
            }
        </>
    );
}
