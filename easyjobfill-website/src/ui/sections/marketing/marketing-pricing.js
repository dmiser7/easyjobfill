import CheckIcon from '@mui/icons-material/Check';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import StarIcon from '@mui/icons-material/Star';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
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
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

const plans = [
  {
    id: 'starter',
    title: 'Starter',
    price: 25,
    icon: CardGiftcardIcon,
    accent: 'neutral',
    description: 'For freelancers and new recruiters.',
    features: [
      'Access to job listings',
      '35% commission',
      'Promotional Lead Support',
      'Basic support',
    ],
  },
  {
    id: 'basic',
    title: 'Basic',
    price: 49,
    icon: StarIcon,
    accent: 'primary',
    description: 'For experienced recruiters with limited time or budget.',
    features: [
      'Access to job listings',
      '45% commission',
      'Promotional Lead Support',
      'Basic support',
    ],
  },
  {
    id: 'semi_pro',
    title: 'Semi-Pro',
    price: 199,
    icon: RocketLaunchIcon,
    accent: 'accent',
    popular: true,
    description: 'For advanced recruiters with more budget for lead flow.',
    features: [
      'Access to job listings',
      '65% commission',
      'Promotional Lead Support',
      'Priority support',
    ],
  },
  {
    id: 'pro',
    title: 'Pro',
    price: 549,
    icon: WorkspacePremiumIcon,
    accent: 'primary',
    description: 'For highly advanced recruiters with proven success and the budget to make regular placements.',
    features: [
      'Access to job listings',
      '85% commission',
      'Promotional Lead Support',
      'Priority support and training',
    ],
  },
];

const formatPrice = (amount) => `$${amount.toLocaleString('en-US')}`;

export const MarketingPricing = () => {
  const theme = useTheme();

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
    <Box
      component="section"
      id="pricing"
      sx={{
        py: { xs: 8, md: 11 },
        backgroundColor: 'background.default',
        scrollMarginTop: 96,
      }}
    >
      <Container maxWidth="lg">
        <Stack
          spacing={2}
          alignItems="center"
          sx={{ textAlign: 'center', mb: { xs: 5, md: 6 }, maxWidth: 720, mx: 'auto' }}
        >
          <Typography
            variant="overline"
            sx={{ color: 'accent.dark', fontWeight: 700, letterSpacing: 1 }}
          >
            RECRUITER PLANS
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '2.75rem' },
              color: 'brand.main',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            Pick the plan that matches your volume.
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: 'text.secondary', fontSize: { xs: '1rem', md: '1.1rem' }, maxWidth: 560 }}
          >
            Plans start at $25/month. Upgrade anytime as your placements scale. Higher tiers unlock
            higher commission rates and premium sourcing tools.
          </Typography>
        </Stack>

        <Grid
          container
          spacing={3}
          alignItems="stretch"
        >
          {plans.map((plan) => {
            const Icon = plan.icon;
            const colors = accentColorMap[plan.accent];
            return (
              <Grid
                xs={12}
                sm={6}
                md={3}
                key={plan.id}
                sx={{ display: 'flex' }}
              >
                <Card
                  variant="outlined"
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    borderColor: plan.popular ? colors.border : 'divider',
                    borderWidth: plan.popular ? 2 : 1,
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
                    {plan.popular && (
                      <Chip
                        label="Most popular"
                        size="small"
                        sx={{
                          backgroundColor: 'accent.main',
                          color: 'accent.contrastText',
                          fontWeight: 600,
                        }}
                      />
                    )}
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
                      <Icon sx={{ fontSize: 28, color: colors.icon }} />
                    </Box>
                    <Typography
                      variant="h5"
                      component="h3"
                      sx={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontWeight: 700,
                        mb: 0.5,
                        color: 'brand.main',
                      }}
                    >
                      {plan.title}
                    </Typography>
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
                        sx={{ fontWeight: 800, color: 'brand.main' }}
                      >
                        {formatPrice(plan.price)}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        /mo
                      </Typography>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', mb: 3, minHeight: 40, lineHeight: 1.5 }}
                    >
                      {plan.description}
                    </Typography>
                    <List sx={{ flexGrow: 1, textAlign: 'left', py: 0 }}>
                      {plan.features.map((feature) => (
                        <ListItem
                          key={feature}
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
                    <Button
                      component={RouterLink}
                      href={`${paths.auth.register}?accountType=recruiter`}
                      variant={plan.popular ? 'contained' : 'outlined'}
                      color="primary"
                      size="large"
                      fullWidth
                      sx={{ mt: 3, py: 1.25, fontWeight: 600 }}
                    >
                      Get started
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', mt: 4, maxWidth: 760, mx: 'auto', lineHeight: 1.6 }}
        >
          Commission is your plan's percentage of easyJOBFILL's share of each placement fee (usually 50% on agency jobs, 100% on direct-employer jobs). Earnings shown are examples, not a promise of income. Each job page shows its own client fee and easyJOBFILL's share.
        </Typography>
      </Container>
    </Box>
  );
};
