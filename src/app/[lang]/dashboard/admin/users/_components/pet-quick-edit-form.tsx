import * as Yup from 'yup';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import { useTheme } from '@mui/material/styles';
import DialogTitle from '@mui/material/DialogTitle';
import { yupResolver } from '@hookform/resolvers/yup';
import useMediaQuery from '@mui/system/useMediaQuery';
import { useForm, Controller } from 'react-hook-form';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useMemo, useState, useEffect, useCallback } from 'react';
import {
  Tab,
  Tabs,
  Stack,
  Typography,
  IconButton,
  ButtonGroup,
  InputAdornment,
} from '@mui/material';

import { countries } from '@/assets/data';
import { endpoints } from '@/utils/axios';
import Iconify from '@/components/iconify';
import { HOST_API } from '@/config-global';
import { OptionType } from '@/types/global';
import { PetFormValues } from '@/types/pet';
import { fData } from '@/utils/format-number';
import { IUser, IPetProfile } from '@/types/api';
import { useSnackbar } from '@/components/snackbar';
import { useTranslation } from '@/hooks/use-translation';
import UploadAvatar from '@/components/upload/upload-avatar';
import CardComponent from '@/sections/_examples/card-component';
import CustomPopover, { usePopover } from '@/components/custom-popover';
import { useCreateGenericMutation } from '@/hooks/user-generic-mutation';
import { parseWeight, BreedOptions, GENDER_OPTIONS } from '@/utils/constants';
import PetLocationMap from '@/app/[lang]/pet/_components/locations/pet-location-map';
import {
  getPhoneHelperText,
  getPhonePlaceholder,
  simplePhoneValidation,
} from '@/utils/phone-validation';
import FormProvider, {
  RHFSelect,
  RHFSwitch,
  RHFTextField,
  RHFAutocomplete,
} from '@/components/hook-form';
// ----------------------------------------------------------------------

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`pet-tabpanel-${index}`}
      aria-labelledby={`pet-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

// Opciones para los selects
const PET_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'lost', label: 'Lost' },
  { value: 'deceased', label: 'Deceased' },
];

type Props = {
  open: boolean;
  onClose: VoidFunction;
  currentPet?: IPetProfile;
  currentUser?: IUser;
  refetch: () => void;
  isAdmin?: boolean;
};

export default function PetQuickEditForm({
  currentPet,
  currentUser,
  open,
  onClose,
  refetch,
  isAdmin,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync } = useCreateGenericMutation();
  const [tabValue, setTabValue] = useState(0);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const popover = usePopover();
  const { t } = useTranslation();

  const [petPhoto, setPetPhoto] = useState<File | null>(null);
  const [petPhotoPreview, setPetPhotoPreview] = useState<string | null>(
    currentPet?.photo || null
  );
  const [photoIdToDelete, setPhotoIdToDelete] = useState<string | null>(null);

  const [petLocation, setPetLocation] = useState({
    lat: currentPet?.lat || '',
    lng: currentPet?.lng || '',
    address: currentPet?.address || '',
  });

  const [selectAllPermissions, setSelectAllPermissions] = useState({
    owner: false,
    pet: false,
    veterinarian: false,
  });

  // Función para manejar la subida de foto
  const handleDropPetPhoto = useCallback(
    (acceptedFiles: File[]) => {
      const newFile = acceptedFiles[0];
      if (newFile) {
        setPetPhoto(newFile);

        // Si hay una foto existente, guardar su photo_id para eliminarla después
        if (currentPet?.photo_id) {
          setPhotoIdToDelete(currentPet.photo_id);
        }

        // Crear preview para mostrar
        const previewUrl = URL.createObjectURL(newFile);
        setPetPhotoPreview(previewUrl);
      }
    },
    [currentPet?.photo_id]
  );

  // Función para eliminar la foto
  const handleRemovePetPhoto = useCallback(() => {
    setPetPhoto(null);

    // Si hay una foto existente, guardar su photo_id para eliminarla
    if (currentPet?.photo_id) {
      setPhotoIdToDelete(currentPet.photo_id);
    }

    if (petPhotoPreview) {
      // Si es una URL creada con createObjectURL, revócala
      if (petPhotoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(petPhotoPreview);
      }
    }

    setPetPhotoPreview(null);
  }, [currentPet?.photo_id, petPhotoPreview]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const petStatus = PET_STATUS_OPTIONS.find(
    (option) => option.value === currentPet?.petStatus
  );

  const NewPetSchema = Yup.object().shape({
    petName: Yup.string().required('Pet name is required'),
    petFirstSurname: Yup.string().optional().default(''),
    petSecondSurname: Yup.string().optional().default(''),
    petStatus: Yup.string().required('Status is required'),
    genderSelected: Yup.string().optional().default(''),
    breed: Yup.string().optional().default(''),
    weight: Yup.string().optional().default(''),
    birthDate: Yup.string().optional().default(''),
    favoriteActivities: Yup.string().optional().default(''),
    healthAndRequirements: Yup.string().optional().default(''),
    phoneVeterinarian: Yup.string()
      .optional()
      .default('')
      .test(
        'valid-phone',
        'Please enter a valid phone number for the selected country',
        simplePhoneValidation
      ),
    veterinarianContact: Yup.string().optional().default(''),
    address: Yup.string().optional().default(''),
    phone: Yup.string()
      .optional()
      .default('')
      .test(
        'valid-phone',
        'Please enter a valid phone number for the selected country',
        simplePhoneValidation
      ),
    ownerPetName: Yup.string().optional().default(''),
    // Permissions fields - todos son booleanos opcionales
    showPhoneInfo: Yup.boolean().optional().default(true),
    showOwnerPetName: Yup.boolean().optional().default(true),
    showBirthDate: Yup.boolean().optional().default(true),
    showAddressInfo: Yup.boolean().optional().default(true),
    showEmailInfo: Yup.boolean().optional().default(true),
    showVeterinarianContact: Yup.boolean().optional().default(true),
    showPhoneVeterinarian: Yup.boolean().optional().default(true),
    showHealthAndRequirements: Yup.boolean().optional().default(true),
    showFavoriteActivities: Yup.boolean().optional().default(true),
    showLocationInfo: Yup.boolean().optional().default(true),
    showLocationConsent: Yup.boolean().optional().default(true),
    showBreedInfo: Yup.boolean().optional().default(true),
    showWeightInfo: Yup.boolean().optional().default(true),
    showGenderInfo: Yup.boolean().optional().default(true),
    notes: Yup.string().optional().default(''),
    lostDate: Yup.string().optional().default(''),
    lastSeenLocation: Yup.string().optional().default(''),
    lostDescription: Yup.string().optional().default(''),
    rewardAmount: Yup.string().optional().default(''),
    isMicrochipped: Yup.boolean().optional().default(false),
    microchipNumber: Yup.string().optional().default(''),
    isDigitalIdentificationActive: Yup.boolean().optional().default(false),
  });

  const defaultValues: PetFormValues = useMemo(() => {
    const parsedWeight = parseWeight(currentPet?.weight);
    return {
      petName: currentPet?.petName || '',
      petFirstSurname: currentPet?.petFirstSurname || '',
      petSecondSurname: currentPet?.petSecondSurname || '',
      genderSelected: currentPet?.genderSelected || '',
      breed: currentPet?.breed || '',
      weight: parsedWeight.value,
      birthDate: currentPet?.birthDate
        ? new Date(currentPet.birthDate).toISOString() // Convertir a ISO
        : '',
      // birthDate: currentPet?.birthDate || '',
      favoriteActivities: currentPet?.favoriteActivities || '',
      healthAndRequirements: currentPet?.healthAndRequirements || '',
      phoneVeterinarian: currentPet?.phoneVeterinarian || '',
      veterinarianContact: currentPet?.veterinarianContact || '',
      address: currentPet?.address || '',
      phone: currentPet?.phone || '',
      ownerPetName: currentPet?.ownerPetName || '',
      petStatus: currentPet?.petStatus || 'active',
      // Permissions defaults
      showPhoneInfo: currentPet?.permissions?.showPhoneInfo ?? true,
      showEmailInfo: currentPet?.permissions?.showEmailInfo ?? true,
      showOwnerPetName: currentPet?.permissions?.showOwnerPetName ?? true,
      showBirthDate: currentPet?.permissions?.showBirthDate ?? true,
      showAddressInfo: currentPet?.permissions?.showAddressInfo ?? true,
      showVeterinarianContact:
        currentPet?.permissions?.showVeterinarianContact ?? true,
      showPhoneVeterinarian:
        currentPet?.permissions?.showPhoneVeterinarian ?? true,
      showHealthAndRequirements:
        currentPet?.permissions?.showHealthAndRequirements ?? true,
      showFavoriteActivities:
        currentPet?.permissions?.showFavoriteActivities ?? true,
      showLocationInfo: currentPet?.permissions?.showLocationInfo ?? true,
      showLocationConsent: currentPet?.permissions?.showLocationConsent ?? true,
      showBreedInfo: currentPet?.permissions?.showBreedInfo ?? true,
      showWeightInfo: currentPet?.permissions?.showWeightInfo ?? true,
      showGenderInfo: currentPet?.permissions?.showGenderInfo ?? true,
      isDigitalIdentificationActive:
        currentPet?.isDigitalIdentificationActive || false,
      notes: currentPet?.notes || '',
      lostDate: currentPet?.petStatusReport.lostDate || '',
      lastSeenLocation: currentPet?.petStatusReport.lastSeenLocation || '',
      lostDescription: currentPet?.petStatusReport.lostDescription || '',
      rewardAmount: currentPet?.petStatusReport.rewardAmount || '',
      isMicrochipped: currentPet?.petStatusReport.isMicrochipped || false,
      microchipNumber: currentPet?.petStatusReport.microchipNumber || '',
    };
  }, [currentPet]);

  const methods = useForm<PetFormValues>({
    resolver: yupResolver(NewPetSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { isSubmitting },
  } = methods;
  const watchPetStatus = watch('petStatus');
  const showLostFields = watchPetStatus === 'lost';
  const watchPhone = watch('phone');
  const watchPhoneVeterinarian = watch('phoneVeterinarian');

  const handleWeightUnitChange = (unit: 'kg' | 'lb') => {
    setWeightUnit(unit);
  };

  const handleSelectAll = (
    section: 'owner' | 'pet' | 'veterinarian',
    isChecked: boolean
  ) => {
    setSelectAllPermissions((prev) => ({ ...prev, [section]: isChecked }));
    if (section === 'owner') {
      setValue('showPhoneInfo', isChecked);
      setValue('showEmailInfo', isChecked);
      setValue('showOwnerPetName', isChecked);
    } else if (section === 'pet') {
      setValue('showBirthDate', isChecked);
      setValue('showFavoriteActivities', isChecked);
      setValue('showHealthAndRequirements', isChecked);
      setValue('showAddressInfo', isChecked);
      setValue('showLocationInfo', isChecked);
      setValue('showLocationConsent', isChecked);
      setValue('showBreedInfo', isChecked);
      setValue('showWeightInfo', isChecked);
      setValue('showGenderInfo', isChecked);
    } else if (section === 'veterinarian') {
      setValue('showVeterinarianContact', isChecked);
      setValue('showPhoneVeterinarian', isChecked);
    }
  };

  const onSubmit = async (data: PetFormValues) => {
    try {
      const weightWithUnit = data.weight ? `${data.weight} ${weightUnit}` : '';
      const userPetId = currentUser?._id || '';
      const petData = {
        ...data,
        id: currentPet?._id,
        weight: weightWithUnit,
        lat: petLocation.lat,
        lng: petLocation.lng,
        genderSelected: data.genderSelected,

        // Si el usuario eliminó la foto, agregar flag para eliminar
        ...(photoIdToDelete &&
          !petPhoto &&
          !petPhotoPreview && { removePhoto: true }),
        // Agregar photo_id de la imagen anterior si existe
        ...(photoIdToDelete && { photo_id: photoIdToDelete }),
        // Estructura para las permissions
        permissions: {
          showPhoneInfo: data.showPhoneInfo,
          showEmailInfo: data.showEmailInfo,
          showOwnerPetName: data.showOwnerPetName,
          showBirthDate: data.showBirthDate,
          showAddressInfo: data.showAddressInfo,
          showVeterinarianContact: data.showVeterinarianContact,
          showPhoneVeterinarian: data.showPhoneVeterinarian,
          showHealthAndRequirements: data.showHealthAndRequirements,
          showFavoriteActivities: data.showFavoriteActivities,
          showLocationInfo: data.showLocationInfo,
          showLocationConsent: data.showLocationConsent,
          showBreedInfo: data.showBreedInfo,
          showWeightInfo: data.showWeightInfo,
          showGenderInfo: data.showGenderInfo,
        },
        petStatusReport: {
          lostDate: data.lostDate || undefined,
          lastSeenLocation: data.lastSeenLocation || undefined,
          lostDescription: data.lostDescription || undefined,
          rewardAmount: data.rewardAmount || undefined,
          isMicrochipped: data.isMicrochipped,
          microchipNumber: data.microchipNumber || undefined,
        },
      };

      // Crear el payload según el formato que espera tu API
      const payload = {
        petData: petData,
        userId: userPetId,
        // Solo agregar la imagen si existe
        ...(petPhoto && { image: petPhoto }),
      };

      const endpoint = currentPet?._id
        ? `${HOST_API}${endpoints.pet.updatePetById}`
        : `${HOST_API}${endpoints.pet.createPet}`;

      const method = currentPet?._id ? 'PUT' : 'POST';

      await mutateAsync<typeof payload>({
        payload: payload as any,
        pEndpoint: endpoint,
        method,
        isFormData: Boolean(petPhoto),
      });

      refetch();
      onClose();
      enqueueSnackbar(
        currentPet?._id ? t('Update success!') : t('Pet created successfully!'),
        {
          variant: 'success',
        }
      );
    } catch (error) {
      console.error(error);
      enqueueSnackbar(t('Error updating pet'), { variant: 'error' });
    }
  };
  // Reemplaza useMemo por useEffect para weightUnit
  useEffect(() => {
    if (currentPet?.weight) {
      const parsedWeight = parseWeight(currentPet.weight);
      setWeightUnit(parsedWeight.unit as 'kg' | 'lb');
    } else {
      setWeightUnit('kg');
    }
  }, [currentPet]);

  // Agrega este useEffect para resetear el formulario
  useEffect(() => {
    if (open && currentPet) {
      methods.reset(defaultValues);
      setPetLocation({
        lat: currentPet.lat || '',
        lng: currentPet.lng || '',
        address: currentPet.address || '',
      });
    }
  }, [open, currentPet, methods, defaultValues]);

  // Agrega un useEffect para limpiar las URLs
  useEffect(
    () => () => {
      if (petPhotoPreview && petPhotoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(petPhotoPreview);
      }
    },
    [petPhotoPreview]
  );

  return (
    <Dialog
      fullWidth
      maxWidth="md"
      open={open}
      onClose={() => {
        setPetPhotoPreview(null);
        onClose();
      }}
      fullScreen={isMobile}
      scroll="paper"
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={2}>
          {t('Edit')} {t(currentPet?.petName ?? '')}
          {petStatus && (
            <Alert
              variant="outlined"
              severity={
                petStatus.value === 'active'
                  ? 'success'
                  : petStatus.value === 'lost'
                    ? 'warning'
                    : 'info'
              }
            >
              {t(petStatus.label)}
            </Alert>
          )}
        </Stack>
      </DialogTitle>
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={(themes) => ({
          position: 'absolute',
          right: 8,
          top: 8,
          color: themes.palette.grey[500],
        })}
      >
        <Iconify icon="mingcute:close-line" />
      </IconButton>
      <DialogContent dividers sx={{ p: 1 }}>
        <FormProvider methods={methods}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            scrollButtons="auto"
            variant={isMobile ? 'scrollable' : 'fullWidth'}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                fontWeight: 600,
                minHeight: 60,
              },
            }}
          >
            {[
              {
                id: 0,
                value: 'information',
                label: t('Information'),
                icon: 'solar:user-rounded-linear',
              },
              {
                id: 1,
                value: 'permissions',
                label: t('Permissions'),
                icon: 'solar:shield-keyhole-linear',
              },
              {
                id: 2,
                value: 'location',
                label: t('Pet Location'),
                icon: 'solar:point-on-map-outline',
              },
            ].map((tab) => (
              <Tab
                key={tab.value}
                value={tab.id}
                label={tab.label}
                icon={<Iconify icon={tab.icon} />}
                iconPosition="start"
              />
            ))}
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <CardComponent sx={{ p: 2 }}>
              <Stack
                my={1}
                spacing={1}
                direction="row"
                justifyContent="space-around"
              >
                <Stack>
                  <UploadAvatar
                    file={petPhotoPreview || currentPet?.photo || null}
                    onDrop={handleDropPetPhoto}
                    onDelete={handleRemovePetPhoto}
                    validator={(fileData) => {
                      // Validar tipo de archivo
                      const allowedTypes = [
                        'image/jpeg',
                        'image/jpg',
                        'image/png',
                        'image/gif',
                      ];
                      if (!allowedTypes.includes(fileData.type)) {
                        return {
                          code: 'invalid-file-type',
                          message: t(
                            'Only JPEG, JPG, PNG or GIF images are allowed'
                          ),
                        };
                      }

                      // Validar tamaño (2MB máximo)
                      if (fileData.size > 2 * 1024 * 1024) {
                        return {
                          code: 'file-too-large',
                          message: `${t('Image is too large. Maximum')} ${fData(
                            2 * 1024 * 1024
                          )}`,
                        };
                      }

                      return null;
                    }}
                    helperText={
                      <Typography
                        variant="caption"
                        sx={{
                          mt: 2,
                          mx: 'auto',
                          display: 'block',
                          textAlign: 'center',
                          color: 'text.disabled',
                        }}
                      >
                        {t('Allowed *.jpeg, *.jpg, *.png, *.gif')}
                        <br /> {t('max size of')} {fData(2 * 1024 * 1024)}
                      </Typography>
                    }
                  />
                </Stack>
              </Stack>

              <Box
                rowGap={3}
                columnGap={2}
                display="grid"
                gridTemplateColumns={{
                  xs: 'repeat(1, 1fr)',
                  sm: 'repeat(2, 1fr)',
                }}
              >
                {isAdmin && (
                  <RHFSwitch
                    name="isDigitalIdentificationActive"
                    labelPlacement="start"
                    label={t('Digital ID Active')}
                    sx={{
                      justifyContent: 'space-between',
                      flexDirection: 'row-reverse',
                      width: '100%',
                      mx: 0,
                    }}
                  />
                )}
                <RHFSelect name="petStatus" label={t('Current Status')}>
                  {PET_STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {t(status.label)}
                    </MenuItem>
                  ))}
                </RHFSelect>
                {showLostFields && (
                  <Box
                    sx={{
                      gridColumn: '1 / -1',
                      border: '1.5px solid',
                      borderColor: 'warning.main',
                      borderRadius: 2,
                      bgcolor: (th) =>
                        th.palette.mode === 'dark'
                          ? 'rgba(255, 171, 0, 0.08)'
                          : 'warning.lighter',
                      p: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Iconify
                        icon="solar:danger-triangle-bold"
                        width={22}
                        sx={{ color: 'warning.dark' }}
                      />
                      <Typography
                        variant="subtitle2"
                        sx={{ color: 'warning.dark', fontWeight: 700 }}
                      >
                        {t('Lost Pet Information')}
                      </Typography>
                    </Stack>

                    <Controller
                      name="lostDate"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          views={['year', 'month', 'day']}
                          label={t('Date Lost')}
                          maxDate={new Date()}
                          value={field.value ? new Date(field.value) : null}
                          onChange={(newValue) => {
                            field.onChange(
                              newValue ? newValue.toISOString() : ''
                            );
                          }}
                          slotProps={{ textField: { fullWidth: true } }}
                        />
                      )}
                    />
                    <RHFTextField
                      name="lastSeenLocation"
                      label={t('Last Seen Location')}
                      multiline
                      rows={2}
                    />
                    <RHFTextField
                      name="lostDescription"
                      label={t('Description of Lost Pet')}
                      multiline
                      rows={3}
                      placeholder={t(
                        'Describe the circumstances, physical characteristics, etc.'
                      )}
                    />
                    <RHFTextField
                      name="rewardAmount"
                      label={t('Reward Amount (optional)')}
                      type="number"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">₡</InputAdornment>
                        ),
                      }}
                    />
                    <RHFSwitch
                      name="isMicrochipped"
                      label={t('Is Microchipped?')}
                      labelPlacement="start"
                      sx={{
                        justifyContent: 'space-between',
                        flexDirection: 'row-reverse',
                        width: '100%',
                        mx: 0,
                      }}
                    />
                    <RHFTextField
                      name="microchipNumber"
                      label={t('Microchip Number')}
                      placeholder={t('Enter microchip number')}
                      sx={{
                        display: watch('isMicrochipped') ? 'block' : 'none',
                      }}
                    />
                  </Box>
                )}
                <RHFSelect name="genderSelected" label={t('Gender')}>
                  {GENDER_OPTIONS.map((gender) => (
                    <MenuItem key={gender.value} value={gender.value}>
                      {t(gender.label)}
                    </MenuItem>
                  ))}
                </RHFSelect>
                <RHFTextField name="petName" label={t('Pet Name')} />
                <RHFTextField
                  name="petFirstSurname"
                  label={t('First Surname')}
                />
                <RHFTextField
                  name="petSecondSurname"
                  label={t('Second Surname')}
                />
                {/* <RHFTextField name="breed" label="Breed" /> */}
                <RHFAutocomplete
                  name="breed"
                  label={t('Breed')}
                  placeholder={t('Choose breed')}
                  options={BreedOptions.todos}
                  getOptionLabel={(option: OptionType | string) => {
                    if (typeof option === 'string') {
                      // Buscar la opción por el value string
                      const foundOption = BreedOptions.todos.find(
                        (opt) => opt.value === option
                      );
                      return foundOption ? foundOption.label : option;
                    }
                    return option.label;
                  }}
                  isOptionEqualToValue={(option, value) => {
                    if (typeof value === 'string') {
                      return option.value === value;
                    }
                    return option.value === value?.value;
                  }}
                  onChange={(event, newValue) => {
                    // Asegurar que solo se guarde el value como string
                    let stringValue = '';
                    if (newValue) {
                      if (typeof newValue === 'string') {
                        stringValue = newValue;
                      } else if (
                        typeof newValue === 'object' &&
                        'value' in newValue
                      ) {
                        stringValue = newValue.value;
                      }
                    }
                    // Actualizar el valor del formulario
                    setValue('breed', stringValue, { shouldValidate: true });
                  }}
                  renderOption={(props, option) => (
                    <li {...props} key={option.value}>
                      {option.label}
                    </li>
                  )}
                />
                <RHFTextField
                  name="weight"
                  label={t('Weight')}
                  type="number"
                  inputProps={{ step: '0.1' }} // Para permitir decimales
                  InputProps={{
                    endAdornment: (
                      <ButtonGroup
                        variant="outlined"
                        aria-label="Weight unit selector"
                        size="small"
                      >
                        <Button
                          onClick={() => handleWeightUnitChange('kg')}
                          variant={
                            weightUnit === 'kg' ? 'contained' : 'outlined'
                          }
                        >
                          kg
                        </Button>
                        <Button
                          onClick={() => handleWeightUnitChange('lb')}
                          variant={
                            weightUnit === 'lb' ? 'contained' : 'outlined'
                          }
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
                  defaultValue={defaultValues.birthDate}
                  render={({ field }) => (
                    <DatePicker
                      views={['year', 'month', 'day']}
                      label={t('Birth Date')}
                      minDate={new Date('2000-03-01')}
                      maxDate={new Date()}
                      value={field.value ? new Date(field.value) : null}
                      onChange={(newValue) => {
                        field.onChange(newValue ? newValue.toISOString() : '');
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                        },
                      }}
                    />
                  )}
                />
                <RHFTextField name="ownerPetName" label={t('Owner Name')} />
                <RHFTextField
                  name="phone"
                  label={t('Phone Number')}
                  placeholder={getPhonePlaceholder(
                    currentUser?.profile?.country || '',
                    'Phone number'
                  )}
                  helperText={getPhoneHelperText(
                    currentUser?.profile?.country || '',
                    watchPhone,
                    t
                  )}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Iconify
                            icon={`flag:${countries
                              .find(
                                (c) =>
                                  c.label.toLowerCase() ===
                                  currentUser?.profile?.country?.toLowerCase()
                              )
                              ?.code.toLowerCase()}-4x3`}
                          />
                          <Box>
                            (+
                            {`${countries
                              .find(
                                (c) =>
                                  c.label.toLowerCase() ===
                                  currentUser?.profile?.country?.toLowerCase()
                              )
                              ?.phone.toLowerCase()}`}{' '}
                            )
                          </Box>
                        </Stack>
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <IconButton onClick={popover.onOpen}>
                        <Iconify icon="line-md:cog-filled" />
                      </IconButton>
                    ),
                  }}
                />
                <CustomPopover
                  open={popover.open}
                  onClose={popover.onClose}
                  arrow="right-top"
                  sx={{ width: 140 }}
                >
                  <MenuItem
                    onClick={() => {
                      setValue('phone', currentUser?.profile?.phone || '');
                      popover.onClose();
                    }}
                  >
                    Set to {currentUser?.profile?.phone} {' * '}
                    <Iconify icon="line-md:phone" />
                  </MenuItem>
                </CustomPopover>
                <RHFTextField
                  name="favoriteActivities"
                  label={t('Favorite Activities')}
                  multiline
                  rows={2}
                />
                <RHFTextField
                  name="healthAndRequirements"
                  label={t('Health & Requirements')}
                  multiline
                  rows={2}
                />
                <RHFTextField
                  name="veterinarianContact"
                  label={t('Veterinarian Name')}
                />
                <RHFTextField
                  name="phoneVeterinarian"
                  label={t('Veterinarian Phone')}
                  placeholder={getPhonePlaceholder(
                    currentUser?.profile?.country || '',
                    'Veterinarian Phone'
                  )}
                  helperText={getPhoneHelperText(
                    currentUser?.profile?.country || '',
                    watchPhoneVeterinarian,
                    t
                  )}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Iconify
                            icon={`flag:${countries
                              .find(
                                (c) =>
                                  c.label.toLowerCase() ===
                                  currentUser?.profile?.country?.toLowerCase()
                              )
                              ?.code.toLowerCase()}-4x3`}
                          />
                          <Box>
                            (+
                            {`${countries
                              .find(
                                (c) =>
                                  c.label.toLowerCase() ===
                                  currentUser?.profile?.country?.toLowerCase()
                              )
                              ?.phone.toLowerCase()}`}{' '}
                            )
                          </Box>
                        </Stack>
                      </InputAdornment>
                    ),
                  }}
                />

                <RHFTextField
                  name="address"
                  label={t('Address')}
                  multiline
                  rows={2}
                  sx={{ gridColumn: '1 / -1' }}
                />
                <RHFTextField
                  name="notes"
                  label={t('Notes')}
                  multiline
                  rows={2}
                  sx={{ gridColumn: '1 / -1' }}
                />
              </Box>
            </CardComponent>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Box
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{ xs: 'repeat(1, 1fr)' }}
            >
              <Stack
                spacing={1.5}
                sx={{ p: 3, borderRadius: 2, bgcolor: 'background.neutral' }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6">
                    {t('Contact Information')}
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      handleSelectAll('owner', !selectAllPermissions.owner)
                    }
                    startIcon={
                      <Iconify
                        icon={
                          selectAllPermissions.owner
                            ? 'mdi:checkbox-marked'
                            : 'mdi:checkbox-blank-outline'
                        }
                      />
                    }
                  >
                    {selectAllPermissions.owner
                      ? t('Unselect All')
                      : t('Select All')}
                  </Button>
                </Stack>
                <RHFSwitch
                  name="showPhoneInfo"
                  labelPlacement="start"
                  label="Show Phone Number"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showEmailInfo"
                  labelPlacement="start"
                  label="Show Email Info"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showOwnerPetName"
                  labelPlacement="start"
                  label="Show Owner Name"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showAddressInfo"
                  labelPlacement="start"
                  label="Show Address Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showLocationInfo"
                  labelPlacement="start"
                  label="Show Location Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
              </Stack>

              <Stack
                spacing={1.5}
                sx={{ p: 3, borderRadius: 2, bgcolor: 'background.neutral' }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6">{t('Pet Information')}</Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      handleSelectAll('pet', !selectAllPermissions.pet)
                    }
                    startIcon={
                      <Iconify
                        icon={
                          selectAllPermissions.pet
                            ? 'mdi:checkbox-marked'
                            : 'mdi:checkbox-blank-outline'
                        }
                      />
                    }
                  >
                    {selectAllPermissions.pet
                      ? t('Unselect All')
                      : t('Select All')}
                  </Button>
                </Stack>
                <RHFSwitch
                  name="showBirthDate"
                  labelPlacement="start"
                  label="Show Birth Date"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showFavoriteActivities"
                  labelPlacement="start"
                  label="Show Favorite Activities"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showHealthAndRequirements"
                  labelPlacement="start"
                  label="Show Health & Requirements"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showLocationConsent"
                  labelPlacement="start"
                  label="Show Consent Location Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showBreedInfo"
                  labelPlacement="start"
                  label="Show Breed Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showWeightInfo"
                  labelPlacement="start"
                  label="Show Weight Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showGenderInfo"
                  labelPlacement="start"
                  label="Show Gender Information"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
              </Stack>

              <Stack
                spacing={1.5}
                sx={{ p: 3, borderRadius: 2, bgcolor: 'background.neutral' }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6">
                    {t('Veterinarian Information')}
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      handleSelectAll(
                        'veterinarian',
                        !selectAllPermissions.veterinarian
                      )
                    }
                    startIcon={
                      <Iconify
                        icon={
                          selectAllPermissions.veterinarian
                            ? 'mdi:checkbox-marked'
                            : 'mdi:checkbox-blank-outline'
                        }
                      />
                    }
                  >
                    {selectAllPermissions.veterinarian
                      ? t('Unselect All')
                      : t('Select All')}
                  </Button>
                </Stack>
                <RHFSwitch
                  name="showVeterinarianContact"
                  labelPlacement="start"
                  label="Show Veterinarian Name"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
                <RHFSwitch
                  name="showPhoneVeterinarian"
                  labelPlacement="start"
                  label="Show Veterinarian Phone"
                  sx={{
                    justifyContent: 'space-between',
                    flexDirection: 'row-reverse',
                    width: '100%',
                    mx: 0,
                  }}
                />
              </Stack>
            </Box>
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            <Box
              sx={{ maxHeight: isMobile ? '85vh' : '55vh', overflow: 'auto' }}
            >
              <Stack spacing={3}>
                <Typography variant="h6">📍 {t('Pet Location')}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {t(
                    'Click on the map to set your pet location or search for an address'
                  )}
                </Typography>

                <PetLocationMap
                  initialLocation={petLocation}
                  onLocationChange={(loc) =>
                    setPetLocation({
                      lat: loc.lat,
                      lng: loc.lng,
                      address: loc.address ?? '',
                    })
                  }
                  readOnly={false}
                />
              </Stack>
            </Box>
          </TabPanel>
        </FormProvider>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          {t('Cancel')}
        </Button>

        <Button
          type="submit"
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          loading={isSubmitting}
        >
          {t('Update Pet')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
