export const DUMMYDATA = [
  {
    _id: "t001",
    doctor: {
      name: "Dr. Sarah Ahmed",
      image: "https://i.pravatar.cc/150?img=1",
      specialties: ["Cardiologist"],
    },
    patient: {
      name: "Ali Khan",
      image: "https://i.pravatar.cc/150?img=11",
      email: "ali.khan@example.com",
    },
    transcription:
      "I am feeling severe headache and dizziness since morning. Also having slight chest discomfort.",
    riskPatterns: ["hypertension", "cardiovascular disease"],
    priority: "immediate",
    status: "urgent",
    createdAt: "2026-03-31T10:41:55.595Z",
  },
  {
    _id: "t002",
    doctor: {
      name: "Dr. John Smith",
      image: "https://i.pravatar.cc/150?img=2",
      specialties: ["Neurologist"],
    },
    patient: {
      name: "Fatima Noor",
      image: "https://i.pravatar.cc/150?img=12",
      email: "fatima.noor@example.com",
    },
    transcription:
      "I have been experiencing migraines and blurred vision for the last two days.",
    riskPatterns: ["migraine", "neurological disorder"],
    priority: "soon",
    status: "warning",
    createdAt: "2026-03-30T08:20:00Z",
  },
  {
    _id: "t003",
    doctor: {
      name: "Dr. Usman Ali",
      image: "https://i.pravatar.cc/150?img=3",
      specialties: ["General Physician"],
    },
    patient: {
      name: "Ahmed Raza",
      image: "https://i.pravatar.cc/150?img=13",
      email: "ahmed.raza@example.com",
    },
    transcription:
      "Feeling normal but slight fatigue after work. No major symptoms.",
    riskPatterns: ["fatigue"],
    priority: "routine",
    status: "normal",
    createdAt: "2026-03-29T06:15:00Z",
  },
  {
    _id: "t004",
    doctor: {
      name: "Dr. Emily Watson",
      image: "https://i.pravatar.cc/150?img=4",
      specialties: ["Endocrinologist"],
    },
    patient: {
      name: "Zainab Sheikh",
      image: "https://i.pravatar.cc/150?img=14",
      email: "zainab.sheikh@example.com",
    },
    transcription:
      "I feel excessive thirst and frequent urination. Feeling weak as well.",
    riskPatterns: ["diabetes", "hyperglycemia"],
    priority: "soon",
    status: "warning",
    createdAt: "2026-03-28T05:10:00Z",
  },
  {
    _id: "t005",
    doctor: {
      name: "Dr. Michael Brown",
      image: "https://i.pravatar.cc/150?img=5",
      specialties: ["Pulmonologist"],
    },
    patient: {
      name: "Hassan Iqbal",
      image: "https://i.pravatar.cc/150?img=15",
      email: "hassan.iqbal@example.com",
    },
    transcription:
      "Shortness of breath and mild chest pain during physical activity.",
    riskPatterns: ["respiratory issue", "cardiovascular risk"],
    priority: "immediate",
    status: "urgent",
    createdAt: "2026-03-27T04:00:00Z",
  },
  {
    _id: "t006",
    doctor: {
      name: "Dr. Ayesha Malik",
      image: "https://i.pravatar.cc/150?img=6",
      specialties: ["Dermatologist"],
    },
    patient: {
      name: "Usman Tariq",
      image: "https://i.pravatar.cc/150?img=16",
      email: "usman.tariq@example.com",
    },
    transcription:
      "Skin rash and itching for the past week, no other symptoms.",
    riskPatterns: ["allergy", "skin condition"],
    priority: "routine",
    status: "normal",
    createdAt: "2026-03-26T03:30:00Z",
  },
];


export const transcription = {
    voiceId: "voice_1774870758874_4t3iz",
    transcription:
        "Okay, so I don't know, I'm feeling headache. What's happening? Which medicine should I take? I'm feeling dizziness as well. What's happening to me?",
    summary: {
        disclaimer:
            "⚠️ I am not a doctor. This is AI-generated guidance only — not a medical diagnosis. Always consult a qualified healthcare professional before making any medical decisions.",
        overallStatus: "warning",
        clinicalSummary:
            "The patient is presenting with symptoms of headache and dizziness, which could be indicative of various underlying conditions. The patient's blood pressure is elevated, which may be contributing to these symptoms. The glucose level is slightly elevated, which may be a concern. The patient's oxygen saturation and heart rate are within normal limits, but the overall clinical picture warrants further evaluation.",
        vitalBreakdown: [
            {
                vital: "Blood Pressure",
                value: "145/95",
                status: "elevated",
                interpretation:
                    "Elevated blood pressure may be contributing to the patient's headache and dizziness. It could be a sign of hypertension, which requires further evaluation and management.",
            },
            { vital: "Heart Rate", value: "72 bpm", status: "normal", interpretation: "The patient's heart rate is within normal limits, which is reassuring." },
            { vital: "SpO2", value: "98%", status: "normal", interpretation: "The patient's oxygen saturation is within normal limits, which suggests that they are not experiencing any significant respiratory distress." },
            { vital: "Glucose", value: "110 mg/dL", status: "elevated", interpretation: "The patient's glucose level is slightly elevated, which may be a concern for diabetes or prediabetes. Further evaluation and monitoring are recommended." },
            { vital: "Temperature", value: "98.6 F", status: "normal", interpretation: "The patient's temperature is within normal limits, which suggests that they do not have an acute infection." },
            { vital: "Weight", value: "70 kg", status: "normal", interpretation: "The patient's weight is within normal limits, but it is essential to consider their body mass index (BMI) and other factors to assess their overall health." },
        ],
        riskPatterns: ["hypertension", "hyperglycemia", "cerebrovascular disease"],
        predictiveFlags: ["increased risk of stroke", "increased risk of cardiovascular disease"],
        recommendations: [
            { priority: "immediate", action: "Seek medical attention", reason: "To evaluate and manage the patient's elevated blood pressure and glucose level, and to investigate the cause of their headache and dizziness." },
            { priority: "soon", action: "Schedule a follow-up appointment with a primary care physician", reason: "To monitor the patient's blood pressure and glucose level, and to discuss lifestyle modifications and potential medication therapy." },
            { priority: "routine", action: "Maintain a healthy diet and exercise regularly", reason: "To help manage the patient's blood pressure and glucose level, and to reduce their risk of cardiovascular disease." },
        ],
        specialistAdvice: "The patient may benefit from consulting a cardiologist or an endocrinologist to further evaluate and manage their elevated blood pressure and glucose level.",
        supportMessage: "It is essential to take the patient's symptoms seriously and to seek medical attention promptly. With proper evaluation and management, it is possible to alleviate their symptoms and reduce their risk of long-term complications.",
        urgentAlert: "The patient's elevated blood pressure and glucose level, combined with their symptoms of headache and dizziness, require immediate medical attention to prevent potential complications such as stroke or cardiovascular disease.",
    },
    generatedAt: "2026-03-31T10:41:55.595Z",
};