import axios, { AxiosRequestConfig } from 'axios';

import { HOST_API, STORAGE_KEY } from '@/config-global';

// ----------------------------------------------------------------------

const axiosInstance = axios.create({ baseURL: HOST_API });

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) =>
    Promise.reject(
      (error.response && error.response.data) || 'Something went wrong'
    )
);

export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args: string | [string, AxiosRequestConfig]) => {
  const [url, config] = Array.isArray(args) ? args : [args];

  // Obtener el token de donde lo tengas almacenado (localStorage, sessionStorage, etc.)
  const token = localStorage.getItem(STORAGE_KEY); // o sessionStorage, cookies, etc.

  const headers = {
    ...config?.headers,
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const res = await axiosInstance.get(url, {
    ...config,
    headers,
  });

  return res.data;
};
// ----------------------------------------------------------------------

export const endpoints = {
  auth: {
    me: '/api/user/me',
    signIn: '/api/user/email/sign-in',
    registerAccountWithEmail: '/api/user/email/registerAccountWithEmail',
  },
  notification: {
    notifications: '/api/notifications/getNotifications',
    subscribe: '/api/notifications/subscribe',
    schedule: '/api/notifications/schedule',
    unsubscribe: '/api/notifications/unsubscribe',
    delete: '/api/notifications/delete',
    send: '/api/notifications/send',
    sendToAdmin: '/api/notifications/sendToAdmin',
    markAsRead: '/api/notifications/markAsRead',
    getSubscriptionDevices: '/api/notifications/getSubscriptionDevices',
    deleteAllSubscriptions: '/api/notifications/deleteAllSubscriptions',
  },
  admin: {
    users: {
      getAllRegisteredUsers: '/api/admin/getAllRegisteredUsers',
      updateUserById: '/api/admin/updateUserById',
      deleteUser: '/api/admin/users/delete',
      getUserStats: '/api/admin/users/getUserStats',
      getUserGrowth: '/api/admin/users/getUserGrowth',
      getPetStats: '/api/admin/users/getPetStats',
      getPetGrowth: '/api/admin/users/getPetGrowth',
      addPetForAdmin: '/api/admin/addPetForAdmin',
    },
    product: {
      list: '/api/admin/product/list',
      search: '/api/admin/product/search',
      getProductById: '/api/admin/product/details',
      createProduct: '/api/admin/createProduct',
      updateProduct: '/api/admin/updateProduct',
      deleteProduct: '/api/admin/deleteProduct',
      getAdminProductStats: '/api/admin/products/getAdminProductStats',
      getProductGrowth: '/api/admin/products/getProductGrowth',
    },
    qrcode: {
      getStats: '/api/admin/getQRStats',
      list: '/api/admin/getAllQrCodeList',
      search: '/api/admin/product/search',
      updateQRCode: '/api/admin/updateQRCode',
    },
    seo: {
      list: '/api/admin/getAllSeoList',
      createSeo: '/api/admin/createSeo',
      deleteSeo: '/api/admin/deleteSeo',
      updateSeoById: '/api/admin/updateSeoById',
    },
    feedback: {
      getAllFeedback: '/api/admin/getAllFeedback',
      deleteFeedback: '/api/admin/deleteFeedback',
    },
    petTags: {
      create: '/api/pet-tag/createOrder',
      getAll: '/api/pet-tag/getAllOrders',
      delete: '/api/pet-tag/deletePetTag',
      updateStatus: '/api/pet-tag/updatePetTagStatus',
    },
    promotions: {
      getAllPromotions: '/api/admin/getAllPromotions',
      createPromotion: '/api/admin/createPromotion',
      updatePromotion: '/api/admin/updatePromotion',
      deletePromotion: '/api/admin/deletePromotion',
      getPromotionById: '/api/admin/getPromotionById',
    },
    veterinaries: {
      list: '/api/admin/veterinaries',
      create: '/api/admin/veterinaries',
      details: (id: string) => `/api/admin/veterinaries/${id}`,
      update: (id: string) => `/api/admin/veterinaries/${id}`,
      delete: (id: string) => `/api/admin/veterinaries/${id}`,
    },
    birthdayReminders: {
      forceCheck: '/api/admin/forceBirthdayCheck',
    },
  },
  veterinary: {
    me: '/api/veterinary/me',
    details: (veterinaryId: string) => `/api/veterinary/${veterinaryId}`,
    members: (veterinaryId: string) =>
      `/api/veterinary/${veterinaryId}/members`,
    removeMember: (veterinaryId: string, memberId: string) =>
      `/api/veterinary/${veterinaryId}/members/${memberId}`,
    createOwner: (veterinaryId: string) =>
      `/api/veterinary/${veterinaryId}/owners`,
    searchOwners: (veterinaryId: string, query: string) =>
      `/api/veterinary/${veterinaryId}/owners/search?query=${encodeURIComponent(query)}`,
    pets: (veterinaryId: string) => `/api/veterinary/${veterinaryId}/pets`,
    associatePet: (veterinaryId: string, petId: string) =>
      `/api/veterinary/${veterinaryId}/pets/${petId}/associate`,
    clinicalRecord: (veterinaryId: string, petId: string) =>
      `/api/veterinary/${veterinaryId}/pets/${petId}/clinical-record`,
    clinicalRecordEntry: (
      veterinaryId: string,
      petId: string,
      section: string
    ) =>
      `/api/veterinary/${veterinaryId}/pets/${petId}/clinical-record/${section}`,
    clinicalRecordDeleteEntry: (
      veterinaryId: string,
      petId: string,
      section: string,
      entryId: string
    ) =>
      `/api/veterinary/${veterinaryId}/pets/${petId}/clinical-record/${section}/${entryId}`,
  },
  pet: {
    getProfileById: '/api/pet/getProfileById',
    getPublicProfileById: '/api/pet/getPublicProfileById',
    updatePetById: '/api/pet/updatePetById',
    createPet: '/api/pet/createPet',
    deletePet: '/api/pet/deletePet',
    details: '/api/pet/details',
    getMedicalRecordsByPet: '/api/pet/getMedicalRecordsByPet',
    updateMedicalRecord: '/api/pet/updateMedicalRecord',
    createMedicalRecord: '/api/pet/createMedicalRecord',
    getUserPetStats: '/api/pet/getUserPetStats',
    getUserUpcomingAppointments: '/api/pet/upcoming-appointments',
    getUserUpcomingAppointmentsGrouped:
      '/api/pet/upcoming-appointments/grouped',
    getAllPetsByStatus: '/api/pet/getAllPetsByStatus',
    searchPetsByName: '/api/pet/searchPetsByName',
  },
  user: {
    getAllPetsByUser: '/api/user/getAllPetsByUser',
    updateMyProfile: '/api/user/updateMyProfile',
    search: '/api/user/search',
    getUserById: '/api/user/details',
    createUser: '/api/user/create',
    deleteUser: '/api/user/delete',
    registerNewPetByQRcode: '/api/user/registerNewPetByQRcode',
    validateQrCode: '/api/user/validateQrCode',
    addPetToExistingUser: '/api/user/addPetToExistingUser',
    addPetToAuthenticatedUser: '/api/user/addPetToAuthenticatedUser',
    getSettings: '/api/user/settings',
    updateSettings: '/api/user/updateSettings',
    updatePassword: '/api/user/updatePassword',
    forgotPassword: '/api/user/forgotPassword',
    resetPassword: '/api/user/resetPassword',
    searchProducts: '/api/user/searchProducts',
    registerPetView: '/api/user/registerPetView',
    promotions: {
      getActivePromotions: '/api/user/getActivePromotions',
      getFeaturedPromotion: '/api/user/getFeaturedPromotion',
      validatePromoCode: '/api/user/validatePromoCode',
      usePromoCode: '/api/user/usePromoCode',
    },
    getSecurityConfig: '/api/user/getSecurityConfig',
    updateSecurityConfig: '/api/user/updateSecurityConfig',
    enable2FA: '/api/user/enable2FA',
    verify2FACode: '/api/user/verify2FACode',
    resend2FACode: '/api/user/resend2FACode',
    disable2FA: '/api/user/disable2FA',
    getDevices: '/api/user/getDevices',
    registerDevice: '/api/user/registerDevice',
    removeDevice: '/api/user/removeDevice',
    signOutAllDevices: '/api/user/signOutAllDevices',
    sendEmailVerification: '/api/user/sendEmailVerification',
    verifyEmailCode: '/api/user/verifyEmailCode',
    resendEmailVerification: '/api/user/resendEmailVerification',
    resend2FACodeForReset: '/api/user/resend2FACodeForReset',
    submitFeedback: '/api/user/submitFeedback',
  },
  mail: {
    list: '/api/mail/list',
    details: '/api/mail/details',
    labels: '/api/mail/labels',
  },
  post: {
    list: '/api/post/list',
    details: '/api/post/details',
    latest: '/api/post/latest',
    search: '/api/post/search',
  },
  product: {
    list: '/api/product/list',
    details: '/api/product/details',
  },
  chat: '/api/chat',
  kanban: '/api/kanban',
  calendar: '/api/calendar',
  calendarEvents: {
    getAllMedicalAppointmentsByUser:
      '/api/user/getAllMedicalAppointmentsByUser',
  },
  petsmarket: {
    listPublished: '/api/user/getAllPublishedProductList',
    getProductPublishedById: '/api/user/getProductPublishedById',
    getProductPublishedByCode: '/api/user/getProductPublishedByCode',
  },
  getIpInfo: '/api/public/ip-info',
};
