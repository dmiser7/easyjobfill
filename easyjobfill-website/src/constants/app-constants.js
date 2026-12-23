/*
 * File:
 *   app-constants.js
 *
 * Description:
 *   App constants
 */

export default {
  /**
   * Enable the log.
   */
  ENABLE_LOG: true,
  /**
   * Log HTTP response bodies.
   */
  HTTP_LOG_RESPONSE_BODY: false,

  Configurations: {
    ENABLE_LOGGING: true,
    ENABLE_LOG_RESPONSE_BODY: false,
    HTTP_REQUEST_TIMEOUT_MS: 10000,
  },

  Keys: {
    APP_API_ENDPOINT_GENERAL_SECRET_AUTH_KEY: 'hwjTKeln5WJPUcqawkVKDhFSnMiIsHTD',
    PAYPAL_CLIENT_ID:
      'AQZByfnvzov3pUTNK5yFq5XWXSoEaqVQOazi3bWASeSknfQg22A55chUZHQIGyBfYw-YMeOtM8jfbO9v',
    PAYPAL_CLIENT_SECRET:
      'EExvjaeUlvjI4euTBHBWVOfCK_VF32p0f99b6nqywV5bBH0mXiaPjjDRIsh2NaM_EJdV_jRKGLFNuazI',
    PAYPAL_BASE_64_KEY:
      'QVFaQnlmbnZ6b3YzcFVUTks1eUZxNVhXWFNvRWFxVlFPYXppM2JXQVNlU2tuZlFnMjJBNTVjaFVaSFFJR3lCZll3LVlNZU90TThqZmJPOXY6RUV4dmphZVVsdmpJNGV1VEJIQldWT2ZDS19WRjMycDBmOTliNm5xeXdWNWJCSDBtWGlhUGpqRFJJc2gyTmFNX0VKZFZfalJLR0xGTnVhekk=',
    PAYPAL_MERCHANT_ID: 'ATQMQNVVK3WF4',
  },

  ExternalServices: {
    Stripe: {
      Test: {
        // Note that these are still under the "live" secret key, but somehow they don't get charged.
        ProductNameProductIdMap: {
          'Basic - Monthly': 'prod_QEcsFL4QeQKq8O',
          'Semi Pro - Monthly': 'prod_QEcs6OXgZWUPX3',
          'Pro - Monthly': 'prod_QEcsweMW4MjYU5',
          'Basic - Annually': 'prod_QEcyMpzTXkR9dS',
          'Semi Pro - Annually': 'prod_QEczW6QqlpLimN',
          'Pro - Annually': 'prod_QEczU2uoH0UBSj',
        },
        ProductNamePriceIdMap: {
          'Basic - Monthly': 'price_1PO9q2LIdxfKdmgTtBRQsL1P',
          'Semi Pro - Monthly': 'price_1PO9pwLIdxfKdmgT8rTWkluv',
          'Pro - Monthly': 'price_1PO9pqLIdxfKdmgTVUGZ56IT',
          'Basic - Annually': 'price_1PO9piLIdxfKdmgTw8tUtTP5',
          'Semi Pro - Annually': 'price_1PO9pcLIdxfKdmgTrt9YADCu',
          'Pro - Annually': 'price_1PO9opLIdxfKdmgTOHi6zVBt',
        },
      },
      Live: {
        ProductNameProductIdMap: {
          'Starter - Monthly': 'prod_VrNUw253bLUQyg',
          'Starter - Annually': 'prod_VrNUjOksSFgA2E',
          'Basic - Monthly': 'prod_RFmJ04CXTIW98v',
          'Semi Pro - Monthly': 'prod_RFmMwGPH99fcJj',
          'Pro - Monthly': 'prod_RFmM4iahUv6glR',
          'Basic - Annually': 'prod_QIkmiGgMApmWQs',
          'Semi Pro - Annually': 'prod_QIkm2SsGy2GlyT',
          'Pro - Annually': 'prod_QIkn4ynp3Gu9bW',
        },
        ProductNamePriceIdMap: {
          // TODO: fill in the Starter price IDs from the Stripe dashboard (Product catalog)
          'Starter - Monthly': '',
          'Starter - Annually': '',
          'Basic - Monthly': 'price_1QNGkhLIdxfKdmgTCLtLUVdm',
          'Semi Pro - Monthly': 'price_1QNGnPLIdxfKdmgTEWcIIkcO',
          'Pro - Monthly': 'price_1QNGnvLIdxfKdmgT53pUZmLU',
          'Basic - Annually': 'price_1PS9GuLIdxfKdmgTcCWqycCs',
          'Semi Pro - Annually': 'price_1PS9HBLIdxfKdmgTvIx45tV5',
          'Pro - Annually': 'price_1PS9HRLIdxfKdmgT8LtbcHqA',
        },
      },
    },
    PayPal: {
      TestUrl: 'https://api-m.sandbox.paypal.com',
      MainUrl: 'https://api.paypal.com',
      payPalSubscriptionPlanIdBasic: 'P-7FG913872A627260EMZOK7VY',
      payPalSubscriptionPlanIdSemiPro: '',
      payPalSubscriptionPlanIdPro: '',
    },
  },
};
