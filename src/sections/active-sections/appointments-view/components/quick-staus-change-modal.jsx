
import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, MenuItem } from '@mui/material';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useUpdateAppointmentStatusMutation } from 'src/store/Reducer/appointment-api';
import { z as zod } from 'zod';

const OPTIONS = [
    { value: 'completed', label: 'Completed' },
    { value: 'expired', label: 'Expired' },
]

const QuickStatusChangeModal = ({ currentUser, open, onClose }) => {

    const defaultValues = useMemo(() => ({
        status: currentUser?.status || ''
    }), [currentUser]);


    const [updateAppointmentStatus] = useUpdateAppointmentStatusMutation();


    const schema = zod.object({
        status: zod.string().min(1, 'Status is required')
    });

    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues
    });


    useEffect(() => {
        methods.reset(defaultValues);
    }, [defaultValues]);


    const handleClose = () => {
        onClose();
        methods.reset();
    }

    const onSubmit = async (data) => {

        let response = await updateAppointmentStatus({
            id: currentUser?._id, data: {
                status: data.status
            }
        });

        if (!response?.error) {
            toast.success("Status updated successfully");
            handleClose();
        }
    }
    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
                <DialogTitle sx={{ pb: 0 }}>Update Appointment Status</DialogTitle>
                <DialogContent>

                    <Field.Select name="status" label="Status" sx={{ mt: 5 }}>
                        <MenuItem value="">Select Status</MenuItem>
                        <Divider sx={{ borderStyle: "dashed" }} />
                        {OPTIONS.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </Field.Select>
                </DialogContent>
                <DialogActions>

                    <Button variant='outlined' onClick={handleClose}>Cancel</Button>

                    <LoadingButton
                        type="submit"
                        variant="contained"
                        color="primary"
                        loading={methods.formState.isSubmitting}
                    >
                        Update Status
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    )
}

export default QuickStatusChangeModal