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
import { QuillEditor } from 'src/ui/components/quill-editor';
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

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQueryParamSuccess = searchParams.get('success') || undefined;
  const [statusWasSubscriptionSuccessfullyCreated, setStatusWasSubscriptionSuccessfullyCreated] =
    useState();
  const [
    statusCreateSubscriptionRequestUserMessage,
    setStatusCreateSubscriptionRequestUserMessage,
  ] = useState();

  usePageView();

  useEffect(() => {
    if (typeof urlQueryParamSuccess !== 'undefined') {
      if (urlQueryParamSuccess === 'true') {
        EjfApi.makeGetUserRecruiterSubscriptionRequest((success, responseBodyJson, userMessage) => {
          if (success) {
            let userJsonObje =
              ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
            ReduxStore.dispatch(
              ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.LOG_IN_USER, {
                ...ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER],
                user: {
                  ...userJsonObje,
                  subscription: responseBodyJson.subscription,
                },
              })
            );

            setStatusWasSubscriptionSuccessfullyCreated(true);
          } else {
            setStatusWasSubscriptionSuccessfullyCreated(false);
            setStatusCreateSubscriptionRequestUserMessage(userMessage);
            console.log(
              'src/pages/dashboard/payments/confirmation.js: Failed to create user recruiter subscription: ' +
                userMessage
            );
          }
        });
      } else {
        setStatusWasSubscriptionSuccessfullyCreated(false);
      }
    }
  }, [urlQueryParamSuccess]);

  //if (typeof urlQueryParamSuccess === 'undefined') {
  //    return null;
  //}

  return (
    <>
      <Seo title={'Dashboard: Payment Confirmation'} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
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
                    <Typography variant="h4">Payment Confirmation</Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Stack>

            <Card>
              <CardHeader />
              <CardContent sx={{ pt: 0 }}>
                <Stack>
                  {typeof urlQueryParamSuccess !== 'undefined' && (
                    <Typography variant="primary">
                      {urlQueryParamSuccess === 'true'
                        ? 'Your payment has been processed successfully.'
                        : 'Your payment has failed.'}
                    </Typography>
                  )}
                  {(typeof urlQueryParamSuccess === 'undefined' ||
                    (typeof urlQueryParamSuccess !== 'undefined' &&
                      urlQueryParamSuccess === 'true')) && (
                    <>
                      {(typeof statusWasSubscriptionSuccessfullyCreated === 'undefined' && (
                        <>
                          <div style={{ height: '38px' }} />
                          <Typography variant="primary">
                            Please wait while we create your subscription...
                          </Typography>
                        </>
                      )) || (
                        <>
                          <div style={{ height: '38px' }} />
                          <Typography variant="primary">
                            {statusWasSubscriptionSuccessfullyCreated
                              ? 'Your subscription has been created successfully.'
                              : 'Failed to create subscription. Server message: "' +
                                statusCreateSubscriptionRequestUserMessage +
                                '"'}
                          </Typography>
                          {!statusWasSubscriptionSuccessfullyCreated && (
                            <>
                              <div style={{ height: '10px' }} />
                              <Typography variant="primary">
                                Please contact support at darrin.miser@dlmprofessional.com and we'll
                                get this taken care of.
                              </Typography>
                            </>
                          )}
                        </>
                      )}
                    </>
                  )}
                  <div style={{ height: '70px' }} />
                  <Stack direction="row">
                    <Button
                      variant="contained"
                      disabled={typeof statusWasSubscriptionSuccessfullyCreated === 'undefined'}
                      onClick={() => {
                        window.open(paths.dashboard.index, '_self');
                      }}
                    >
                      Go to Overview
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
