export const DUMMYDATA = [
  {
    _id: "h001",
    name: "Shifa International Hospital",
    location: {
      country: "Pakistan",
      state: "Islamabad Capital Territory",
      city: "Islamabad",
    },
    areaLevel: "city", // country | state | city
    selectedBy: 120, // number of users selected this hospital
    status: "active",
    createdAt: "2025-12-01T10:20:00Z",
  },
  {
    _id: "h002",
    name: "Aga Khan University Hospital",
    location: {
      country: "Pakistan",
      state: "Sindh",
      city: "Karachi",
    },
    areaLevel: "city",
    selectedBy: 250,
    status: "active",
    createdAt: "2025-12-02T11:15:00Z",
  },
  {
    _id: "h003",
    name: "Lahore General Hospital",
    location: {
      country: "Pakistan",
      state: "Punjab",
      city: "Lahore",
    },
    areaLevel: "city",
    selectedBy: 180,
    status: "inactive",
    createdAt: "2025-12-03T09:10:00Z",
  },
  {
    _id: "h004",
    name: "Mayo Hospital",
    location: {
      country: "Pakistan",
      state: "Punjab",
      city: "Lahore",
    },
    areaLevel: "state",
    selectedBy: 95,
    status: "active",
    createdAt: "2025-12-04T08:45:00Z",
  },
  {
    _id: "h005",
    name: "Kuwait Medical Center",
    location: {
      country: "Kuwait",
      state: "Hawalli",
      city: "Salmiya",
    },
    areaLevel: "city",
    selectedBy: 60,
    status: "active",
    createdAt: "2025-12-05T07:30:00Z",
  },
  {
    _id: "h006",
    name: "Global Health Hospital",
    location: {
      country: "UAE",
      state: "Dubai",
      city: "Dubai",
    },
    areaLevel: "country",
    selectedBy: 300,
    status: "active",
    createdAt: "2025-12-06T06:20:00Z",
  },
];