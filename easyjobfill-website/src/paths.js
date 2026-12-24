export const paths = {
  index: '/',
  checkout: '/checkout',
  contact: '/contact',
  pricing: '/pricing',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    forgotPassword: '/auth/forgot-password',
  },
  authAdmin: {
    login: '/auth-admin-278317/login',
  },
  authDemo: {
    forgotPassword: {
      classic: '/auth-demo/forgot-password/classic',
      modern: '/auth-demo/forgot-password/modern',
    },
    login: {
      classic: '/auth-demo/login/classic',
      modern: '/auth-demo/login/modern',
    },
    register: {
      classic: '/auth-demo/register/classic',
      modern: '/auth-demo/register/modern',
    },
    resetPassword: {
      classic: '/auth-demo/reset-password/classic',
      modern: '/auth-demo/reset-password/modern',
    },
    verifyCode: {
      classic: '/auth-demo/verify-code/classic',
      modern: '/auth-demo/verify-code/modern',
    },
  },
  privacyPolicy: {
    index: '/privacy-policy',
  },
  contactUs: {
    index: '/contact-us',
  },
  dashboard: {
    index: '/dashboard',
    // academy: {
    //     index: '/dashboard/academy',
    //     courseDetails: '/dashboard/academy/courses/:courseId',
    // },
    // account: '/dashboard/account',
    // blank: '/dashboard/blank',
    // blog: {
    //     index: '/dashboard/blog',
    //     postDetails: '/dashboard/blog/:postId',
    //     postCreate: '/dashboard/blog/create',
    // },
    // calendar: '/dashboard/calendar',
    adminUserLogIn: {
      index: '/dashboard/admin-user-log-in',
    },
    adminSettings: {
      index: '/dashboard/admin-settings',
    },
    interviewNotes: {
      index: '/dashboard/interview-notes',
    },
    accountSettings: {
      index: '/dashboard/account-settings',
    },
    contactUs: {
      index: '/dashboard/contact-us',
    },
    customers: {
      index: '/dashboard/customers',
      details: '/dashboard/customers/:customerId',
      edit: '/dashboard/customers/:customerId/edit',
    },
    customers: {
      index: '/dashboard/customers',
      details: '/dashboard/customers/:customerId',
      edit: '/dashboard/customers/:customerId/edit',
    },
    // fileManager: '/dashboard/file-manager',
    invoices: {
      index: '/dashboard/invoices',
      details: '/dashboard/invoices/:orderId',
    },
    jobs: {
      index: '/dashboard/jobs',
      details: '/dashboard/jobs/details',
      edit: '/dashboard/jobs/edit',
    },
    candidates: {
      index: '/dashboard/candidates',
      details: '/dashboard/candidates/details',
      edit: '/dashboard/candidates/edit',
    },
    messages: '/dashboard/messages',
    subscriptions: {
      index: '/dashboard/subscriptions',
    },
    payments: {
      submit: '/dashboard/payments/submit',
      confirmation: '/dashboard/payments/confirmation',
    },
    kanban: '/dashboard/kanban',
    // logistics: {
    //     index: '/dashboard/logistics',
    //     fleet: '/dashboard/logistics/fleet',
    // },
    // mail: '/dashboard/mail',
    orders: {
      index: '/dashboard/orders',
      details: '/dashboard/orders/:orderId',
    },
    products: {
      index: '/dashboard/products',
      create: '/dashboard/products/create',
    },
    // social: {
    //     index: '/dashboard/social',
    //     profile: '/dashboard/social/profile',
    //     feed: '/dashboard/social/feed',
    // },
  },
  components: {
    index: '/components',
    dataDisplay: {
      detailLists: '/components/data-display/detail-lists',
      tables: '/components/data-display/tables',
      quickStats: '/components/data-display/quick-stats',
    },
    lists: {
      groupedLists: '/components/lists/grouped-lists',
      gridLists: '/components/lists/grid-lists',
    },
    forms: '/components/forms',
    modals: '/components/modals',
    charts: '/components/charts',
    buttons: '/components/buttons',
    typography: '/components/typography',
    colors: '/components/colors',
    inputs: '/components/inputs',
  },
  docs: 'https://material-kit-pro-react-docs.devias.io',
  notAuthorized: '/401',
  notFound: '/404',
  serverError: '/500',
};
