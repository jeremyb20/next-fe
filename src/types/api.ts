// types/Global response

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface FilterParams {
  [key: string]: any;
}

export interface QueryParams extends PaginationParams, FilterParams {}
export interface UsePaginatedOptions {
  refetchOnMount?: boolean;
  refetchOnWindowFocus?: boolean;
  staleTime?: number;
  retry?: number;
  enabled?: boolean;
  placeholderData?: any;
  refetchOnReconnect?: boolean;
  gcTime?: number;
}

export interface ApiResponse<T> {
  payload: T;
  success: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  message?: string;
}

export interface Ipagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
export interface QueryOptions {
  refetchOnMount?: boolean;
  refetchOnWindowFocus?: boolean;
  refetchOnReconnect?: boolean;
  gcTime?: number;
  staleTime?: number;
  retry?: number;
  enabled?: boolean;
  placeholderData?: any;
}

export interface BaseApiResponse {
  status: string;
  message: string;
  success?: boolean;
  payload?: any; // Opcional por si incluye datos adicionales
}

export interface BirthdayCheckDetail {
  petId: string;
  petName: string;
  ownerEmail: string;
  status: 'sent' | 'failed' | 'skipped';
  daysSinceBirthday: number;
  attempts: number;
  reason?: string;
}

export interface BirthdayCheckReport {
  evaluated: number;
  sent: number;
  failed: number;
  skipped: number;
  details: BirthdayCheckDetail[];
  startedAt: string;
  finishedAt: string;
  error?: string;
}

export interface BirthdayCheckResponse {
  success: boolean;
  message: string;
  report: BirthdayCheckReport;
}

// external interfaces
export interface NotificationData {
  image: string;
  _id: string;
  user: string;
  type: string;
  data: any;
  sentAt: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  scheduledFor: string | number | Date;
  id: string;
  title: string;
  body: string;
  scheduledTime: Date;
  status: 'scheduled' | 'sent' | 'canceled';
  __v: number;
  avatarUrl: string;
  category: string;
}

export interface SubscriptionPayload {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface ScheduleNotificationPayload {
  title: string;
  body: string;
  scheduledTime: string;
}

export interface NotificationResponse {
  id: string;
  status: 'scheduled' | 'sent' | 'canceled';
  message?: string;
}

export interface NotificationFormData {
  title: string;
  body: string;
  date: string;
  time: string;
  scheduledTime?: string;
  image: string;
}

// Interface para el perfil del usuario
interface IUserProfile {
  address: string;
  phone: string;
  country: string;
  name: string;
  username: string;
  photoProfile?: string;
  photo_id_profile?: string;
}

// Interface para la configuración del tema
export interface IUserThemeConfig {
  fontSizeScale: number;
  themeColorPresets: string;
  themeContrast: string;
  themeDirection: string;
  themeLayout: string;
  themeMode: string;
  themeStretch: boolean;
}

// Interface para los permisos
export interface IUserPermissions {
  showPhoneInfo: boolean;
  showEmailInfo: boolean;
  showPersonalInfo: boolean;
}

// Interface para la configuración completa
export interface IUserConfiguration {
  theme: IUserThemeConfig;
  permissions: IUserPermissions; // ← Permissions movido aquí
}
// Admin User interface
export interface IUser {
  _id: string;
  isVerified: boolean;
  memberId: string;
  id: string;
  email: string;
  updatedAt: string;
  createdAt: string;
  userStatus: string;
  role: 'admin' | 'veterinarian' | 'groomer' | 'user';
  pets: IPetProfile[] | null;
  userState: number;
  configuration: IUserConfiguration; // ← Permissions ahora está aquí
  profile: IUserProfile;
  // [key: string]: any; // Para permitir propiedades adicionales
}
export interface INotificationSettings {
  emailNotificationEnabled: boolean;
  lastNotificationSent: Date | null;
  notificationDaysBefore: number;
}

// Interfaz base para registros médicos
export interface IBaseMedicalRecord {
  observations: string;
  _id?: string;
}

// Vacunas con notificaciones
export interface IVaccinesControl
  extends IBaseMedicalRecord, INotificationSettings {
  dateOfApplication: string;
  nextVaccineDate: string;
  vaccineName: string;
}

// Desparasitaciones con notificaciones
export interface IDewormingControl
  extends IBaseMedicalRecord, INotificationSettings {
  dateOfApplication: string;
  nextDewormingDate: string;
  dewormerName: string;
}

// Visitas médicas con notificaciones
export interface IMedicalVisits
  extends IBaseMedicalRecord, INotificationSettings {
  visitDate: string;
  reasonForVisit: string;
  veterinarianName: string;
}

export interface IMedicalRecord {
  vaccines: IVaccinesControl[]; // ← Array para historial de vacunas
  deworming: IDewormingControl[]; // ← Array para historial de desparasitación
  datesOfMedicalVisits: IMedicalVisits[]; // ← Array para historial de visitas médicas
}

interface IPetPermissions {
  showPhoneInfo: boolean;
  showEmailInfo: boolean;
  showOwnerPetName: boolean;
  showBirthDate: boolean;
  showAddressInfo: boolean;
  showAgeInfo: boolean;
  showNotes: boolean;
  showVeterinarianContact: boolean;
  showPhoneVeterinarian: boolean;
  showHealthAndRequirements: boolean;
  showFavoriteActivities: boolean;
  showLocationInfo: boolean;
  showLocationConsent: boolean;
  showBreedInfo: boolean;
  showWeightInfo: boolean;
  showGenderInfo: boolean;
  showClinicalRecord: boolean;
  showAllergies: boolean;
  showMedications: boolean;
  showEmergencyContacts: boolean;
}

export interface IEmergencyContact {
  _id?: string;
  name: string;
  relationship?: string;
  phone: string;
  email?: string;
  isPrimary?: boolean;
}

export interface IPetProfile {
  lng: string;
  lat: string;
  _id: string;
  breed: string;
  updatedAt: string | number | Date;
  createdAt: string;
  memberPetId: string;
  genderSelected: string;
  weight: string;
  favoriteActivities: string;
  healthAndRequirements: string;
  phoneVeterinarian: string;
  veterinarianContact: string;
  address: string;
  idParental: string;
  petName: string;
  petFirstSurname?: string;
  petSecondSurname?: string;
  phone: string;
  photo: string;
  birthDate: string;
  ownerPetName: string;
  petStatus: string;
  petViewCounter: ILocation[];
  photo_id: string;
  isDigitalIdentificationActive: boolean;
  permissions: IPetPermissions;
  type?: string;
  owner?: IUserProfile;
  medicalRecord?: IMedicalRecord;
  notes?: string;
  petStatusReport: IPetStatusReport;
  veterinaryId?: string;
  registeredByUserId?: string;
  emergencyContacts?: IEmergencyContact[];
  birthdayEmailEnabled?: boolean;
}

interface IPetStatusReport {
  lostDate: string;
  lastSeenLocation: string;
  lostDescription: string;
  rewardAmount: string;
  isMicrochipped: boolean;
  microchipNumber: string;
}

interface ILocation {
  lat: string;
  lng: string;
  dateViewed: string;
  _id: string;
}

export interface IQrCode {
  _id: string;
  status: 'available' | 'assigned' | 'activated' | 'expired' | 'pending';
  purchaseInfo: PurchaseInfo;
  randomCode: string;
  assignedTo: any;
  assignedPet: any;
  activatedBy: any;
  activationDate: string;
  hostName: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
}

export interface PurchaseInfo {
  price: number;
  seller: string;
  soldDate: any;
}

export interface IQRStats {
  totalCodes: number;
  totalRevenue: number;
  byStatus: ByStatu[];
}

export interface UpcomingBirthDays {
  memberPetId: string;
  petName: string;
  birthDate: string;
  nextBirthday: string;
  daysUntil: number;
  age: number;
  photo: string;
  petStatus?: string;
}

export interface IPetStats {
  appointmentsCount: number;
  date: string;
  petsCount: number;
  petsNeedingVaccination: number;
  totalPetCareSpent: number;
  upcomingAppointments: number;
  vaccinationsCount: number;
  vetVisitsCount: number;
  upcomingBirthdays: UpcomingBirthDays[];
  upcomingBirthdaysNext30Days: UpcomingBirthDays[];
}

export interface ByStatu {
  status: string;
  count: number;
  totalValue: number;
}

export interface ISeoContent {
  language: string;
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  metaTags?: Array<{
    name: string;
    content: string;
    attribute?: string;
  }>;
  structuredData?: object;
}

export interface ISeo {
  _id?: string;
  pageId: string;
  route: string;
  contentType: string;
  contentId?: string;
  multiLanguageContent: ISeoContent[];
  status: 'active' | 'inactive' | 'draft';
  priority: number;
  changeFrequency: string;
  lastModified: Date;
  createdBy: string;
  updatedBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMedicalRecordResponse {
  _id: string;
  type: 'vaccine' | 'deworming' | 'medical_visit';
  date: string;
  name: string;
  nextDate?: string;
  veterinarianName?: string;
  observations?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IUserSettingsResponse {
  payload: any;
  theme: {
    fontSizeScale: number;
    themeColorPresets: string;
    themeContrast: string;
    themeDirection: string;
    themeLayout: string;
    themeMode: string;
    themeStretch: boolean;
  };
  permissions: {
    showPhoneInfo: boolean;
    showEmailInfo: boolean;
    showPersonalInfo: boolean;
  };
}

export interface IUpcomingAppointment {
  id: string;
  petId: string;
  petName: string;
  petPhoto?: string;
  type: 'vaccine' | 'deworming' | 'medical_visit';
  title: string;
  description: string;
  date: string;
  time?: string;
  location?: string;
  veterinarian?: string;
  veterinarianPhone?: string;
  status: 'upcoming' | 'overdue' | 'today';
  daysUntil: number;
}

export interface IUpcomingAppointmentsResponse {
  appointments: IUpcomingAppointment[];
  stats: {
    total: number;
    today: number;
    upcoming: number;
    overdue: number;
    byType: {
      vaccine: number;
      deworming: number;
      medical_visit: number;
    };
  };
  filters: {
    days: number;
    includePast: boolean;
    limit: number;
    petId: string;
  };
  date: string;
}

export interface IUpcomingAppointmentsGroupedResponse {
  pets: {
    petId: string;
    petName: string;
    petPhoto?: string;
    petStatus: string;
    totalAppointments: number;
    appointments: IUpcomingAppointment[];
  }[];
  totalPets: number;
  totalAppointments: number;
  date: string;
}

export interface IPromotions {
  id: string;
  _id: string;
  title: string;
  description: string;
  discount: number;
  validFrom: string;
  validUntil: string;
  urlImage?: string;
  urlImageId?: string;
  icon?: string;
  status: 'active' | 'inactive' | 'expired';
  priority: number;
  type: 'vaccine' | 'grooming' | 'consultation' | 'products' | 'general';
  termsAndConditions?: string;
  applicableTo?: string[];
  code?: string;
  usageLimit?: number;
  usedCount: number;
  createdAt: string;
  updatedAt: string;
  link: string;
  customIMG?: string;
  isExternalLink: boolean;
  buttonTextRedirect: string;
}

export interface DeviceInfo {
  name: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  location: string;
  userAgent: string;
  ipAddress?: string;
}

export type VeterinaryMemberRole = 'owner' | 'veterinarian' | 'staff';

export interface IVeterinary {
  _id: string;
  name: string;
  legalName?: string;
  licenseNumber?: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  website?: string;
  logo?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface IVeterinaryMember {
  _id: string;
  userId: IUser | string;
  veterinaryId: IVeterinary | string;
  memberRole: VeterinaryMemberRole;
  isActive: boolean;
  invitedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IClinicalRecordEntry {
  _id?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface IConsultation extends IClinicalRecordEntry {
  date: string;
  reason: string;
  diagnosis?: string;
  treatment?: string;
  weight?: string;
  temperature?: string;
  veterinarianName?: string;
}

export interface IAllergy extends IClinicalRecordEntry {
  name: string;
  severity?: 'mild' | 'moderate' | 'severe';
  reaction?: string;
  diagnosedAt?: string;
}

export interface IDisease extends IClinicalRecordEntry {
  name: string;
  status?: 'active' | 'resolved' | 'chronic';
  diagnosedAt?: string;
}

export interface IMedication extends IClinicalRecordEntry {
  name: string;
  dosage?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  prescribedBy?: string;
}

export interface ITreatment extends IClinicalRecordEntry {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export interface ISurgery extends IClinicalRecordEntry {
  name: string;
  date?: string;
  veterinarianName?: string;
}

export interface IClinicalRecord {
  _id: string;
  petId: string;
  veterinaryId: string;
  consultations: IConsultation[];
  allergies: IAllergy[];
  diseases: IDisease[];
  medications: IMedication[];
  treatments: ITreatment[];
  surgeries: ISurgery[];
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type ClinicalRecordSection =
  | 'consultations'
  | 'allergies'
  | 'diseases'
  | 'medications'
  | 'treatments'
  | 'surgeries';
