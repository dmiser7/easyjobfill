import { useCallback, useEffect, useMemo, useState } from 'react';
import Download01Icon from '@untitled-ui/icons-react/build/esm/Download01';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import Upload01Icon from '@untitled-ui/icons-react/build/esm/Upload01';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/ui/components/seo';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import * as EjfApi from 'src/rest-api/new/easyjobfill-api';

const usePrivacyPolicy = (agreementType) => {
  const isMounted = useMounted();
  const [state, setState] = useState({
    requestSucceeded: false,
    html: '',
  });

  const handleGetPrivacyPolicy = useCallback(async () => {
    try {
      await EjfApi.makeGetPrivacyPolicyAgreementRequestAsync(
        (success, responseBody, userMessage) => {
          if (success) {
            if (isMounted()) {
              setState({
                requestSucceeded: success,
                html: responseBody,
              });
            }
          } else {
            console.log('src/pages/dashboard/index.js: Failed to get jobs: ' + userMessage);
          }
        }
      );
    } catch (err) {
      console.error(err);
    }
  }, [agreementType, isMounted]);

  useEffect(
    () => {
      handleGetPrivacyPolicy();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [agreementType]
  );

  return {
    ...state,
  };
};

const Page = () => {
  const privacyPolicyHtmlData = usePrivacyPolicy();

  usePageView();

  return (
    <>
      <Seo title="Privacy Policy" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={4}>
            <Stack spacing={1}>
              <Typography variant="h4">Privacy Policy</Typography>
            </Stack>
            {privacyPolicyHtmlData.requestSucceeded && (
              <div dangerouslySetInnerHTML={{ __html: privacyPolicyHtmlData.html }} />
            )}
          </Stack>
        </Container>
      </Box>
    </>
  );
};

export default Page;
