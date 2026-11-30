import { LoadingButton } from "@mui/lab";
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Fab,
    Grid,
    Stack,
    Tooltip,
    Typography
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { m } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill";
import { varHover } from "src/components/animate";
import { Iconify } from "src/components/iconify";
import { Label } from "src/components/label";
import { LoadingScreen } from "src/components/loading-screen";
import { toast } from 'src/components/snackbar';
import { useBoolean } from "src/hooks/use-boolean";
import { useParams, useRouter } from "src/routes/hooks";
import { useGetTranscriptionByIdQuery, useUpdateTranscriptionMutation } from "src/store/Reducer/transcription-api";
import { StyledPaper } from "../legal-view/legal-view";

const getVitalIcon = (vital) => {
    switch (vital) {
        case "Blood Pressure":
            return "mdi:heart-pulse";
        case "Heart Rate":
            return "mdi:heart";
        case "SpO2":
            return "mdi:oxygen-tank";
        case "Glucose":
            return "mdi:water-percent";
        case "Temperature":
            return "mdi:thermometer";
        case "Weight":
            return "mdi:weight-kilogram";
        default:
            return "mdi:heart";
    }
};

// ─── Section Header ───────────────────────────────────────────────
function SectionHeader({ icon, title, action }) {
    return (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.5 }}>
            <Iconify icon={icon} width={20} sx={{ color: "text.secondary" }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {title}
            </Typography>
            {action}
        </Stack>
    );
}

// ─── Main Component ───────────────────────────────────────────────
export default function TranscriptionDetailView() {

    const router = useRouter();

    const { id } = useParams();

    const { data: transcription, isLoading } = useGetTranscriptionByIdQuery({ id }, {
        skip: !id
    });

    const [updateTranscription, { isLoading: updateTranscriptionLoading }] = useUpdateTranscriptionMutation();

    const summary = transcription?.voice?.latestSummary?.summary;

    const isSpeaking = useBoolean();

    const transcriptionSpeaking = useBoolean();

    const [text, setText] = useState('');

    const [currentWordIndex, setCurrentWordIndex] = useState(-1);

    const [currentTranscriptionWordIndex, setCurrentTranscriptionWordIndex] = useState(-1);

    const speechRef = useRef(null);

    const words = summary?.clinicalSummary?.split(" ");

    const patientTranscriptionWord = transcription?.voice?.transcription?.split(" ");

    useEffect(() => {
        setText(transcription?.doctorRecommendation)
    }, [transcription]);

    // Function to handle the text-to-speech conversion
    const handleSpeak = () => {

        const synth = window.speechSynthesis;

        if (synth.speaking) {
            synth.cancel();
            isSpeaking.onFalse();
            setCurrentWordIndex(-1);
            return;
        }

        const speech = new SpeechSynthesisUtterance(summary?.clinicalSummary || "");

        speechRef.current = speech;

        const voices = synth.getVoices();
        speech.voice = voices[0];

        speech.pitch = 1;
        speech.rate = 1;

        speech.onstart = () => isSpeaking.onTrue();

        speech.onend = () => {
            isSpeaking.onFalse();
            setCurrentWordIndex(-1);
        };

        speech.onerror = () => {
            isSpeaking.onFalse();
            setCurrentWordIndex(-1);
        };
        speech.onboundary = (event) => {
            const charIndex = event.charIndex;

            let totalChars = 0;

            for (let i = 0; i < words.length; i++) {
                totalChars += words[i].length + 1;

                if (charIndex < totalChars) {
                    setCurrentWordIndex(i);
                    break;
                }
            }
        };

        synth.speak(speech);
    };

    const handleTranscriptionSpeak = () => {

        const synth = window.speechSynthesis;

        if (synth.speaking) {
            synth.cancel();
            transcriptionSpeaking.onFalse();
            setCurrentTranscriptionWordIndex(-1);
            return;
        }

        const speech = new SpeechSynthesisUtterance(transcription?.voice?.transcription || "");

        speechRef.current = speech;

        const voices = synth.getVoices();
        speech.voice = voices[0];

        speech.pitch = 1;
        speech.rate = 1;

        speech.onstart = () => transcriptionSpeaking.onTrue();

        speech.onend = () => {
            transcriptionSpeaking.onFalse();
            setCurrentTranscriptionWordIndex(-1);
        };

        speech.onerror = () => {
            transcriptionSpeaking.onFalse();
            setCurrentTranscriptionWordIndex(-1);
        };
        speech.onboundary = (event) => {
            const charIndex = event.charIndex;

            let totalChars = 0;

            for (let i = 0; i < patientTranscriptionWord.length; i++) {
                totalChars += patientTranscriptionWord[i].length + 1;

                if (charIndex < totalChars) {
                    setCurrentTranscriptionWordIndex(i);
                    break;
                }
            }
        };

        synth.speak(speech);
    };

    const handleChange = (value) => {
        setText(value);
    }

    const handleSaveRecommendation = async () => {

        if (text) {
            let response = await updateTranscription({ id, data: { doctorRecommendation: text } });

            if (!response?.error) {
                toast.success("Recommendation updated successfully");
            }
        }

    }

    const renderHeader = (
        <Card sx={{ mb: 3 }}>
            <CardContent>
                <Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} spacing={2}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 1.5,
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: (t) => alpha(t.palette.warning.main, 0.12),
                            border: (t) => `1px solid ${alpha(t.palette.warning.main, 0.3)}`,
                        }}
                    >
                        <Iconify icon="solar:health-bold" width={24} sx={{ color: "warning.main" }} />
                    </Box>

                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" flexWrap="wrap" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                            <Label color="warning">{summary?.overallStatus.toUpperCase()}</Label>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                Transcription Analysis
                            </Typography>
                            <Label color="success">AI GENERATED</Label>
                        </Stack>

                        <Stack direction="row" flexWrap="wrap" spacing={1.5}>
                            <Typography variant="caption" sx={{ color: "text.disabled" }}>
                                Voice ID: {transcription?._id}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "text.disabled" }}>
                                · {new Date(transcription?.createdAt).toLocaleString()}
                            </Typography>
                        </Stack>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    )
    const renderVitalBreakdown = (
        <Grid container spacing={2} sx={{ mt: 1 }} >
            {summary?.vitalBreakdown?.map((vital, index) => (
                <Grid item xs={12} sm={6} md={6} key={index}>
                    <Card sx={{
                        height: '100%',
                        bgcolor: index === 0 ? 'primary.main' : 'background.paper',
                        color: index === 0 ? 'primary.contrastText' : 'text.primary',
                        boxShadow: (theme) => theme.customShadows.z16,

                    }}>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                                <Box sx={{
                                    bgcolor: index === 0
                                        ? 'primary.dark'
                                        : 'primary.lighter',
                                    color: index === 0
                                        ? 'primary.contrastText'
                                        : 'primary.main',
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}>
                                    <Iconify icon={getVitalIcon(vital.vital)} width={24} height={24} />
                                </Box>
                                <Typography variant="subtitle1" sx={{ ml: 1, fontWeight: 700 }}>
                                    {vital.vital}
                                </Typography>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                {vital.value}
                            </Typography>
                            <Typography variant="body2" sx={{
                                color: index === 0 ? "#fff" : "text.secondary", mt: 0.5
                            }}>
                                {vital.interpretation}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    )
    const renderRecommendation = (
        <Card sx={{ mb: 3 }}>
            <CardContent>
                <SectionHeader icon="solar:check-square-bold" title="AI Recommendations" />

                {summary?.recommendations?.map((rec, i) => (
                    <Box key={i} sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            [{rec.priority.toUpperCase()}] {rec.action}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {rec.reason}
                        </Typography>
                    </Box>
                ))}
            </CardContent>
        </Card>
    )
    const renderRiskParent = (
        <Card >
            <CardContent>
                <SectionHeader icon="solar:warning-circle-bold" title="Risk Patterns & Flags" />

                <Stack spacing={1}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        Risk Patterns:
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {summary?.riskPatterns.join(", ")}
                    </Typography>

                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 1 }}>
                        Predictive Flags:
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {summary?.predictiveFlags.join(", ")}
                    </Typography>
                </Stack>
            </CardContent>
        </Card>
    )

    const renderClinicalSummary = (
        <Stack spacing={3}>
            {/* Clinical Summary */}
            <Card>
                <CardContent>
                    <SectionHeader icon="solar:info-circle-bold" title="Clinical Summary" action={
                        <Box sx={{ flex: 1, display: 'flex', justifyContent: "flex-end", alignItems: "center" }}>

                            <Tooltip arrow placement="top" title={isSpeaking.value ? "Stop Speaking" : "Start Speaking"}>
                                <Fab component={m.button}
                                    whileTap="tap"
                                    whileHover="hover"
                                    variants={varHover(1.1, 0.95)}
                                    color="primary"
                                    size="small"
                                    onClick={handleSpeak}
                                >
                                    <Iconify icon={isSpeaking.value ? "material-symbols:stop-rounded" : "solar:play-bold"} width={24} />
                                </Fab>
                            </Tooltip>

                        </Box>
                    } />
                    <Box
                        sx={{
                            p: 2,
                            borderRadius: 1.5,
                            bgcolor: (t) => alpha(t.palette.info.main, 0.06),
                            border: (t) => `1px solid ${alpha(t.palette.info.main, 0.2)}`,
                            borderLeft: (t) => `3px solid ${t.palette.info.main}`,
                        }}
                    >
                        <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.8, wordBreak: "break-word" }}>
                            {/* {summary?.clinicalSummary} */}
                            {words?.map((word, index) => (
                                <span
                                    key={index}
                                    style={{
                                        background: index === currentWordIndex ? "yellow" : "transparent",
                                        transition: "0.2s",
                                        marginRight: "5px",
                                    }}
                                >
                                    {word}
                                </span>
                            ))}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Stack>
    )
    const renderPatientTranscription = (
        <Stack spacing={3} sx={{ mb: 3 }}>
            {/* patient transcription */}
            <Card>
                <CardContent>
                    <SectionHeader icon="solar:info-circle-bold" title="Patient Transcription" action={
                        <Box sx={{ flex: 1, display: 'flex', justifyContent: "flex-end", alignItems: "center" }}>

                            <Tooltip arrow placement="top" title={transcriptionSpeaking.value ? "Stop Speaking" : "Start Speaking"}>
                                <Fab component={m.button}
                                    whileTap="tap"
                                    whileHover="hover"
                                    variants={varHover(1.1, 0.95)}
                                    color="primary"
                                    size="small"
                                    onClick={handleTranscriptionSpeak}
                                >
                                    <Iconify icon={transcriptionSpeaking.value ? "material-symbols:stop-rounded" : "solar:play-bold"} width={24} />
                                </Fab>
                            </Tooltip>

                        </Box>
                    } />
                    <Box
                        sx={{
                            p: 2,
                            borderRadius: 1.5,
                            bgcolor: (t) => alpha(t.palette.info.main, 0.06),
                            border: (t) => `1px solid ${alpha(t.palette.info.main, 0.2)}`,
                            borderLeft: (t) => `3px solid ${t.palette.info.main}`,
                        }}
                    >
                        <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.8, wordBreak: "break-word" }}>
                            {/* {summary?.clinicalSummary} */}
                            {patientTranscriptionWord?.map((word, index) => (
                                <span
                                    key={index}
                                    style={{
                                        background: index === currentTranscriptionWordIndex ? "yellow" : "transparent",
                                        transition: "0.2s",
                                        marginRight: "5px",
                                    }}
                                >
                                    {word}
                                </span>
                            ))}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Stack>
    )

    const doctorRecommendataion = (
        <Stack spacing={3} sx={{ mb: 3 }}>
            <Card>
                <CardContent>
                    <SectionHeader icon="solar:info-circle-bold" title="Doctor Recommendation" />
                    <StyledPaper sx={{
                        boxShadow: "0",
                        padding: 0,
                    }}>

                        <ReactQuill
                            value={text}
                            onChange={handleChange}
                            modules={{
                                toolbar: [
                                    [{ header: '1' }, { header: '2' }, { font: [] }],
                                    [{ size: [] }],
                                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                    [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
                                    ['link', 'image', 'video'],
                                    ['clean'],
                                ],
                            }}
                            formats={[
                                'header',
                                'font',
                                'size',
                                'bold',
                                'italic',
                                'underline',
                                'strike',
                                'blockquote',
                                'list',
                                'bullet',
                                'indent',
                                'link',
                                'image',
                                'video',
                            ]}


                        />
                    </StyledPaper>
                    <CardActions sx={{ justifyContent: "flex-end", mt: 1 }}>
                        <LoadingButton loading={updateTranscriptionLoading} variant="contained" onClick={handleSaveRecommendation}>Save Changes</LoadingButton>
                    </CardActions>
                </CardContent>
            </Card>
        </Stack>
    )

    return (
        <>
            {isLoading ?
                <LoadingScreen />
                :
                <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, pt: 3, display: "flex", flexDirection: "column" }}>
                    {/* Back */}
                    <Box>
                        <Button
                            startIcon={<Iconify icon="weui:back-outlined" />}
                            onClick={router.back}
                            sx={{ mb: 2 }}
                        >
                            Back
                        </Button>
                    </Box>

                    {renderHeader}

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={8}>

                            {renderPatientTranscription}

                            {doctorRecommendataion}

                            {renderClinicalSummary}

                            {renderVitalBreakdown}
                        </Grid>

                        <Grid item xs={12} md={4}>



                            {renderRecommendation}

                            {renderRiskParent}
                        </Grid>
                    </Grid>
                </Box >
            }
        </>
    );
}