import { LoadingButton } from '@mui/lab';
import Paper from '@mui/material/Paper';
import { styled, useTheme } from '@mui/material/styles';
import { Box, Stack } from '@mui/system';
import { useEffect, useState } from 'react';
import 'react-quill/dist/quill.snow.css';
import ReactQuill from 'react-quill';
import { LoadingScreen } from 'src/components/loading-screen';
import { toast } from 'src/components/snackbar';
import { useGetAdminLegalQuery } from 'src/store/Reducer/adminSetting';
import { useUpdateSettingMutation } from 'src/store/Reducer/adminSetting';

export const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)',
}));

export default function LegalView({ type }) {

    const theme = useTheme();

    const [text, setText] = useState('');

    const [updateSetting, { isLoading: isUpdating }] = useUpdateSettingMutation();

    const { data, isLoading } = useGetAdminLegalQuery({ type: type });


    const handleChange = (value) => {
        setText(value);
    };


    const handleSave = async () => {
        if (!text) {
            toast.error('Please enter content')
        }

        try {
            const payload = {
                [type]: text,
            };
            const response = await updateSetting({ type, data: payload });

            if (!response.error) {
                toast.success('Content updated successfully')
            }
        } catch (error) {
            console.error('Unexpected Error:', error);
        }
    };

    useEffect(() => {
        if (data && typeof data === "object") {
            setText(data?.[type] ?? "");
        } else {
            setText("");
        }
    }, [type, data]);

    return (
        <Box sx={{ px: { xs: 2, md: 6 }, pb: 5, display: 'flex', flexDirection: 'column' }}>
            {isLoading ? (
                <LoadingScreen />
            ) : (
                <>
                    <Stack>
                        <StyledPaper
                            elevation={3}
                            sx={{
                                '.ql-toolbar': {
                                    backgroundColor: theme?.palette.mode === 'dark' ? '#fff' : '',
                                },
                            }}
                        >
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

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <LoadingButton
                                onClick={handleSave}
                                type="submit"
                                color="primary"
                                variant="contained"
                                loading={isUpdating}
                            >
                                Save
                            </LoadingButton>
                        </Box>
                    </Stack>
                </>
            )}
        </Box>
    );
}
