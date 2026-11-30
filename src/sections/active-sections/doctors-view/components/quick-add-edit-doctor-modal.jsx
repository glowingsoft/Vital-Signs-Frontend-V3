import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, InputAdornment, MenuItem } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { GENDER_OPTIONS } from 'src/_mock';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { useAddNewdoctorMutation } from 'src/store/Reducer/doctor-api';
import { z as zod } from 'zod';
import { toast } from 'src/components/snackbar';
import { useUploadNewFileMutation } from 'src/store/Reducer/file';
import { useGetAllSpecialityQuery } from 'src/store/Reducer/speciality-api';


const QuickAddEditDoctorModal = ({ currentUser, open, onclose }) => {

    const defaultValues = useMemo(() => ({
        picture: currentUser?.picture || '',
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        phone: currentUser?.phone || '',
        password: currentUser?.password || '',
        confirmPassword: currentUser?.confirmPassword || '',
        speciality: currentUser?.specialties || [],
        experience: currentUser?.experience || "",
        country: currentUser?.country || '',
        gender: currentUser?.gender || '',
        about: currentUser?.about || '',
    }), [currentUser])

    const schema = zod.object({

        picture: zod.any().optional(),

        name: zod.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be at most 100 characters'),

        email: zod.string().email('Invalid email address'),

        phone: zod
            .string()
            .regex(/^\+[1-9]\d{7,14}$/, {
                message: 'Phone number must be in international format (e.g. +923001234567)',
            }),

        password: zod.string().min(6, 'Password must be at least 6 characters').max(100, 'Password must be at most 100 characters'),

        confirmPassword: zod.string().min(6, 'Confirm Password must be at least 6 characters').max(100, 'Confirm Password must be at most 100 characters'),

        speciality: zod.array(zod.any()).min(1, 'At least one speciality must be selected'),

        experience: zod.string().min(0, { message: 'No. of Experience must be at least 0' }).max(50, { message: 'No. of Experience must be at most 50' }),

        about: zod.string().max(500, 'About must be at most 500 characters').optional(),

        country: zod.string().min(2, 'Country must be at least 2 characters').max(100, 'Country must be at most 100 characters'),

        gender: zod.string().min(2, 'Gender is required'),
    }).refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

    const [specialitys, setSpeciality] = useState([]);

    const password = useBoolean();

    const [addNewdoctor] = useAddNewdoctorMutation();

    const [UploadNewFile] = useUploadNewFileMutation();

    const { data, isLoading } = useGetAllSpecialityQuery({ pageno: 0 }, {
        skip: !open
    });


    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues,
        mode: 'onChange'
    });


    useEffect(() => {
        if (data) {
            setSpeciality(data?.data?.map((speciality) => ({
                value: speciality._id,
                label: speciality.title
            })))
        }
    }, [data])

    useEffect(() => {
        methods.reset(defaultValues);
    }, [defaultValues]);


    const handleClose = () => {
        onclose();
        methods.reset();
    }

    const onSubmit = async (data) => {

        const { name, email, phone, speciality, experience, country, gender, password, picture, about } = data;


        let imageName = "";

        if (typeof picture === "object" && picture !== null) {

            let uploadFileResponse = await UploadNewFile(picture);

            imageName = uploadFileResponse?.data?.name;
        }

        let response = await addNewdoctor({
            name,
            email,
            phone,
            gender,
            specialties: speciality.map((item) => item.value),
            experience,
            country,
            password,
            image: imageName,
            about
        })
        if (!response?.error) {
            toast.success("Doctor created successfully")
            handleClose();
        }

    }

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">

            <DialogTitle sx={{ pb: 0 }}>{currentUser ? "Edit Doctor" : "Create Doctor"} </DialogTitle>

            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
                <DialogContent>

                    <Field.UploadAvatar name="picture" label="Doctor Photo" sx={{ mb: 3, mt: 2 }} />

                    <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, mb: 2 }}>

                        <Field.Text name="name" label="Full Name" />

                        <Field.Text name="email" label="Email Address" />

                        <Field.Text name="phone" label="Phone Number" />

                        <Field.Select name="experience" label="No. of Experience"   >

                            <MenuItem value="">Select experience</MenuItem>
                            <Divider sx={{ borderStyle: "dashed" }} />

                            {Array.from({ length: 51 }, (_, i) => (

                                <MenuItem key={i} value={(i === 0 || i === 1) ? ` ${i} year` : ` ${i} years`}>
                                    {i} {(i === 0 || i === 1) ? ` year` : `  years`}
                                </MenuItem>
                            ))}
                        </Field.Select>

                        <Field.Text
                            name="password"
                            label="Password"
                            placeholder="6+ characters"
                            type={password.value ? 'text' : 'password'}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={password.onToggle} edge="end">
                                            <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Field.Text
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="6+ characters"
                            type={password.value ? 'text' : 'password'}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={password.onToggle} edge="end">
                                            <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Field.Select name="gender" label="Gender">
                            <MenuItem value="">Select Gender</MenuItem>
                            <Divider sx={{ borderStyle: "dashed" }} />
                            {GENDER_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Field.Select>

                        <Field.CountrySelect name="country" label="Country" />
                    </Box>
                    <Field.Autocomplete

                        name="speciality"
                        label="Speciality"
                        options={specialitys}
                        multiple
                        loading={isLoading}
                        sx={{ width: '100%' }}

                        getOptionLabel={(option) => option.label}

                        isOptionEqualToValue={(option, value) => option.value === value.value}

                        renderOption={(props, option) => (
                            <li {...props} key={option.value}>
                                {option.label}
                            </li>
                        )}
                    />

                    <Field.Text name="about" label="About" sx={{ mt: 2 }} multiline rows={2} />


                </DialogContent>
                <DialogActions>
                    <Button variant='outlined' onClick={handleClose}>Cancel</Button>
                    <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
                        {currentUser ? "Save Changes" : "Create Doctor"}
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    )
}

export default QuickAddEditDoctorModal