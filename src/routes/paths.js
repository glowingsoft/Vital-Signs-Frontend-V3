import { paramCase } from 'src/utils/change-case';

import { _id, _postTitles } from 'src/_mock/assets';

// ----------------------------------------------------------------------

const MOCK_ID = _id[1];

const MOCK_TITLE = _postTitles[2];

const ROOTS = {
  AUTH: '',
  AUTH_DEMO: '/auth-demo',
  DASHBOARD: '/doctor',
  ADMIN_DASHBOARD: '/super-admin',
  SUPER_ADMIN_DASHBOARD: '/super-admin-dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  pricing: '/pricing',
  payment: '/payment',
  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  terms: '/terms',
  verify: '/verify',
  policy: '/privacy-policy',
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',
  components: '/components',
  docs: 'https://docs.minimals.cc',
  changelog: 'https://docs.minimals.cc/changelog',
  zoneStore: 'https://mui.com/store/items/zone-landing-page/',
  minimalStore: 'https://mui.com/store/items/minimal-dashboard/',
  freeUI: 'https://mui.com/store/items/minimal-dashboard-free/',
  figma: 'https://www.figma.com/design/cAPz4pYPtQEXivqe11EcDE/%5BPreview%5D-Minimal-Web.v6.0.0',
  product: {
    root: `/product`,
    checkout: `/product/checkout`,
    details: (id) => `/product/${id}`,
    demo: { details: `/product/${MOCK_ID}` },
  },
  post: {
    root: `/post`,
    details: (title) => `/post/${paramCase(title)}`,
    demo: { details: `/post/${paramCase(MOCK_TITLE)}` },
  },
  // AUTH
  auth: {
    amplify: {
      signIn: `${ROOTS.AUTH}/amplify/sign-in`,
      verify: `${ROOTS.AUTH}/amplify/verify`,
      signUp: `${ROOTS.AUTH}/amplify/sign-up`,
      updatePassword: `${ROOTS.AUTH}/amplify/update-password`,
      resetPassword: `${ROOTS.AUTH}/amplify/reset-password`,
    },
    jwt: {
      signIn: `${ROOTS.AUTH}/login`,
      signUp: `${ROOTS.AUTH}/sign-up`,
      forgotPassword: `${ROOTS.AUTH}/forgot-password`,
      resetPassword: `${ROOTS.AUTH}/reset-password`,
      newPassword: `${ROOTS.AUTH}/new-password`,
    },
    firebase: {
      signIn: `${ROOTS.AUTH}/firebase/sign-in`,
      verify: `${ROOTS.AUTH}/firebase/verify`,
      signUp: `${ROOTS.AUTH}/firebase/sign-up`,
      resetPassword: `${ROOTS.AUTH}/firebase/reset-password`,
    },
    auth0: {
      signIn: `${ROOTS.AUTH}/auth0/sign-in`,
    },
    supabase: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      verify: `${ROOTS.AUTH}/supabase/verify`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
      updatePassword: `${ROOTS.AUTH}/supabase/update-password`,
      resetPassword: `${ROOTS.AUTH}/supabase/reset-password`,
    },
  },
  authDemo: {
    split: {
      signIn: `${ROOTS.AUTH_DEMO}/split/sign-in`,
      signUp: `${ROOTS.AUTH_DEMO}/split/sign-up`,
      resetPassword: `${ROOTS.AUTH_DEMO}/split/reset-password`,
      updatePassword: `${ROOTS.AUTH_DEMO}/split/update-password`,
      verify: `${ROOTS.AUTH_DEMO}/split/verify`,
    },
    centered: {
      signIn: `${ROOTS.AUTH_DEMO}/centered/sign-in`,
      signUp: `${ROOTS.AUTH_DEMO}/centered/sign-up`,
      resetPassword: `${ROOTS.AUTH_DEMO}/centered/reset-password`,
      updatePassword: `${ROOTS.AUTH_DEMO}/centered/update-password`,
      verify: `${ROOTS.AUTH_DEMO}/centered/verify`,
    },
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    records: {
      root: `${ROOTS.DASHBOARD}/records`,
      list: `${ROOTS.DASHBOARD}/records/list`,
      detail: (id) => `${ROOTS.DASHBOARD}/records/${id}`,
    },
    patients: {
      root: `${ROOTS.DASHBOARD}/patients`,
      list: `${ROOTS.DASHBOARD}/patients/list`,
      detail: (id) => `${ROOTS.DASHBOARD}/patients/${id}`,
    },
    transcription: {
      root: `${ROOTS.DASHBOARD}/transcriptions`,
      list: `${ROOTS.DASHBOARD}/transcriptions/list`,
      detail: (id) => `${ROOTS.DASHBOARD}/transcriptions/${id}`,
    },

    appointments: {
      root: `${ROOTS.DASHBOARD}/appointments`,
      list: `${ROOTS.DASHBOARD}/appointments/list`,
      detail: (id) => `${ROOTS.DASHBOARD}/appointments/${id}`,
    },
    account: `${ROOTS.DASHBOARD}/account`,

    chat: `${ROOTS.DASHBOARD}/chat`,
  },
  // ADMIN DASHBOARD
  adminDashboard: {

    root: ROOTS.ADMIN_DASHBOARD,
    records: {
      root: `${ROOTS.ADMIN_DASHBOARD}/records`,
      list: `${ROOTS.ADMIN_DASHBOARD}/records/list`,
      detail: (id) => `${ROOTS.ADMIN_DASHBOARD}/records/${id}`,
    },
    patients: {
      root: `${ROOTS.ADMIN_DASHBOARD}/patients`,
      list: `${ROOTS.ADMIN_DASHBOARD}/patients/list`,
      detail: (id) => `${ROOTS.ADMIN_DASHBOARD}/patients/${id}`,
    },
    supervisor: {
      root: `${ROOTS.ADMIN_DASHBOARD}/supervisors`,
    },
    doctor: {
      root: `${ROOTS.ADMIN_DASHBOARD}/doctors`,
      list: `${ROOTS.ADMIN_DASHBOARD}/doctors/list`,
      detail: (id) => `${ROOTS.ADMIN_DASHBOARD}/doctors/${id}`,
    },
    transcription: {
      root: `${ROOTS.ADMIN_DASHBOARD}/transcriptions`,
      list: `${ROOTS.ADMIN_DASHBOARD}/transcriptions/list`,
      detail: (id) => `${ROOTS.ADMIN_DASHBOARD}/transcriptions/${id}`,
    },

    appointments: {
      root: `${ROOTS.ADMIN_DASHBOARD}/appointments`,
      list: `${ROOTS.ADMIN_DASHBOARD}/appointments/list`,
      detail: (id) => `${ROOTS.ADMIN_DASHBOARD}/appointments/${id}`,
    },
    speciality: `${ROOTS.ADMIN_DASHBOARD}/speciality`,
    sources: `${ROOTS.ADMIN_DASHBOARD}/sources`,
    faqs: `${ROOTS.ADMIN_DASHBOARD}/faqs`,
    about: `${ROOTS.ADMIN_DASHBOARD}/about-us`,
    monitoring: `${ROOTS.ADMIN_DASHBOARD}/monitoring`,
    tac: `${ROOTS.ADMIN_DASHBOARD}/tac`,
    policy: `${ROOTS.ADMIN_DASHBOARD}/policy`,
    profile: `${ROOTS.ADMIN_DASHBOARD}/profile`,
    account: `${ROOTS.ADMIN_DASHBOARD}/account`,
    hospitalAndSpecialist: {
      root: `${ROOTS.ADMIN_DASHBOARD}/hospital-and-specialist`,
      hospital: `${ROOTS.ADMIN_DASHBOARD}/hospital-and-specialist/hospital`,
      specialist: `${ROOTS.ADMIN_DASHBOARD}/hospital-and-specialist/specialist`,
    },
    requests: {
      root: `${ROOTS.ADMIN_DASHBOARD}/requests`,
      support: `${ROOTS.ADMIN_DASHBOARD}/requests/support`,
      contact: `${ROOTS.ADMIN_DASHBOARD}/requests/contact`,
    },


    // mail: `${ROOTS.ADMIN_DASHBOARD}/mail`,
    // chat: `${ROOTS.ADMIN_DASHBOARD}/chat`,
    // blank: `${ROOTS.ADMIN_DASHBOARD}/blank`,
    // kanban: `${ROOTS.ADMIN_DASHBOARD}/kanban`,
    // calendar: `${ROOTS.ADMIN_DASHBOARD}/calendar`,
    // fileManager: `${ROOTS.ADMIN_DASHBOARD}/file-manager`,
    // permission: `${ROOTS.ADMIN_DASHBOARD}/permission`,
    // general: {
    //   app: `${ROOTS.ADMIN_DASHBOARD}/app`,
    //   ecommerce: `${ROOTS.ADMIN_DASHBOARD}/ecommerce`,
    //   analytics: `${ROOTS.ADMIN_DASHBOARD}/analytics`,
    //   banking: `${ROOTS.ADMIN_DASHBOARD}/banking`,
    //   booking: `${ROOTS.ADMIN_DASHBOARD}/booking`,
    //   file: `${ROOTS.ADMIN_DASHBOARD}/file`,
    //   course: `${ROOTS.ADMIN_DASHBOARD}/course`,
    // },
    // user: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/user`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/user/new`,
    //   list: `${ROOTS.ADMIN_DASHBOARD}/user/list`,
    //   cards: `${ROOTS.ADMIN_DASHBOARD}/user/cards`,
    //   profile: `${ROOTS.ADMIN_DASHBOARD}/user/profile`,
    //   account: `${ROOTS.ADMIN_DASHBOARD}/user/account`,
    //   edit: (id) => `${ROOTS.ADMIN_DASHBOARD}/user/${id}/edit`,
    //   demo: {
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/user/${MOCK_ID}/edit`,
    //   },
    // },
    // product: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/product`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/product/new`,
    //   details: (id) => `${ROOTS.ADMIN_DASHBOARD}/product/${id}`,
    //   edit: (id) => `${ROOTS.ADMIN_DASHBOARD}/product/${id}/edit`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/product/${MOCK_ID}`,
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/product/${MOCK_ID}/edit`,
    //   },
    // },
    // invoice: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/invoice`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/invoice/new`,
    //   details: (id) => `${ROOTS.ADMIN_DASHBOARD}/invoice/${id}`,
    //   edit: (id) => `${ROOTS.ADMIN_DASHBOARD}/invoice/${id}/edit`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/invoice/${MOCK_ID}`,
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/invoice/${MOCK_ID}/edit`,
    //   },
    // },
    // post: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/post`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/post/new`,
    //   details: (title) => `${ROOTS.ADMIN_DASHBOARD}/post/${paramCase(title)}`,
    //   edit: (title) => `${ROOTS.ADMIN_DASHBOARD}/post/${paramCase(title)}/edit`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/post/${paramCase(MOCK_TITLE)}`,
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/post/${paramCase(MOCK_TITLE)}/edit`,
    //   },
    // },
    // order: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/order`,
    //   details: (id) => `${ROOTS.ADMIN_DASHBOARD}/order/${id}`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/order/${MOCK_ID}`,
    //   },
    // },
    // job: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/job`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/job/new`,
    //   details: (id) => `${ROOTS.ADMIN_DASHBOARD}/job/${id}`,
    //   edit: (id) => `${ROOTS.ADMIN_DASHBOARD}/job/${id}/edit`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/job/${MOCK_ID}`,
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/job/${MOCK_ID}/edit`,
    //   },
    // },
    // tour: {
    //   root: `${ROOTS.ADMIN_DASHBOARD}/tour`,
    //   new: `${ROOTS.ADMIN_DASHBOARD}/tour/new`,
    //   details: (id) => `${ROOTS.ADMIN_DASHBOARD}/tour/${id}`,
    //   edit: (id) => `${ROOTS.ADMIN_DASHBOARD}/tour/${id}/edit`,
    //   demo: {
    //     details: `${ROOTS.ADMIN_DASHBOARD}/tour/${MOCK_ID}`,
    //     edit: `${ROOTS.ADMIN_DASHBOARD}/tour/${MOCK_ID}/edit`,
    //   },
    // },
  },
};
