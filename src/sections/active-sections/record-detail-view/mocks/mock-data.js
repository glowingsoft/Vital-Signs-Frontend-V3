export const USER_RECORD_DETAIL = {
    user: {
        id: "u001",
        name: "Ali Khan",
        email: "alikhan@gmail.com",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8cHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D",
        age: 29,
        gender: "Male",
        updatedOn: new Date().toISOString(),
        status: "active",
    },

    vitals: [
        {
            vital: [
                {
                    type: "Blood Pressure",
                    icon: "bold-pressure.png",
                    value: "145/95",
                }, {

                    type: 'Avg (Blood Pressure)',
                    value: "120/80",
                    icon: "avg.png",
                }
            ],

            latestReading: {
                value: "118/78",
                recordedAt: "2025-12-17 09:30 AM",
                status: "Very Good",
                unit: "mmHg",
            },

            chartOverview: {
                labels: [
                    "Dec 11",
                    "Dec 12",
                    "Dec 13",
                    "Dec 14",
                    "Dec 15",
                    "Dec 16",
                    "Dec 17",
                ],
                values: [
                    "115/75",
                    "118/78",
                    "120/80",
                    "122/82",
                    "119/79",
                    "121/80",
                    "118/78",
                ],
            },
        },
        {
            vital: [
                {
                    type: "Heart Rate",
                    icon: "heart-rate.png",
                    value: "72 bpm",
                }, {
                    type: 'Avg (Heart Rate)',
                    value: "75 bpm",
                    icon: "avg.png",
                }
            ],
            latestReading: {
                value: "72",
                unit: "bpm",
                status: "Good",
                recordedAt: "2025-12-17 09:30 AM",
            },
            summary: {
                average: "75",
                min: "68",
                max: "80",
                totalRecords: 7,
            },
            chartOverview: {
                labels: [
                    "Dec 11",
                    "Dec 12",
                    "Dec 13",
                    "Dec 14",
                    "Dec 15",
                    "Dec 16",
                    "Dec 17",
                ],
                values: ["70", "72", "75", "78", "74", "76", "72"],
            },
        },
        {
            vital: [
                {
                    type: "SpO₂",
                    icon: "sp-02.png",
                    value: "98 %",
                }, {
                    type: 'Avg (SpO₂)',
                    value: "97 %",
                    icon: "avg.png",
                }
            ],
            latestReading: {
                value: "98",
                unit: "%",
                status: "Normal",
                recordedAt: "2025-12-17 09:30 AM",
            },
            summary: {
                average: "97",
                min: "95",
                max: "99",
                totalRecords: 7,
            },
            chartOverview: {
                labels: [
                    "Dec 11",
                    "Dec 12",
                    "Dec 13",
                    "Dec 14",
                    "Dec 15",
                    "Dec 16",
                    "Dec 17",
                ],
                values: ["97", "98", "96", "99", "97", "95", "98"],
            },
        },
        {
            vital: [
                {
                    type: "Glucose",
                    icon: "glucose.png",
                    value: "110 mg/dL",
                },
                {
                    type: 'Avg (Glucose)',
                    value: "112 mg/dL",
                    icon: "avg.png",
                }
            ],
            latestReading: {
                unit: "mg/dL",
                value: "110",
                status: "Good",
                recordedAt: "2025-12-17 09:30 AM",
            },

            chartOverview: {
                labels: [
                    "Dec 11",
                    "Dec 12",
                    "Dec 13",
                    "Dec 14",
                    "Dec 15",
                    "Dec 16",
                    "Dec 17",
                ],
                values: ["108", "110", "115", "120", "112", "105", "110"],
            },
        }
    ],
};



export const VITALS = [
    {
        id: 1,
        title: 'Blood Pressure',
        value: '145/95',
        time: '10:00 AM',
        icon: 'bold-pressure.png',
        active: true,
    },
    {
        id: 2,
        title: 'Heart Rate',
        value: '72 bpm',
        time: '10:00 AM',
        icon: 'heart-rate.png',
    },
    {
        id: 3,
        title: 'SpO₂',
        value: '98 %',
        time: '10:00 AM',
        icon: 'sp-02.png',
    },
    {
        id: 4,
        title: 'Glucose',
        value: '110 mg/dL',
        time: '10:00 AM',
        badge: '24 × 24',
        icon: 'glucose.png',
    },
];
