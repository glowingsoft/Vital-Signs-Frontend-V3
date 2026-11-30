import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z as zod } from 'zod';

import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { fData } from 'src/utils/format-number';

import { Field, Form, schemaHelper } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';

import { useMockedUser } from 'src/auth/hooks';
import { useUpdateDoctorProfileMutation, useUpdateProfileMutation } from 'src/store/Reducer/auth';
import { useUploadNewFileMutation } from 'src/store/Reducer/file';
import { useDispatch } from 'react-redux';
import { setUser } from 'src/store/slices/userSlice';
import { useEffect, useMemo, useState } from 'react';
import { useGetAllSpecialityQuery } from 'src/store/Reducer/speciality-api';
import { Divider, MenuItem } from '@mui/material';


export function AccountGeneral() {

  const dispatch = useDispatch();

  const { user } = useMockedUser();

  const [specialitys, setSpeciality] = useState([]);

  const [updateProfile] = useUpdateProfileMutation();

  const [updateDoctorProfile] = useUpdateDoctorProfileMutation();

  const [UploadNewFile] = useUploadNewFileMutation();

  const { data, isLoading } = useGetAllSpecialityQuery({ pageno: 0 }, {
    skip: user?.permission === 0
  });

  const UpdateUserSchema = zod.object({
    displayName: zod.string().min(1, { message: 'Name is required!' }),
    email: zod.string().email({ message: 'Email is required!' }),

    ...user?.permission === 2 ? {
      country: zod.string().min(1, { message: 'Country is required!' }),
      noOfExperience: zod.string().min(1, { message: 'Experience is required!' }),
      phone: zod.string().min(1, { message: 'Phone is required!' }),
      speciality: zod.array(zod.object({ value: zod.string(), label: zod.string() })).min(1, { message: 'Speciality is required!' }),
      about: zod.string().min(1, { message: 'About is required!' }),
    } : {},

    photoURL: schemaHelper.file({
      message: { required_error: 'Avatar is required!' },
    }),

  });

  const defaultValues = useMemo(() => ({
    displayName: user?.name || '',
    email: user?.email || '',
    photoURL: user?.image || null,
    phone: user?.phone || "",
    country: user?.country || '',
    speciality: user?.doctor?.specialties?.map((speciality) => ({
      value: speciality._id,
      label: speciality.title
    })) || [],
    phoneNumber: user?.phone || '',
    noOfExperience: user?.doctor?.experience || '',
    about: user?.doctor?.about || '',
  }), [user]);

  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(UpdateUserSchema),
    defaultValues,
  });

  useEffect(() => {
    if (data) {
      setSpeciality(data?.data?.map((speciality) => ({
        value: speciality._id,
        label: speciality.title
      })))
    }
  }, [data])

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      const {
        displayName: name,
        photoURL: avatar,
        about,
        country,
        phone,
        speciality,
        noOfExperience,
      } = data;

      let imageName = "";
      const specialityIds = speciality?.map((item) => item.value);

      // Upload image if new avatar selected
      if (typeof avatar === "object" && avatar !== null) {
        const uploadFileResponse = await UploadNewFile(avatar);
        imageName = uploadFileResponse?.data?.name;
      }

      let response = {};

      // -------- Permission 0 (Normal User) --------
      if (user?.permission === 0) {
        const payload = {
          id: user?._id,
          name,
          ...(imageName && { image: imageName }),
        };

        response = await updateProfile(payload);
      }

      // -------- Permission 2 (Doctor) --------
      if (user?.permission === 2) {
        const payload = {
          id: user?._id,
          name,
          about,
          country,
          phone,
          specialties: specialityIds,
          experience: noOfExperience,
          ...(imageName && { image: imageName }),
        };
        response = await updateDoctorProfile(payload);
      }

      if (!response?.error) {
        const user_type =
          response?.data?.data?.user_type ??
          response?.data?.data?.user?.user_type;

        const permission = user_type;


        const UpdatedUserData = {
          ...(response?.data?.data?.user ?? response?.data?.data),

          doctor: {
            ...response?.data?.data?.doctor,
            specialties: specialitys?.filter((item) => response?.data?.data?.doctor?.specialties?.includes(item?.value))?.map((speciality) => ({
              _id: speciality.value,
              title: speciality.label
            })) || [],
          },

          access_token: user?.access_token,
          refresh_token: user?.refresh_token,
          permission,
        };

        dispatch(setUser(UpdatedUserData));

        reset({
          photoURL: UpdatedUserData.image,
          displayName: UpdatedUserData.name,
          ...(permission === 2 && {
            phone: UpdatedUserData?.phone,
            country: UpdatedUserData?.country,
            speciality: specialitys?.filter((item) => response?.data?.data?.doctor?.specialties?.includes(item.value))?.map((speciality) => ({
              value: speciality.value,
              label: speciality.label
            })) || [],
            about: UpdatedUserData?.doctor?.about,
            noOfExperience: UpdatedUserData?.doctor?.experience,
          }),
        });

        toast.success("Profile updated successfully!");
      }

    } catch (error) {
      console.error(error);
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid xs={12} md={4}>
          <Card
            sx={{
              pt: 10,
              pb: 5,
              px: 3,
              textAlign: 'center',
            }}
          >
            <Field.UploadAvatar
              name="photoURL"
              maxSize={3145728}
              helperText={
                <Typography
                  variant="caption"
                  sx={{
                    mt: 3,
                    mx: 'auto',
                    display: 'block',
                    textAlign: 'center',
                    color: 'text.disabled',
                  }}
                >
                  Allowed *.jpeg, *.jpg, *.png, *.gif
                  <br /> max size of {fData(3145728)}
                </Typography>
              }
            />
          </Card>
        </Grid>
        {
          user?.permission === 2 && <Grid xs={12} md={8}>
            <Card sx={{ p: 3, }}>
              <Box
                sx={{ mt: 5 }}
                rowGap={3}
                columnGap={2}
                display="grid"
                gridTemplateColumns={{
                  xs: 'repeat(1, 1fr)',
                  sm: 'repeat(2, 1fr)',
                }}
              >
                <Field.Text name="displayName" label="Name" />
                <Field.Text name="email" label="Email address" disabled inputProps={{
                  readOnly: true,
                }} />

                <Field.Phone name="phoneNumber" label="Phone number" />

                <Field.CountrySelect
                  fullWidth
                  name="country"
                  label="Country"
                />
                <Field.Select name="noOfExperience" label="No. of Experience"  >

                  <MenuItem value="" >Select experience</MenuItem>
                  <Divider sx={{ borderStyle: "dashed" }} />

                  {Array.from({ length: 51 }, (_, i) => (

                    <MenuItem key={i} value={(i === 0 || i === 1) ? ` ${i} year` : ` ${i} years`}>
                      {i} {(i === 0 || i === 1) ? ` year` : `  years`}
                    </MenuItem>
                  ))}
                </Field.Select>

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
              </Box>

              <Field.Text name="about" label="About" multiline rows={2} sx={{ mt: 3 }} />

              <Stack spacing={3} alignItems="flex-end" sx={{ mt: 3 }}>
                <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
                  Save changes
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        }

        {user?.permission === 0 && <Grid xs={12} md={8}>
          <Card sx={{ p: 3, }}>
            <Box
              sx={{ mt: 5 }}
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(1, 1fr)',
              }}
            >
              <Field.Text name="displayName" label="Name" />
              <Field.Text name="email" label="Email address" inputProps={{
                readOnly: true,
              }} />


            </Box>

            <Stack spacing={3} alignItems="flex-end" sx={{ mt: 3 }}>
              <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
                Save changes
              </LoadingButton>
            </Stack>
          </Card>
        </Grid>}
      </Grid>
    </Form>
  );
}
