import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useForm } from 'react-hook-form';
import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useSupportReplyMutation } from 'src/store/Reducer/adminSetting';
import { z as zod } from 'zod';
const QuickSupportReply = ({ open, onclose, currentSupport }) => {

    const schema = zod.object({
        message: zod.string().min(1, 'Message is required')
    });

    const [supportReply] = useSupportReplyMutation();

    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            message: ''
        }
    });
    const handleClose = () => {
        onclose();
        methods.reset();
    }

    const onSubmit = async (data) => {

        let response = await supportReply({
            id: currentSupport._id, data: {
                status: "closed",
                reply: data.message
            }
        });

        if (!response?.error) {
            toast.success("Reply sent successfully");
            handleClose();
        }
    }
    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">

            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>

                <DialogTitle sx={{ pb: 0 }}>Reply </DialogTitle>

                <DialogContent>
                    <Field.Text name="message" label="Message" multiline rows={3} sx={{ mt: 2 }} />
                </DialogContent>

                <DialogActions>
                    <Button variant='outlined' onClick={handleClose}>Cancel</Button>
                    <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>Send</LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    )
}

export default QuickSupportReply