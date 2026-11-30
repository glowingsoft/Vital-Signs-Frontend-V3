import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Form } from 'src/components/hook-form';
import { useAddNewSpecialityMutation, useUpdateSpecialityMutation } from 'src/store/Reducer/speciality-api';
import { z as zod } from 'zod';
import { toast } from 'src/components/snackbar';


const QuickAddEditSpecialityModal = ({ currentUser, open, onclose }) => {

    const defaultValues = useMemo(() => ({
        title: currentUser?.title || '',
        description: currentUser?.description || ''
    }), [currentUser])

    const [addNewSpeciality] = useAddNewSpecialityMutation();

    const [updateSpeciality] = useUpdateSpecialityMutation();

    const schema = zod.object({
        title: zod.string().min(1, 'Title is required'),
        description: zod.string(),
    });

    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues
    });


    useEffect(() => {
        methods.reset(defaultValues);
    }, [defaultValues]);


    const handleClose = () => {
        onclose();
        methods.reset();
    }

    const onSubmit = async (data) => {

        const { title, description } = data;

        if (currentUser) {

            if (currentUser?.doctorCount > 0) {
                toast.error('This speciality cannot be updated because doctors are already assigned to it.');
            }
            else {

                let response = await updateSpeciality({ id: currentUser?._id, data: { title, description } });

                if (!response.error) {
                    toast.success('Speciality updated successfully');
                    handleClose();
                }
            }

        } else {

            let response = await addNewSpeciality({ title, description });

            if (!response.error) {
                toast.success('Speciality added successfully');
                handleClose();
            }

        }

    }
    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">

            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>

                <DialogTitle sx={{ pb: 0 }}>
                    {currentUser ? "Edit Speciality" : "Add Speciality"}
                </DialogTitle>
                <DialogContent>

                    <Field.Text name="title" label="Title" sx={{ mt: 2 }} />

                    <Field.Text name="description" label="Description" multiline rows={3} sx={{ mt: 2 }} />

                </DialogContent>
                <DialogActions>
                    <Button variant='outlined' onClick={handleClose}>Cancel</Button>
                    <LoadingButton type="submit" variant="contained" color="primary">
                        {currentUser ? "Save Changes" : "Add Speciality"}
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    )
}

export default QuickAddEditSpecialityModal