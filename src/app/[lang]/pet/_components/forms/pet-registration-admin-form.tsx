'use client';

import * as Yup from 'yup';
import Box from '@mui/material/Box';
import { useSnackbar } from 'notistack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Card,
  MenuItem,
  CardHeader,
  ButtonGroup,
  CardContent,
} from '@mui/material';

import { endpoints } from '@/utils/axios';
import { HOST_API } from '@/config-global';
import { OptionType } from '@/types/global';
import { fData } from '@/utils/format-number';
import { useTranslation } from '@/hooks/use-translation';
import UploadAvatar from '@/components/upload/upload-avatar';
import { PetAgeCalculator } from '@/utils/pet-age-calculator';
import { BreedOptions, GENDER_OPTIONS } from '@/utils/constants';
import { useCreateGenericMutation } from '@/hooks/user-generic-mutation';
import { getDogSizeFromBreed, getSpeciesFromBreed } from '@/utils/pet-utils';
import FormProvider, {
  RHFSelect,
  RHFTextField,
  RHFAutocomplete,
} from '@/components/hook-form';

interface Props {
  targetUserId: string;
  targetUserEmail?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function PetRegistrationAdminForm({
  targetUserId,
  targetUserEmail: _targetUserEmail,
  onSuccess,
  onCancel,
}: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync } = useCreateGenericMutation();
  const { t } = useTranslation();

  const [errorMsg, setErrorMsg] = useState('');
  const [ageResult, setAgeResult] = useState<any>(null);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [petPhoto, setPetPhoto] = useState<File | null>(null);
  const [petPhotoPreview, setPetPhotoPreview] = useState<string | null>(null);

  const PetSchema = Yup.object().shape({
    petName: Yup.string().required(t('Pet name is required')),
    breed: Yup.string().required(t('Breed is required')),
    genderSelected: Yup.string().required(t('Gender is required')),
    birthDate: Yup.string().optional(),
    favoriteActivities: Yup.string().optional(),
    healthAndRequirements: Yup.string().optional(),
    weight: Yup.string().optional(),
  });

  const methods = useForm({
    resolver: yupResolver(PetSchema),
    defaultValues: {
      petName: '',
      breed: '',
      genderSelected: '',
      birthDate: '',
      weight: '',
      favoriteActivities: '',
      healthAndRequirements: '',
    },
  });

  const {
    handleSubmit,
    setValue,
    control,
    watch,
    formState: { isSubmitting: isFormSubmitting },
  } = methods;

  const handleDropPetPhoto = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setPetPhoto(file);
      setPetPhotoPreview(URL.createObjectURL(file));
    }
  }, []);

  const handleRemovePetPhoto = useCallback(() => {
    setPetPhoto(null);
    if (petPhotoPreview) URL.revokeObjectURL(petPhotoPreview);
    setPetPhotoPreview(null);
  }, [petPhotoPreview]);

  const calculatePetAge = useCallback(
    (birthDate: string, breedValue?: string) => {
      if (!birthDate) {
        setAgeResult(null);
        return;
      }
      try {
        const species = getSpeciesFromBreed(breedValue || '') || 'dog';
        const size =
          species === 'dog'
            ? getDogSizeFromBreed(breedValue || '') || undefined
            : undefined;
        setAgeResult({
          ...PetAgeCalculator.calculateAge(birthDate, { species, size }),
          species,
          size,
        });
      } catch {
        setAgeResult(null);
      }
    },
    []
  );

  useEffect(() => {
    const breed = watch('breed');
    const birthDate = watch('birthDate');
    if (birthDate && breed) calculatePetAge(birthDate, breed);
  }, [calculatePetAge, watch]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setIsSubmitting(true);
      setErrorMsg('');

      await mutateAsync<any>({
        payload: {
          petData: {
            ...data,
            weight: data.weight ? `${data.weight} ${weightUnit}` : '',
          },
          userId: targetUserId,
          image: petPhoto,
        } as any,
        pEndpoint: `${HOST_API}${endpoints.admin.users.addPetForAdmin}`,
        method: 'POST',
        isFormData: !!petPhoto,
      });

      enqueueSnackbar(t('Pet added successfully'), { variant: 'success' });
      methods.reset();
      handleRemovePetPhoto();
      setAgeResult(null);
      onSuccess?.();
    } catch (error: any) {
      const msg = t(error.message || 'Error adding pet');
      setErrorMsg(msg);
      enqueueSnackbar(msg, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <Box>
      {!!errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMsg}
        </Alert>
      )}

      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Card sx={{ mb: 3 }}>
          <CardHeader title={t('Pet Photo (Optional)')} />
          <CardContent>
            <UploadAvatar
              file={petPhotoPreview}
              onDrop={handleDropPetPhoto}
              onDelete={handleRemovePetPhoto}
              validator={(f) => {
                if (
                  ![
                    'image/jpeg',
                    'image/jpg',
                    'image/png',
                    'image/gif',
                  ].includes(f.type)
                )
                  return {
                    code: 'invalid-file-type',
                    message: t('Only JPEG, JPG, PNG or GIF images are allowed'),
                  };
                if (f.size > 2 * 1024 * 1024)
                  return {
                    code: 'file-too-large',
                    message: `${t('Image is too large. Maximum')} ${fData(2 * 1024 * 1024)}`,
                  };
                return null;
              }}
            />
          </CardContent>
        </Card>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            mb: 3,
          }}
        >
          <RHFTextField name="petName" label={t('Pet Name')} />

          <RHFAutocomplete
            name="breed"
            label={t('Breed')}
            options={BreedOptions.todos}
            getOptionLabel={(option: OptionType | string) => {
              if (typeof option === 'string')
                return (
                  BreedOptions.todos.find((o) => o.value === option)?.label ||
                  option
                );
              return option.label;
            }}
            isOptionEqualToValue={(option, value) =>
              typeof value === 'string'
                ? option.value === value
                : option.value === value?.value
            }
            onChange={(_e, newValue) => {
              const val =
                typeof newValue === 'string'
                  ? newValue
                  : (newValue as any)?.value || '';
              setValue('breed', val, { shouldValidate: true });
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.value}>
                {t(option.label)}
              </li>
            )}
          />

          <RHFSelect name="genderSelected" label={t('Gender')}>
            {GENDER_OPTIONS.map((g) => (
              <MenuItem key={g.value} value={g.value}>
                {t(g.label)}
              </MenuItem>
            ))}
          </RHFSelect>

          <RHFTextField
            name="weight"
            label={t('Weight')}
            type="number"
            inputProps={{ step: '0.1' }}
            InputProps={{
              endAdornment: (
                <ButtonGroup variant="outlined" size="small">
                  <Button
                    onClick={() => setWeightUnit('kg')}
                    variant={weightUnit === 'kg' ? 'contained' : 'outlined'}
                  >
                    kg
                  </Button>
                  <Button
                    onClick={() => setWeightUnit('lb')}
                    variant={weightUnit === 'lb' ? 'contained' : 'outlined'}
                  >
                    lb
                  </Button>
                </ButtonGroup>
              ),
            }}
          />

          <Controller
            name="birthDate"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <DatePicker
                views={['year', 'month', 'day']}
                label={t('Birth Date')}
                minDate={new Date('2000-03-01')}
                maxDate={new Date()}
                value={field.value ? new Date(field.value) : null}
                onChange={(val) => {
                  field.onChange(val ? val.toISOString() : '');
                  if (val) calculatePetAge(val.toISOString(), watch('breed'));
                  else setAgeResult(null);
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!error,
                    helperText: error?.message,
                  },
                }}
              />
            )}
          />

          {ageResult && (
            <Box sx={{ gridColumn: 'span 2', mt: 1 }}>
              <Alert severity="info">
                {t('Age Calculation')}:{' '}
                {ageResult.years > 0
                  ? `${ageResult.years} ${t('years')}, `
                  : ''}
                {ageResult.months > 0
                  ? `${ageResult.months} ${t('months')}`
                  : ''}
                {ageResult.humanYears > 0
                  ? ` (${ageResult.humanYears} ${t('human years')})`
                  : ''}
              </Alert>
            </Box>
          )}
        </Box>

        <RHFTextField
          name="favoriteActivities"
          label={t('Favorite Activities')}
          multiline
          rows={2}
          sx={{ mb: 2 }}
        />
        <RHFTextField
          name="healthAndRequirements"
          label={t('Health & Requirements')}
          multiline
          rows={2}
          sx={{ mb: 3 }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onCancel} variant="outlined">
            {t('Cancel')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={isSubmitting || isFormSubmitting}
          >
            {t('Add Pet')}
          </Button>
        </Box>
      </FormProvider>
    </Box>
  );
}
