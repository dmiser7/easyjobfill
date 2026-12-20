import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ArrowLeftIcon from '@untitled-ui/icons-react/build/esm/ArrowLeft';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Unstable_Grid2';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { AppConstants, DevelopmentConstants } from 'src/constants';
import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { CircularProgress } from 'src/ui/components/circular-progress';
import { FileDropzone } from 'src/ui/components/file-dropzone';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { paths } from 'src/paths';
import { wait } from 'src/utils/old/wait';
import { CreditCardForm } from 'src/ui/sections/dashboard/payments/credit-card-form.js';
import { getInitials } from 'src/utils/old/get-initials';
import { BreadcrumbsSeparator } from 'src/ui/components/breadcrumbs-separator';
//import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQueryParamSubscriptionType = searchParams.get('subscriptionType') || undefined;
  const [statusIsMakingStripeRequest, setStatusIsMakingStripeRequest] = useState(false);
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState();

  usePageView();

  useEffect(() => {
    let userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  }, []);

  if (typeof urlQueryParamSubscriptionType === 'undefined') {
    return null;
  }

  let subscriptionTypeName;
  let subscriptionTypePrice;
  let subscriptionTypePaymentFrequency;
  let subscriptionTypePaymentFrequencyDescription;
  let subscriptionTypePriceDescription;
  let stripePriceId;
  switch (urlQueryParamSubscriptionType) {
    case 'basic-monthly':
      subscriptionTypeName = 'Basic';
      subscriptionTypePrice = 49;
      subscriptionTypePriceDescription = '$49';
      subscriptionTypePaymentFrequency = 'monthly';
      subscriptionTypePaymentFrequencyDescription = 'month';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Basic - Monthly'];
      break;
    case 'semi-pro-monthly':
      subscriptionTypeName = 'Semi Pro';
      subscriptionTypePrice = 199;
      subscriptionTypePriceDescription = '$199';
      subscriptionTypePaymentFrequency = 'monthly';
      subscriptionTypePaymentFrequencyDescription = 'month';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Semi Pro - Monthly'];
      break;
    case 'pro-monthly':
      subscriptionTypeName = 'Pro';
      subscriptionTypePrice = 549;
      subscriptionTypePriceDescription = '$549';
      subscriptionTypePaymentFrequency = 'monthly';
      subscriptionTypePaymentFrequencyDescription = 'month';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Pro - Monthly'];
      break;
    case 'basic-annually':
      subscriptionTypeName = 'Basic';
      subscriptionTypePrice = 539;
      subscriptionTypePriceDescription = '$539';
      subscriptionTypePaymentFrequency = 'yearly';
      subscriptionTypePaymentFrequencyDescription = 'year';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Basic - Annually'];
      break;
    case 'semi-pro-annually':
      subscriptionTypeName = 'Semi Pro';
      subscriptionTypePrice = 2189;
      subscriptionTypePriceDescription = '$2,189';
      subscriptionTypePaymentFrequency = 'yearly';
      subscriptionTypePaymentFrequencyDescription = 'year';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Semi Pro - Annually'];
      break;
    case 'pro-annually':
      subscriptionTypeName = 'Pro';
      subscriptionTypePrice = 6039;
      subscriptionTypePriceDescription = '$6,039';
      subscriptionTypePaymentFrequency = 'yearly';
      subscriptionTypePaymentFrequencyDescription = 'year';
      stripePriceId =
        AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Pro - Annually'];
      break;
  }

  const paypalTESTGenerateAccessToken = async () => {
    let ppClientId = AppConstants.Keys.PAYPAL_CLIENT_ID;
    let ppClientSecret = AppConstants.Keys.PAYPAL_CLIENT_SECRET;
    try {
      if (!ppClientId || !ppClientSecret) {
        throw new Error('MISSING_API_CREDENTIALS');
      }
      const auth = Buffer.from(ppClientId + ':' + ppClientSecret).toString('base64');
      const response = await fetch(
        AppConstants.ExternalServices.PayPal.TestUrl + '/v1/oauth2/token',
        {
          method: 'POST',
          body: 'grant_type=client_credentials',
          headers: {
            Authorization: `Basic ${auth}`,
          },
        }
      );
      const data = await response.json();
      /*
            Sample data:
                {
                    "scope": "https://uri.paypal.com/services/payments/futurepayments https://uri.paypal.com/services/invoicing https://uri.paypal.com/services/disputes/read-buyer https://uri.paypal.com/services/payments/realtimepayment https://uri.paypal.com/services/disputes/update-seller https://uri.paypal.com/services/payments/payment/authcapture openid https://uri.paypal.com/services/disputes/read-seller https://uri.paypal.com/services/payments/refund https://api.paypal.com/v1/vault/credit-card https://api.paypal.com/v1/payments/.* https://uri.paypal.com/payments/payouts https://api.paypal.com/v1/vault/credit-card/.* https://uri.paypal.com/services/subscriptions https://uri.paypal.com/services/applications/webhooks",
                    "access_token": "A21AAIfV-XApZdHTTj_4mczLhhutBTVmdvzRjyuqMQiRGiPSsqw38GpE0qZoyGDjr-rrXmRKEMLzrWezmfbxIJt6hqnIonIfQ",
                    "token_type": "Bearer",
                    "app_id": "APP-80W284485P519543T",
                    "expires_in": 32400,
                    "nonce": "2024-06-02T01:22:53Zyu4gLkMm-poFZHTBe4oXyPqdk0TWtnadprKZZmKOS3k"
                }
            */
      return data.access_token;
    } catch (error) {
      console.error('Failed to generate Access Token:', error);
    }
  };

  const paypalCreateSubscription = async () => {
    let ppClientId = AppConstants.Keys.PAYPAL_CLIENT_ID;
    let ppClientSecret = AppConstants.Keys.PAYPAL_CLIENT_SECRET;
    try {
      if (!ppClientId || !ppClientSecret) {
        throw new Error('MISSING_API_CREDENTIALS');
      }
      const auth = Buffer.from(ppClientId + ':' + ppClientSecret).toString('base64');
      const response = await fetch(
        AppConstants.ExternalServices.PayPal.TestUrl + '/v1/oauth2/token',
        {
          method: 'POST',
          body: 'grant_type=client_credentials',
          headers: {
            Authorization: `Basic ${auth}`,
          },
        }
      );
      const data = await response.json();
      /*
            Sample data:
                {
                    "scope": "https://uri.paypal.com/services/payments/futurepayments https://uri.paypal.com/services/invoicing https://uri.paypal.com/services/disputes/read-buyer https://uri.paypal.com/services/payments/realtimepayment https://uri.paypal.com/services/disputes/update-seller https://uri.paypal.com/services/payments/payment/authcapture openid https://uri.paypal.com/services/disputes/read-seller https://uri.paypal.com/services/payments/refund https://api.paypal.com/v1/vault/credit-card https://api.paypal.com/v1/payments/.* https://uri.paypal.com/payments/payouts https://api.paypal.com/v1/vault/credit-card/.* https://uri.paypal.com/services/subscriptions https://uri.paypal.com/services/applications/webhooks",
                    "access_token": "A21AAIfV-XApZdHTTj_4mczLhhutBTVmdvzRjyuqMQiRGiPSsqw38GpE0qZoyGDjr-rrXmRKEMLzrWezmfbxIJt6hqnIonIfQ",
                    "token_type": "Bearer",
                    "app_id": "APP-80W284485P519543T",
                    "expires_in": 32400,
                    "nonce": "2024-06-02T01:22:53Zyu4gLkMm-poFZHTBe4oXyPqdk0TWtnadprKZZmKOS3k"
                }
            */
      return data.access_token;
    } catch (error) {
      console.error('Failed to generate Access Token:', error);
    }
  };

  return (
    <>
      <Seo title={'Dashboard: Submit Payment'} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        {typeof generalInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={generalInfoDialogMessage}
            handleClose={() => {
              setGeneralInfoDialogMessage(undefined);
              router.push(paths.dashboard.subscriptions.index);
            }}
          />
        )}
        <Container maxWidth="lg">
          <Stack spacing={4}>
            <Stack spacing={4}>
              <Stack
                alignItems="flex-start"
                direction={{
                  xs: 'column',
                  md: 'row',
                }}
                justifyContent="space-between"
                spacing={4}
              >
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <Stack spacing={1}>
                    <Typography variant="h4">Payment</Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Stack>

            <Card>
              <CardHeader title="Subscription" />
              <CardContent sx={{ pt: 1.4 }}>
                <Stack>
                  <Typography variant="h6">{subscriptionTypeName}</Typography>
                  <div style={{ height: '1px' }} />
                  <Typography variant="h6">
                    {'Price per ' +
                      subscriptionTypePaymentFrequencyDescription +
                      ': ' +
                      subscriptionTypePriceDescription}
                  </Typography>

                  <div style={{ height: '54px' }} />

                  <Stack direction="row">
                    {/* Credit Card */}
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={statusIsMakingStripeRequest}
                      onClick={async () => {
                        ReduxStore.dispatch(
                          ReducerActions.AppState.General.SubscriptionsAndPayments.setCurrentlyUsedSubscriptionType(
                            subscriptionTypeName
                          )
                        );
                        ReduxStore.dispatch(
                          ReducerActions.AppState.General.SubscriptionsAndPayments.setCurrentlyUsedPaymentMethod(
                            'creditCard'
                          )
                        );
                        ReduxStore.dispatch(
                          ReducerActions.AppState.General.SubscriptionsAndPayments.setCurrentlyUsedPaymentFrequency(
                            subscriptionTypePaymentFrequency
                          )
                        );
                        ReduxStore.dispatch(
                          ReducerActions.AppState.General.SubscriptionsAndPayments.setCurrentlyUsedPaymentAmountPaid(
                            subscriptionTypePrice
                          )
                        );

                        setStatusIsMakingStripeRequest(true);
                        // // JSON.stringify(session):
                        // //     A sample checkout session response JSON can be found at the bottom of this file.
                        let userJsonObje =
                          ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user;
                        let clientBaseUrl = DevelopmentConstants.ENABLE_DEVELOPMENT_MODE
                          ? 'http://localhost:3000'
                          : 'https://easyjobfill.com';
                        let subsTypeNameFrmtd = subscriptionTypeName
                          .toLowerCase()
                          .replace(/\s/g, '_');
                        //
                        // WARNING: Do no change the query parameter names in the success URL as this will break the backend Stripe webhook.
                        //
                        const session = await stripe.checkout.sessions.create({
                          success_url:
                            clientBaseUrl +
                            '/dashboard/payments/confirmation?user_id=' +
                            userJsonObje.id +
                            '&subscription_type=' +
                            subsTypeNameFrmtd +
                            '&payment_frequency=' +
                            subscriptionTypePaymentFrequency +
                            '&success=true',
                          cancel_url:
                            clientBaseUrl + '/dashboard/payments/confirmation?success=false',
                          line_items: [
                            {
                              price: stripePriceId,
                              quantity: 1,
                            },
                          ],
                          mode: 'subscription',
                          allow_promotion_codes: true,
                        });
                        setStatusIsMakingStripeRequest(false);

                        if (!session.url) {
                          return;
                        }

                        window.open(session.url, '_self');
                      }}
                    >
                      Continue to Payment
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;

/*
Example Stripe checkout session response JSON:
    {
        "id": "cs_live_a1Rmvxgp0zRehIQecTOX2h7curmDsxuj7JkfoiuZKUE0vxHQOivj9ILBmy",
        "object": "checkout.session",
        "after_expiration": null,
        "allow_promotion_codes": null,
        "amount_subtotal": 1,
        "amount_total": 1,
        "automatic_tax": {
            "enabled": false,
            "liability": null,
            "status": null
        },
        "billing_address_collection": null,
        "cancel_url": null,
        "client_reference_id": null,
        "client_secret": null,
        "consent": null,
        "consent_collection": null,
        "created": 1714696101,
        "currency": "usd",
        "currency_conversion": null,
        "custom_fields": [],
        "custom_text": {
            "after_submit": null,
            "shipping_address": null,
            "submit": null,
            "terms_of_service_acceptance": null
        },
        "customer": null,
        "customer_creation": "always",
        "customer_details": null,
        "customer_email": null,
        "expires_at": 1714782501,
        "invoice": null,
        "invoice_creation": null,
        "livemode": true,
        "locale": null,
        "metadata": {},
        "mode": "subscription",
        "payment_intent": null,
        "payment_link": null,
        "payment_method_collection": "always",
        "payment_method_configuration_details": null,
        "payment_method_options": {
            "card": {
                "request_three_d_secure": "automatic"
            }
        },
        "payment_method_types": [
            "card"
        ],
        "payment_status": "unpaid",
        "phone_number_collection": {
            "enabled": false
        },
        "recovered_from": null,
        "saved_payment_method_options": {
            "allow_redisplay_filters": [
                "always"
            ],
            "payment_method_save": null
        },
        "setup_intent": null,
        "shipping_address_collection": null,
        "shipping_cost": null,
        "shipping_details": null,
        "shipping_options": [],
        "status": "open",
        "submit_type": null,
        "subscription": null,
        "success_url": "https://example.com/success",
        "total_details": {
            "amount_discount": 0,
            "amount_shipping": 0,
            "amount_tax": 0
        },
        "ui_mode": "hosted",
        "url": "https://checkout.stripe.com/c/pay/cs_live_a1Rmvxgp0zRehIQecTOX2h7curmDsxuj7JkfoiuZKUE0vxHQOivj9ILBmy#fidkdWxOYHwnPyd1blppbHNgWjA0VTU2VG9JTGF9Y05haGJRbVE3NGdyf3Zkck5WMm1wUjBJNlE2MkdfQ29dZERXaGBwXVE3f0BXPWFfMU8xSnRGS21AXzB2dG5hX0hXPFdhPDRAVUtCSkxfNTUxUEJrf2xvaCcpJ2N3amhWYHdzYHcnP3F3cGApJ2lkfGpwcVF8dWAnPyd2bGtiaWBabHFgaCcpJ2BrZGdpYFVpZGZgbWppYWB3dic%2FcXdwYHgl"
    }
*/
