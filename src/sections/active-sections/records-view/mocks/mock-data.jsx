export const DUMMYDATA = [
  {
    _id: "1",
    date: "2025-12-15",
    user: {
      id: "u001",
      name: "Ali Khan",
      avatar: "https://randomuser.me/api/portraits/men/12.jpg",
      email: "ali@gmail.com",
      createdAt: "2025-12-15T08:00:00Z",
      updatedAt: "2025-12-15T14:00:00Z",
      status: "active"
    },
    records: [
      {
        id: "r001",
        sr: 1,
        user: {
          id: "u001",
          name: "Ali Khan",
          avatar: "https://randomuser.me/api/portraits/men/12.jpg",
        },
        vitalName: "Blood Pressure",
        recordedAt: "2025-12-15 09:30 AM",
        value: "120/80",
        unit: "mmHg",
        average: "118/78",
        chartData: [115, 118, 120, 122, 119],
        status: "Very Good",
      },
      {
        id: "r002",
        sr: 2,
        user: {
          id: "u001",
          name: "Ali Khan",
          avatar: "https://randomuser.me/api/portraits/men/12.jpg",
        },
        vitalName: "Heart Rate",
        recordedAt: "2025-12-15 01:15 PM",
        value: 72,
        unit: "bpm",
        average: 75,
        chartData: [78, 76, 74, 72, 71],
        status: "Good",
      },
    ],


  },

  {
    _id: "2",
    date: "2025-12-16",
    user: {
      id: "u002",
      name: "Ayesha Malik",
      avatar: "https://randomuser.me/api/portraits/women/45.jpg",
      email: "ayesha@gmail.com",
      createdAt: "2025-12-16T08:00:00Z",
      updatedAt: "2025-12-16T14:00:00Z",
      status: "active"
    },
    records: [
      {
        id: "r003",
        sr: 1,
        user: {
          id: "u002",
          name: "Ayesha Malik",
          avatar: "https://randomuser.me/api/portraits/women/45.jpg",
        },
        vitalName: "Body Temperature",
        recordedAt: "2025-12-16 10:00 AM",
        value: 36.8,
        unit: "°C",
        average: 36.7,
        chartData: [36.5, 36.6, 36.8, 36.9, 36.7],
        status: "Normal",
      },
      {
        id: "r004",
        sr: 2,
        user: {
          id: "u002",
          name: "Ayesha Malik",
          avatar: "https://randomuser.me/api/portraits/women/45.jpg",
        },
        vitalName: "Oxygen Saturation",
        recordedAt: "2025-12-16 04:20 PM",
        value: 98,
        unit: "%",
        average: 97,
        chartData: [96, 97, 98, 99, 98],
        status: "Very Good",
      },
    ],
  },

  {
    _id: "3",
    date: "2025-12-17",
    user: {
      id: "u003",
      name: "Usman Ali",
      avatar: "https://randomuser.me/api/portraits/men/33.jpg",
      email: "usman@gmail.com",
      createdAt: "2025-12-17T08:00:00Z",
      updatedAt: "2025-12-17T14:00:00Z",
      status: "active"
    },
    records: [
      {
        id: "r005",
        sr: 1,
        user: {
          id: "u003",
          name: "Usman Ali",
          avatar: "https://randomuser.me/api/portraits/men/33.jpg",
        },
        vitalName: "Blood Sugar",
        recordedAt: "2025-12-17 08:45 AM",
        value: 140,
        unit: "mg/dL",
        average: 135,
        chartData: [150, 145, 142, 140, 138],
        status: "Normal",
      },
    ],
  },
  {
    _id: "4",
    date: "2025-12-18",
    user: {
      id: "u004",
      name: "Sara Ahmed",
      avatar: "https://randomuser.me/api/portraits/women/22.jpg",
      email: "sara@gmail.com",
      createdAt: "2025-12-18T08:00:00Z",
      updatedAt: "2025-12-18T14:00:00Z",
      status: "inactive"
    },
    records: [
      {
        id: "r006",
        sr: 1,
        user: {
          id: "u004",
          name: "Sara Ahmed",
          avatar: "https://randomuser.me/api/portraits/women/22.jpg",
        },
        vitalName: "Cholesterol",
        recordedAt: "2025-12-18 11:30 AM",
        value: 190,
        unit: "mg/dL",
        average: 185,
        chartData: [200, 195, 192, 190, 188],
        status: "Borderline High",
      },
    ],
  },
  {
    _id: "5",
    date: "2025-12-19",
    user: {
      id: "u005",
      name: "Hassan Raza",
      avatar: "https://randomuser.me/api/portraits/men/55.jpg",
      email: " hassanraza@gmail.com",
      createdAt: "2025-12-19T08:00:00Z",
      updatedAt: "2025-12-19T14:00:00Z",
      status: "active"
    },
    records: [
      {
        id: "r007",
        sr: 1,
        user: {
          id: "u005",
          name: "Hassan Raza",
          avatar: "https://randomuser.me/api/portraits/men/55.jpg",
        },
        vitalName: "Respiratory Rate",
        recordedAt: "2025-12-19 02:15 PM",
        value: 16,
        unit: "breaths/min",
        average: 18,
        chartData: [20, 19, 18, 17, 16],
        status: "Normal",
      },
    ],
  }
];
