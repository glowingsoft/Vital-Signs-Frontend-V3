import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useForm } from 'react-hook-form';
import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useUpdateAppointmentStatusMutation } from 'src/store/Reducer/appointment-api';
import { z as zod } from 'zod';


const QuickCancelledAppointmentModal = ({ currentUser, open, onClose }) => {

    const defaultValues = {
        reason: ""
    }

    const [updateAppointmentStatus] = useUpdateAppointmentStatusMutation();

    const schema = zod.object({
        reason: zod.string().min(3, "Reason atleast 3 characters")
    });

    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues
    });

    const handleClose = () => {
        onClose();
        methods.reset();
    }

    const onSubmit = async (data) => {

        let response = await updateAppointmentStatus({
            id: currentUser?._id,
            data: {
                status: "cancelled",
                reason: data.reason
            }
        });

        if (!response?.error) {
            toast.success("Appointment Cancelled successfully");
        }

    }
    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
                <DialogTitle sx={{ pb: 0 }}>Cancelled Appointment </DialogTitle>
                <DialogContent>

                    <Field.Text name="reason" label="Reason" sx={{ mt: 2 }} rows={3} multiline={true} />
                </DialogContent>
                <DialogActions>

                    <Button variant='outlined' onClick={handleClose}>Cancel</Button>

                    <LoadingButton
                        type="submit"
                        variant="contained"
                        color="error"
                        loading={methods.formState.isSubmitting}
                    >
                        Confirm
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    )
}

export default QuickCancelledAppointmentModal