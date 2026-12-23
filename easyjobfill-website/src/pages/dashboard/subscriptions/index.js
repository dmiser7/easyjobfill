import { useState } from 'react';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import CheckIcon from '@mui/icons-material/Check';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import StarIcon from '@mui/icons-material/Star';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';

import { AppConstants } from 'src/constants';
import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { Seo } from 'src/ui/components/seo';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import Alert from '@mui/material/Alert';
import { getPlanTier, mustChoosePlan, FREE_PLAN_ENDS_AT } from 'src/utils/new/plan-access';

const getCurrentTier = getPlanTier;

const buildPlans = (billingCycle) => [
  {
    id: 'starter',
    title: 'Starter',
    monthlyPrice: 25,
    annualPrice: 275,
    period: billingCycle === 'monthly' ? '/month' : '/year',
    icon: CardGiftcardIcon,
    accent: 'neutral',
    description: 'For freelancers and new recruiters.',
    features: [
      'Access to job listings',
      '35% commission',
      'Promotional Lead Support',
      'Basic support',
    ],
    tier: 1,
  },
  {
    id: 'basic',
    title: 'Basic',
    monthlyPrice: 49,
    annualPrice: 539,
    period: billingCycle === 'monthly' ? '/month' : '/year',
    icon: StarIcon,
    accent: 'primary',
    description: 'For experienced recruiters with limited time or budget.',
    features: [
      'Access to job listings',
      '45% commission',
      'Promotional Lead Support',
      'Basic support',
    ],
    tier: 2,
  },
  {
    id: 'semi_pro',
    title: 'Semi-Pro',
    description: 'For advanced recruiters with more budget for lead flow.',
    monthlyPrice: 199,
    annualPrice: 2189,
    period: billingCycle === 'monthly' ? '/month' : '/year',
    icon: RocketLaunchIcon,
    accent: 'accent',
    popular: true,
    features: [
      'Access to job listings',
      '65% commission',
      'Promotional Lead Support',
      'Priority support',
    ],
    tier: 3,
  },
  {
    id: 'pro',
    title: 'Pro',
    description: 'For highly advanced recruiters with proven success and the budget to make regular placements.',
    monthlyPrice: 549,
    annualPrice: 6039,
    period: billingCycle === 'monthly' ? '/month' : '/year',
    icon: WorkspacePremiumIcon,
    accent: 'primary',
    features: [
      'Access to job listings',
      '85% commission',
      'Promotional Lead Support',
      'Priority support and training',
    ],
    tier: 4,
  },
];

const formatPrice = (amount) => `$${amount.toLocaleString('en-US')}`;

const Page = () => {
  const theme = useTheme();
  const user = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]?.user;
  const currentUserTier = getCurrentTier(user?.subscription?.type);

  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState();

  usePageView();

  const handleBillingChange = (event, newBillingCycle) => {
    if (newBillingCycle !== null) {
      setBillingCycle(newBillingCycle);
    }
  };

  const handleManageSubscription = () => {
    setConfigShouldShowCircleLoadingBar(true);
    try {
      EjfApi.makeManageUserRecruiterSubscriptionRequest(
        { action: 'manage_subscription' },
        (success, responseBodyJson, userMessage) => {
          if (success) {
            window.open(responseBodyJson.url, '_self');
          } else {
            setConfigShouldShowCircleLoadingBar(false);
            toast.error(userMessage || 'An error occurred. Please try again.');
          }
        }
      );
    } catch (error) {
      console.error('Error managing subscription:', error);
      setConfigShouldShowCircleLoadingBar(false);
      toast.error('An error occurred. Please try again.');
    }
  };

  const handleSubscribe = (planId) => {
    setConfigShouldShowCircleLoadingBar(true);
    const subscriptionTypeKey =
      planId.toLowerCase().replace(/\s/g, '_') +
      (billingCycle === 'monthly' ? '_monthly' : '_annually');

    let subscriptionTypeName;
    let subscriptionTypePaymentFrequency;
    let stripePriceId;

    switch (subscriptionTypeKey) {
      case 'starter_monthly':
        subscriptionTypeName = 'Starter';
        subscriptionTypePaymentFrequency = 'monthly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Starter - Monthly'];
        break;
      case 'starter_annually':
        subscriptionTypeName = 'Starter';
        subscriptionTypePaymentFrequency = 'yearly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Starter - Annually'];
        break;
      case 'basic_monthly':
        subscriptionTypeName = 'Basic';
        subscriptionTypePaymentFrequency = 'monthly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Basic - Monthly'];
        break;
      case 'semi_pro_monthly':
        subscriptionTypeName = 'Semi Pro';
        subscriptionTypePaymentFrequency = 'monthly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Semi Pro - Monthly'];
        break;
      case 'pro_monthly':
        subscriptionTypeName = 'Pro';
        subscriptionTypePaymentFrequency = 'monthly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Pro - Monthly'];
        break;
      case 'basic_annually':
        subscriptionTypeName = 'Basic';
        subscriptionTypePaymentFrequency = 'yearly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Basic - Annually'];
        break;
      case 'semi_pro_annually':
        subscriptionTypeName = 'Semi Pro';
        subscriptionTypePaymentFrequency = 'yearly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Semi Pro - Annually'];
        break;
      case 'pro_annually':
        subscriptionTypeName = 'Pro';
        subscriptionTypePaymentFrequency = 'yearly';
        stripePriceId =
          AppConstants.ExternalServices.Stripe.Live.ProductNamePriceIdMap['Pro - Annually'];
        break;
      default:
        setConfigShouldShowCircleLoadingBar(false);
        toast.error('Invalid subscription product.');
        return;
    }

    if (stripePriceId === '') {
      setConfigShouldShowCircleLoadingBar(false);
      toast.error('This plan is not available yet. Please try again later.');
      return;
    }

    EjfApi.makeCreateUserRecruiterSubscriptionRequest(
      {
        stripePriceId,
        subscriptionTypeName: subscriptionTypeName.toLowerCase().replace(/\s/g, '_'),
        paymentFrequency: subscriptionTypePaymentFrequency,
      },
      (success, responseBodyJson, userMessage) => {
        if (success) {
          window.open(responseBodyJson.url, '_self');
        } else {
          setConfigShouldShowCircleLoadingBar(false);
          toast.error(userMessage || 'An error occurred. Please try again.');
        }
      }
    );
  };

  const plans = buildPlans(billingCycle);
  const maxAnnualSavings = Math.max(
    ...plans.map((p) => p.monthlyPrice * 12 - p.annualPrice).filter((s) => s > 0)
  );

  const accentColorMap = {
    primary: {
      bg: theme.palette.primary.alpha8,
      icon: theme.palette.primary.main,
      border: theme.palette.primary.main,
    },
    accent: {
      bg: theme.palette.accent.alpha12,
      icon: theme.palette.accent.dark,
      border: theme.palette.accent.main,
    },
    neutral: {
      bg: theme.palette.neutral[100],
      icon: theme.palette.neutral[500],
      border: theme.palette.divider,
    },
  };

  return (
    <>
      <Seo title={'Dashboard: Current Subscription'} />
      <Box
        component="main"
        sx={{ flexGrow: 1, py: 8 }}
      >
        <Container maxWidth="lg">
          <Stack spacing={5}>
            <Stack spacing={1}>
              <Typography variant="h4">Subscriptions</Typography>
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Pick the plan that matches your placement volume. Upgrade anytime.
              </Typography>
            </Stack>
            {mustChoosePlan(user) ? (
              <Alert severity="info">
                {Date.now() >= FREE_PLAN_ENDS_AT
                  ? 'The Free plan ended on January 30, 2027. Choose a plan below to keep using easyJOBFILL.'
                  : 'Choose a plan below to start using easyJOBFILL.'}
              </Alert>
            ) : null}

            {typeof generalInfoDialogMessage !== 'undefined' && (
              <GeneralInfoDialog
                message={generalInfoDialogMessage}
                handleClose={() => setGeneralInfoDialogMessage(undefined)}
              />
            )}

            <Stack
              alignItems="center"
              spacing={1}
            >
              <ToggleButtonGroup
                value={billingCycle}
                exclusive
                onChange={handleBillingChange}
                aria-label="billing cycle"
                size="small"
              >
                <ToggleButton
                  value="monthly"
                  sx={{ px: 3 }}
                >
                  Monthly
                </ToggleButton>
                <ToggleButton
                  value="annually"
                  sx={{ px: 3 }}
                >
                  Annual
                </ToggleButton>
              </ToggleButtonGroup>
              <Box sx={{ minHeight: 26, display: 'flex', alignItems: 'center' }}>
                {billingCycle === 'annually' && (
                  <Chip
                    label={`Save up to ${formatPrice(maxAnnualSavings)}/yr`}
                    size="small"
                    sx={{
                      backgroundColor: 'accent.alpha12',
                      color: 'accent.dark',
                      fontWeight: 600,
                    }}
                  />
                )}
              </Box>
            </Stack>

            <Grid
              container
              spacing={3}
              justifyContent="center"
            >
              {plans.map((plan) => {
                const PlanIcon = plan.icon;
                const colors = accentColorMap[plan.accent];
                const isCurrentPlan = plan.tier === currentUserTier;
                const canSubscribe = currentUserTier === 0 && plan.tier !== 0;
                const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
                const savings = plan.monthlyPrice * 12 - plan.annualPrice;
                const showSavings = billingCycle === 'annually' && savings > 0;

                return (
                  <Grid
                    xs={12}
                    sm={6}
                    md={3}
                    key={plan.id}
                  >
                    <Card
                      variant="outlined"
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderColor: isCurrentPlan
                          ? 'primary.main'
                          : plan.popular
                          ? colors.border
                          : 'divider',
                        borderWidth: isCurrentPlan || plan.popular ? 2 : 1,
                        transition: theme.transitions.create(['transform', 'box-shadow'], {
                          duration: 200,
                        }),
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: theme.shadows[6],
                        },
                      }}
                    >
                      <Box
                        sx={{
                          height: 36,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          pt: 1.5,
                        }}
                      >
                        {isCurrentPlan ? (
                          <Chip
                            label="Current plan"
                            color="primary"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        ) : plan.popular ? (
                          <Chip
                            label="Most popular"
                            size="small"
                            sx={{
                              backgroundColor: 'accent.main',
                              color: 'accent.contrastText',
                              fontWeight: 600,
                            }}
                          />
                        ) : null}
                      </Box>
                      <CardContent
                        sx={{
                          flexGrow: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          textAlign: 'center',
                          px: 3,
                          pt: 2,
                          pb: 4,
                        }}
                      >
                        <Box
                          sx={{
                            mb: 2,
                            mx: 'auto',
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            backgroundColor: colors.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <PlanIcon sx={{ fontSize: 28, color: colors.icon }} />
                        </Box>
                        <Typography
                          variant="h5"
                          component="h2"
                          sx={{ fontWeight: 600, mb: 0.5 }}
                        >
                          {plan.title}
                        </Typography>
                        {plan.description ? (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            {plan.description}
                          </Typography>
                        ) : null}
                        <Stack
                          direction="row"
                          alignItems="baseline"
                          justifyContent="center"
                          spacing={0.5}
                          sx={{ mb: 1 }}
                        >
                          <Typography
                            component="span"
                            variant="h3"
                            sx={{ fontWeight: 700 }}
                          >
                            {formatPrice(price)}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {plan.period}
                          </Typography>
                        </Stack>
                        {showSavings ? (
                          <Typography
                            variant="caption"
                            sx={{ color: 'accent.dark', fontWeight: 600, mb: 3 }}
                          >
                            Save {formatPrice(savings)} per year
                          </Typography>
                        ) : (
                          <Box sx={{ height: 16, mb: 3 }} />
                        )}
                        <List sx={{ flexGrow: 1, textAlign: 'left', py: 0 }}>
                          {plan.features.map((feature, index) => (
                            <ListItem
                              key={index}
                              sx={{ py: 0.75, px: 0 }}
                            >
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <CheckIcon sx={{ color: 'success.main', fontSize: 18 }} />
                              </ListItemIcon>
                              <ListItemText
                                primary={feature}
                                primaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                        {canSubscribe && (
                          <Button
                            variant={plan.popular ? 'contained' : 'outlined'}
                            color="primary"
                            size="large"
                            fullWidth
                            onClick={() => handleSubscribe(plan.id)}
                            disabled={configShouldShowCircleLoadingBar}
                            sx={{ mt: 3, py: 1.25, fontWeight: 600 }}
                          >
                            Subscribe
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {currentUserTier > 0 && (
              <Stack
                alignItems="center"
                spacing={1}
              >
                <Typography
                  color="text.secondary"
                  variant="body2"
                >
                  Need to change billing details, update your card, or cancel?
                </Typography>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleManageSubscription}
                  disabled={configShouldShowCircleLoadingBar}
                  sx={{ fontWeight: 600 }}
                >
                  Manage existing subscription
                </Button>
              </Stack>
            )}
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
